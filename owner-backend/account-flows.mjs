import crypto from 'node:crypto';
import { normalizeProvince } from './province-insights.mjs';
import {createMailLimiter} from './mail-limiter.mjs';
import {emailConfigured,sendTransactionalEmail} from './email-delivery.mjs';
const digest=t=>crypto.createHash('sha256').update(t).digest('hex');
export function registerAccountFlows(app,db,save,{hashPassword,checkPassword,newToken,publicUser,requireAuth}){
 const site=(process.env.PUBLIC_SITE_URL||'https://water6iswet.pages.dev').replace(/\/$/,'');
 const enabled=()=>true;
 const emailReady=()=>!!(emailConfigured()&&process.env.DATABASE_URL);
 async function mail(to,subject,html){
   if(!emailReady())throw Error('Account email is not configured.');
   await sendTransactionalEmail({to,subject,html});
 }
 async function sendLink(u,kind){
   const token=crypto.randomBytes(32).toString('hex');
   u[kind+'Hash']=digest(token);u[kind+'Expires']=Date.now()+3600000;save();
   const link=site+'/user/auth-actions.html#'+kind+'='+token;
   await mail(u.email,kind==='verify'?'Confirm your water6iswet account':'Reset your water6iswet password','<p>'+(kind==='verify'?'Confirm your email to finish setting up your account.':'Use this link to reset your password.')+'</p><p><a href="'+link+'">'+(kind==='verify'?'Confirm email':'Reset password')+'</a></p><p>This link expires in one hour. If you did not request it, ignore this email.</p>');
 }
 function session(u){const token=newToken();db.sessions[token]={userId:u.id,expiresAt:Date.now()+30*864e5};save();return {token,user:publicUser(u)}}
 const consumeMail=createMailLimiter();
 const attempts=new Map();
 app.use(['/api/account','/api/auth/register'],(req,res,next)=>{
   if(req.method!=='POST')return next();
   const key=req.ip,now=Date.now(),entry=attempts.get(key);
   if(!entry||entry.until<now)attempts.set(key,{count:1,until:now+600000});
   else if(++entry.count>25)return res.status(429).json({error:'Please try again later.'});
   if(['/api/auth/register','/api/account/resend','/api/account/forgot'].includes(req.originalUrl.split('?')[0])){
     const limit=consumeMail(req.body?.email);
     if(!limit.allowed){res.set('Retry-After',String(limit.retryAfter));return res.status(429).json({error:'Please try again later.'});}
   }
   next();
 });
 setInterval(()=>{for(const [k,v] of attempts)if(v.until<Date.now())attempts.delete(k)},600000).unref();
 app.post('/api/auth/register',async(req,res)=>{
   if(!enabled()||!emailReady())return res.status(503).json({error:'Registration is awaiting email and database setup.'});
   const email=String(req.body?.email||'').trim().toLowerCase(),password=String(req.body?.password||''),name=String(req.body?.name||'').trim().slice(0,80);
   if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||password.length<8||password.length>256||!name)return res.status(400).json({error:'Enter your name, a valid email and a password of at least 8 characters.'});
   const province=normalizeProvince(req.body?.province);
   if(province===undefined)return res.status(400).json({error:'Choose a valid province.'});
   if(req.body?.termsVersion!=='2026-12-18-v1'||req.body?.ageConfirmed!==true)return res.status(400).json({error:'Confirm the terms and that you are at least 18.'});
   if(db.users.some(u=>u.email===email))return res.status(400).json({error:'Email already registered. Sign in or reset your password.'});
   const u={id:crypto.randomUUID(),email,name,province,role:'user',termsVersion:'2026-12-18-v1',termsAcceptedAt:new Date().toISOString(),ageConfirmed:true,plan:'free',passwordHash:hashPassword(password),storeIds:[],emailVerified:false,subscriptionStatus:'inactive',createdAt:new Date().toISOString()};
   db.users.push(u);save();
   try{await sendLink(u,'verify');res.json({pendingVerification:true})}
   catch{res.status(503).json({error:'Account created. Email could not be sent; use resend confirmation.'})}
 });
 app.post('/api/account/resend',async(req,res)=>{
   if(!emailReady())return res.status(503).json({error:'Email is not configured.'});
   const email=String(req.body?.email||'').trim().toLowerCase(),u=db.users.find(x=>x.email===email);
   if(u&&!u.emailVerified&&u.role!=='master')try{await sendLink(u,'verify')}catch{/* Avoid revealing whether an account exists. */}
   res.json({ok:true});
 });
 app.post('/api/account/forgot',async(req,res)=>{
   if(!emailReady())return res.status(503).json({error:'Email is not configured.'});
   const email=String(req.body?.email||'').trim().toLowerCase(),u=db.users.find(x=>x.email===email);
   if(u&&u.role!=='master')try{await sendLink(u,'reset')}catch{return res.status(503).json({error:'Email delivery is temporarily unavailable.'})}
   res.json({ok:true});
 });
 app.post('/api/account/verify', async (req,res)=>{
   const token=String(req.body?.token||''),u=db.users.find(x=>x.verifyHash===digest(token)&&x.verifyExpires>Date.now());
   if(!token||!u)return res.status(400).json({error:'This confirmation link is invalid or expired.'});
   u.emailVerified=true;delete u.verifyHash;delete u.verifyExpires;save();try{await mail(u.email,'Your water6iswet account is confirmed','<p>Your account is confirmed. Sign in to choose your membership.</p>')}catch{}res.json(session(u));
 });
 app.post('/api/account/reset',(req,res)=>{
   const token=String(req.body?.token||''),password=String(req.body?.password||''),u=db.users.find(x=>x.resetHash===digest(token)&&x.resetExpires>Date.now());
   if(!token||!u||password.length<8||password.length>256)return res.status(400).json({error:'Invalid link or password. Use at least 8 characters.'});
   u.passwordHash=hashPassword(password);delete u.resetHash;delete u.resetExpires;
   for(const [t,s] of Object.entries(db.sessions))if(s.userId===u.id)delete db.sessions[t];
   save();res.json({ok:true});
 });
 app.post('/api/account/delete',async(req,res)=>{
   const u=requireAuth(req,res);if(!u)return;
   if(u.role==='master')return res.status(403).json({error:'Master accounts cannot be deleted here.'});
   if(!checkPassword(String(req.body?.password||''),u.passwordHash))return res.status(403).json({error:'Incorrect password.'});
   // A linked subscription must be canceled before deleting its local account.
   const linked=Object.entries(u).some(([key,value])=>/subscription(id)?$/i.test(key)&&typeof value==='string'&&value.length>0);
   if(linked)return res.status(409).json({error:'Cancel your linked subscription with the payment provider before deleting your account.'});
   db.users=db.users.filter(x=>x.id!==u.id);delete db.userData[u.id];
   for(const [t,s] of Object.entries(db.sessions))if(s.userId===u.id)delete db.sessions[t];
   db.claims=db.claims.filter(c=>c.userId!==u.id);
   if(db.activitySeen)delete db.activitySeen[u.id];
   if(db.insightMetrics?.memberDays)delete db.insightMetrics.memberDays[u.id];
   if(db.advancedInsights?.members)delete db.advancedInsights.members[u.id];
   if(db.supportReports)db.supportReports=db.supportReports.filter(r=>r.userId!==u.id);
   save();res.json({ok:true});
 });
}
