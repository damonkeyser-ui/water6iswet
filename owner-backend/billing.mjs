import crypto from 'node:crypto';
const plans=['member','owner'];
// Stitch is the intended provider. Legacy Stripe routes require explicit opt-in.
const legacyStripeEnabled=()=>process.env.W6_BILLING_PROVIDER==='legacy-stripe';
export function billingReady(){return !!(legacyStripeEnabled()&&process.env.DATABASE_URL&&process.env.STRIPE_SECRET_KEY&&process.env.STRIPE_WEBHOOK_SECRET&&process.env.STRIPE_PRICE_MEMBER_V3)}
export function entitled(user,plan='member'){
  if(user?.role==='master')return true;
  if(!user?.emailVerified)return false;
  if(!user||user.subscriptionStatus!=='active'||!plans.includes(user.plan))return false;
  if(!user.subscriptionEndsAt||Date.parse(user.subscriptionEndsAt)<=Date.now())return false;
  return plan==='member'||user.plan==='owner';
}
export function registerBilling(app,db,save,requireAuth,advanced){
  const secret=process.env.STRIPE_SECRET_KEY,webhook=process.env.STRIPE_WEBHOOK_SECRET;
  const prices={member:process.env.STRIPE_PRICE_MEMBER_V3,owner:process.env.STRIPE_PRICE_OWNER_V2};
  const site=(process.env.PUBLIC_SITE_URL||'https://water6iswet.pages.dev').replace(/\/$/,'');
  async function stripe(path,params){
    if(!secret)throw Error('Billing is not configured yet.');
    const r=await fetch('https://api.stripe.com/v1/'+path,{method:'POST',headers:{Authorization:'Bearer '+secret,'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(params)});
    const d=await r.json();if(!r.ok)throw Error('Billing service could not complete the request.');return d;
  }
  app.get('/api/billing/config',(req,res)=>res.json({enforced:true,provider:legacyStripeEnabled()?'legacy-stripe':'stitch',checkoutAvailable:billingReady()}));
  app.get('/api/billing/access',(req,res)=>{
    const u=requireAuth(req,res);if(!u)return;
    if(req.query.source==='map'&&entitled(u)&&advanced?.milestone(u,'map'))save();
    res.json({access:entitled(u),ownerAccess:entitled(u,'owner'),plan:u.plan||'free',status:u.subscriptionStatus,endsAt:u.subscriptionEndsAt||null,checkoutAvailable:billingReady()});
  });
  app.post('/api/billing/checkout',async(req,res)=>{
    const u=requireAuth(req,res);if(!u)return;
    if(!legacyStripeEnabled())return res.status(503).json({error:'Stitch recurring billing is not connected yet.'});
    if(u.role!=='master'&&!u.emailVerified)return res.status(403).json({error:'Confirm your email first.'});
    const plan=req.body?.plan;
    if(plan!=='member')return res.status(400).json({error:'Choose a valid plan'});
    if(u.role==='master')return res.status(400).json({error:'Master access is included'});
    if(plan==='owner'&&u.role!=='owner')return res.status(403).json({error:'Create an owner account first'});
    if(!process.env.DATABASE_URL||!secret||!webhook||!prices[plan])return res.status(503).json({error:'Subscriptions are not connected yet. Please check back later.'});
    if(u.stripeSubscription)return res.status(409).json({error:'Manage your existing subscription in the billing portal.'});
    try{
      const priceResponse=await fetch('https://api.stripe.com/v1/prices/'+encodeURIComponent(prices[plan]),{headers:{Authorization:'Bearer '+secret}});
      const price=await priceResponse.json();
      if(!priceResponse.ok||!price.active||price.currency!=='zar'||price.unit_amount!==(plan==='member'?20000:49900)||price.recurring?.interval!=='month'||price.recurring?.interval_count!==1)throw Error('The subscription price is not configured correctly.');
      const params={mode:'subscription','line_items[0][price]':prices[plan],'line_items[0][quantity]':'1',
        success_url:site+'/user/plans.html?checkout=success',cancel_url:site+'/user/plans.html?checkout=cancelled',
        'metadata[userId]':u.id,'metadata[plan]':plan,'subscription_data[metadata][userId]':u.id,'subscription_data[metadata][plan]':plan};
      if(u.stripeCustomer)params.customer=u.stripeCustomer;else params.customer_email=u.email;
      const session=await stripe('checkout/sessions',params);
      if(advanced?.milestone(u,'checkout'))save();
      res.json({url:session.url});
    }catch(error){res.status(503).json({error:error.message})}
  });
  app.post('/api/billing/portal',async(req,res)=>{
    const u=requireAuth(req,res);if(!u)return;
    if(!legacyStripeEnabled())return res.status(503).json({error:'Stitch recurring billing is not connected yet.'});
    if(!u.stripeCustomer)return res.status(404).json({error:'No billing account connected'});
    try{const session=await stripe('billing_portal/sessions',{customer:u.stripeCustomer,return_url:site+'/user/plans.html'});res.json({url:session.url})}
    catch(error){res.status(503).json({error:error.message})}
  });
  app.post('/api/billing/cancel-session',async(req,res)=>{
    const u=requireAuth(req,res);if(!u)return;
    if(!legacyStripeEnabled())return res.status(503).json({error:'Stitch recurring billing is not connected yet.'});
    if(!u.stripeCustomer||!u.stripeSubscription)return res.status(404).json({error:'No active subscription to cancel.'});
    try{
      const session=await stripe('billing_portal/sessions',{
        customer:u.stripeCustomer,return_url:site+'/user/dashboard.html?view=membership',
        'flow_data[type]':'subscription_cancel','flow_data[subscription_cancel][subscription]':u.stripeSubscription,
        'flow_data[after_completion][type]':'redirect','flow_data[after_completion][redirect][return_url]':site+'/user/dashboard.html?view=membership'
      });
      res.json({url:session.url});
    }catch(error){res.status(503).json({error:error.message})}
  });
  app.post('/api/billing/webhook',(req,res)=>{
    if(!legacyStripeEnabled()||!webhook||!Buffer.isBuffer(req.body))return res.status(503).end();
    const parts=String(req.headers['stripe-signature']||'').split(',').map(x=>x.split('='));
    const timestamp=parts.find(x=>x[0]==='t')?.[1];
    if(!timestamp||Math.abs(Date.now()/1000-Number(timestamp))>300)return res.status(400).end();
    const expected=crypto.createHmac('sha256',webhook).update(timestamp+'.').update(req.body).digest('hex');
    const valid=parts.filter(x=>x[0]==='v1').some(x=>{const a=Buffer.from(x[1]||''),b=Buffer.from(expected);return a.length===b.length&&crypto.timingSafeEqual(a,b)});
    if(!valid)return res.status(400).end();
    let event;try{event=JSON.parse(req.body.toString('utf8'))}catch{return res.status(400).end()}
    if(['customer.subscription.created','customer.subscription.updated','customer.subscription.deleted'].includes(event.type)){
      const sub=event.data.object,u=db.users.find(x=>x.id===sub.metadata?.userId);
      if(u&&u.role!=='master'&&event.created>=(u.billingEventAt||0)){
        const wasActive=!!u.stripeSubscription&&u.subscriptionStatus==='active';
        const hadSubscription=!!u.stripeSubscription;
        const price=sub.items?.data?.[0]?.price?.id;
        const plan=Object.keys(prices).find(k=>prices[k]&&prices[k]===price) || (price&&price===process.env.STRIPE_PRICE_MEMBER_V2?'member':price&&price===process.env.STRIPE_PRICE_MEMBER?'member':price&&price===process.env.STRIPE_PRICE_OWNER?'owner':null);
        const end=sub.current_period_end||sub.items?.data?.[0]?.current_period_end;
        u.billingEventAt=event.created;u.stripeCustomer=typeof sub.customer==='string'?sub.customer:sub.customer?.id;
        u.stripeSubscription=event.type==='customer.subscription.deleted'?null:sub.id;
        u.plan=plan||'free';u.subscriptionStatus=event.type!=='customer.subscription.deleted'&&['active','trialing'].includes(sub.status)&&plan?'active':'inactive';
        u.subscriptionEndsAt=end?new Date(end*1000).toISOString():null;
        const active=!!u.stripeSubscription&&u.subscriptionStatus==='active';
        if(active){advanced?.milestone(u,'paid');if(!wasActive)advanced?.billing(event.id,'activated');}
        if(event.type==='customer.subscription.deleted'&&hadSubscription)advanced?.billing(event.id,'canceled');
        save();
      }
    }
    res.json({received:true});
  });
}
