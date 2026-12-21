import crypto from 'node:crypto';
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export const sessionKey=token=>'s1:'+crypto.createHash('sha256').update(String(token)).digest('hex');
export function migrateSessions(db) {
  for(const [key,value] of Object.entries(db.sessions)) {
    if(key.startsWith('s1:'))continue;
    db.sessions[sessionKey(key)]=value;
    delete db.sessions[key];
  }
}
function encode(bytes) {
  let bits=0,value=0,out='';
  for(const b of bytes){value=(value<<8)|b;bits+=8;while(bits>=5){out+=alphabet[(value>>>(bits-5))&31];bits-=5;}}
  if(bits)out+=alphabet[(value<<(5-bits))&31];
  return out;
}
function decode(s) {
  let bits=0,value=0,out=[];
  for(const ch of s){const n=alphabet.indexOf(ch);if(n<0)throw Error('Invalid secret');value=(value<<5)|n;bits+=5;if(bits>=8){out.push((value>>>(bits-8))&255);bits-=8;}}
  return Buffer.from(out);
}
export function totp(secret, counter=Math.floor(Date.now()/30000)) {
  const b=Buffer.alloc(8);b.writeBigUInt64BE(BigInt(counter));
  const h=crypto.createHmac('sha1',decode(secret)).update(b).digest(),o=h[19]&15;
  return String((h.readUInt32BE(o)&0x7fffffff)%1000000).padStart(6,'0');
}
const hash=s=>crypto.createHash('sha256').update(String(s)).digest('hex');
function key(){const s=process.env.MFA_ENCRYPTION_KEY||'';if(!/^[a-f0-9]{64}$/i.test(s))throw Error('MFA is not configured');return Buffer.from(s,'hex');}
function seal(s){const iv=crypto.randomBytes(12),c=crypto.createCipheriv('aes-256-gcm',key(),iv);const body=Buffer.concat([c.update(s,'utf8'),c.final()]);return [iv,c.getAuthTag(),body].map(b=>b.toString('base64')).join('.');}
function open(s){const [iv,tag,body]=s.split('.').map(x=>Buffer.from(x,'base64'));const c=crypto.createDecipheriv('aes-256-gcm',key(),iv);c.setAuthTag(tag);return Buffer.concat([c.update(body),c.final()]).toString('utf8');}
function counterFor(secret,code,last=-1){
  if(!/^\d{6}$/.test(code))return null;
  const now=Math.floor(Date.now()/30000);
  for(const n of [now,now-1,now+1])if(n>last&&crypto.timingSafeEqual(Buffer.from(totp(secret,n)),Buffer.from(code)))return n;
  return null;
}
export function registerMasterMfa(app,{db,save,requireAuth,checkPassword,issueSession}) {
  const challenges=new Map();
  const prune=()=>{for(const [k,v] of challenges)if(v.expires<Date.now())challenges.delete(k);};
  function beginMfa(user){
    if(!user.mfaSecret)return null;
    key();prune();if(challenges.size>=10000)throw Error('MFA unavailable');
    const challenge=crypto.randomBytes(32).toString('hex');
    challenges.set(hash(challenge),{userId:user.id,expires:Date.now()+300000,attempts:0});
    return {mfaRequired:true,challenge};
  }
  function master(req,res){const u=requireAuth(req,res);if(!u)return null;if(u.role!=='master'){res.status(403).json({error:'Master access required.'});return null;}return u;}
  app.get('/api/master/mfa/status',(req,res)=>{const u=master(req,res);if(u)res.json({enabled:!!u.mfaSecret,configured:/^[a-f0-9]{64}$/i.test(process.env.MFA_ENCRYPTION_KEY||'')});});
  app.post('/api/master/mfa/setup',(req,res)=>{
    const u=master(req,res);if(!u)return;
    if(u.mfaSecret)return res.status(409).json({error:'MFA is already enabled.'});
    const pass=req.body?.password;
    if(typeof pass!=='string'||pass.length>256||!checkPassword(pass,u.passwordHash))return res.status(403).json({error:'Password incorrect.'});
    try {
      const secret=encode(crypto.randomBytes(20));
      u.mfaPending=seal(secret);u.mfaPendingExpires=Date.now()+600000;save();
      const uri='otpauth://totp/'+encodeURIComponent('Water6iswet:'+u.email)+'?secret='+secret+'&issuer=Water6iswet';
      res.json({secret,uri});
    }catch{return res.status(503).json({error:'MFA encryption is not configured.'});}
  });
  app.post('/api/master/mfa/confirm',(req,res)=>{
    const u=master(req,res);if(!u)return;
    if(u.mfaSecret||!u.mfaPending||u.mfaPendingExpires<Date.now())return res.status(400).json({error:'Restart setup.'});
    let n;try{n=counterFor(open(u.mfaPending),String(req.body?.code||''));}catch{return res.status(503).json({error:'MFA unavailable.'});}
    if(n===null)return res.status(400).json({error:'Invalid code.'});
    const recovery=Array.from({length:10},()=>crypto.randomBytes(12).toString('hex'));
    u.mfaSecret=u.mfaPending;u.mfaLastCounter=n;u.mfaRecoveryHashes=recovery.map(hash);
    delete u.mfaPending;delete u.mfaPendingExpires;
    for(const [k,s] of Object.entries(db.sessions))if(s.userId===u.id)delete db.sessions[k];
    save();res.json({recoveryCodes:recovery});
  });
  app.post('/api/auth/mfa',(req,res)=>{
    const challenge=String(req.body?.challenge||''),id=hash(challenge),c=challenges.get(id);
    if(!c||c.expires<Date.now()||c.attempts>=5){challenges.delete(id);return res.status(401).json({error:'Sign in again.'});}
    c.attempts++;
    const u=db.users.find(x=>x.id===c.userId&&x.role==='master'&&x.mfaSecret);
    if(!u)return res.status(401).json({error:'Sign in again.'});
    const code=String(req.body?.code||'').trim();let n=null;
    try{n=counterFor(open(u.mfaSecret),code,u.mfaLastCounter??-1);}catch{return res.status(503).json({error:'MFA unavailable.'});}
    const recoveryIndex=(u.mfaRecoveryHashes||[]).indexOf(hash(code));
    if(n===null&&recoveryIndex<0)return res.status(401).json({error:'Invalid authentication code.'});
    if(n!==null)u.mfaLastCounter=n;else u.mfaRecoveryHashes.splice(recoveryIndex,1);
    challenges.delete(id);return res.json(issueSession(u));
  });
  return {beginMfa};
}
