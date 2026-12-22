const plans=['member','owner'];
// Recurring payments remain disabled until the Stitch integration is configured and verified.
export function billingReady(){return false}
export function entitled(user,plan='member'){
  if(user?.role==='master')return true;
  if(!user?.emailVerified||user.subscriptionStatus!=='active'||!plans.includes(user.plan))return false;
  const expires=Date.parse(user.subscriptionEndsAt);
  if(!Number.isFinite(expires)||expires<=Date.now())return false;
  return plan==='member'||user.plan==='owner';
}
export function registerBilling(app,db,save,requireAuth,advanced){
  app.get('/api/billing/config',(req,res)=>res.json({enforced:true,provider:'stitch',checkoutAvailable:billingReady()}));
  app.get('/api/billing/access',(req,res)=>{
    const u=requireAuth(req,res);if(!u)return;
    if(req.query.source==='map'&&entitled(u)&&advanced?.milestone(u,'map'))save();
    res.json({access:entitled(u),ownerAccess:entitled(u,'owner'),plan:u.plan||'free',status:u.subscriptionStatus,endsAt:u.subscriptionEndsAt||null,checkoutAvailable:billingReady()});
  });
  for(const route of ['checkout','portal','cancel-session']){
    app.post('/api/billing/'+route,(req,res)=>{
      const u=requireAuth(req,res);if(!u)return;
      res.status(503).json({error:'Stitch billing is on hold. Please try again when payments are connected.'});
    });
  }
}
