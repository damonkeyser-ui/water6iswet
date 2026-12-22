// Turnstile is opt-in. Configure all three variables before enabling it.
const actions = new Map([
  ['/api/auth/login','login'], ['/api/auth/register','register'],
  ['/api/account/forgot','forgot'], ['/api/account/resend','resend']
]);

export function turnstileConfig(env=process.env) {
  const enabled=env.TURNSTILE_REQUIRED==='1';
  const siteKey=String(env.TURNSTILE_SITE_KEY||'').trim();
  const secret=String(env.TURNSTILE_SECRET_KEY||'').trim();
  const hostnames=new Set(String(env.TURNSTILE_HOSTNAMES||'').split(',').map(s=>s.trim().toLowerCase()).filter(Boolean));
  if(enabled && (!siteKey||!secret||!hostnames.size))throw Error('Incomplete Turnstile configuration.');
  return {enabled,siteKey,secret,hostnames};
}

export async function verifyTurnstile(token,action,config,fetcher=fetch) {
  if(typeof token!=='string'||token.length<1||token.length>2048)return false;
  try {
    const response=await fetcher('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
      method:'POST',redirect:'error',signal:AbortSignal.timeout(8000),
      body:new URLSearchParams({secret:config.secret,response:token})
    });
    if(!response.ok)return false;
    const result=await response.json();
    return result.success===true && result.action===action &&
      config.hostnames.has(String(result.hostname||'').toLowerCase());
  } catch { return false; }
}

export function installTurnstile(app,env=process.env) {
  const config=turnstileConfig(env);
  app.get('/api/security/turnstile',(req,res)=>{
    res.set('Cache-Control','no-store');
    res.json(config.enabled?{enabled:true,siteKey:config.siteKey}:{enabled:false});
  });
  app.use(async(req,res,next)=>{
    if(!config.enabled||req.method!=='POST')return next();
    const pathname=req.originalUrl.split('?')[0].toLowerCase().replace(/\/+$/,'');
    const action=actions.get(pathname);
    if(!action)return next();
    const token=req.get('X-Turnstile-Token');
    if(!await verifyTurnstile(token,action,config))
      return res.status(403).json({error:'Security verification failed. Refresh and try again.',code:'TURNSTILE_FAILED'});
    next();
  });
}
