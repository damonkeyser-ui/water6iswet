// Defence in depth. Rate limits are per process and should be complemented by edge rules.
export function installSecurity(app, cors) {
  const defaults = ['https://water6iswet.pages.dev','https://damonkeyser-ui.github.io','https://water6-owner.onrender.com'];
  if (process.env.NODE_ENV !== 'production') defaults.push('http://localhost:8787','http://localhost:5173');
  const origins = new Set([...defaults, ...(process.env.CORS_ORIGINS || '').split(',').map(x=>x.trim()).filter(Boolean)]);
  app.use((req,res,next)=>{
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('X-Frame-Options','DENY');
    res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=(self)');
    res.setHeader('Content-Security-Policy',"object-src 'none'; base-uri 'self'; frame-ancestors 'none'");
    if(process.env.NODE_ENV==='production')res.setHeader('Strict-Transport-Security','max-age=31536000');
    if(req.path.startsWith('/api/'))res.setHeader('Cache-Control','no-store');
    if(req.path.startsWith('/api/') && req.path!=='/api/billing/webhook' && req.headers.origin && !origins.has(req.headers.origin))
      return res.status(403).json({error:'Origin not allowed.'});
    next();
  });
  app.use(cors({origin:(origin,cb)=>cb(null,!origin||origins.has(origin)), credentials:false,
    methods:['GET','POST','PUT','PATCH','DELETE','OPTIONS'],allowedHeaders:['Content-Type','Authorization','X-Session-Token','X-Turnstile-Token']}));
  const limits = new Map();
  const cleanup=()=>{const now=Date.now();for(const [key,v] of limits)if(v.until<=now)limits.delete(key);};
  setInterval(cleanup,60000).unref();
  app.use('/api',(req,res,next)=>{
    if(req.path==='/billing/webhook')return next();
    const p=req.path;
    const rule = /^\/(auth|account)\//.test(p) && req.method==='POST' ? ['auth',20,600000] :
      p==='/privacy/requests' && req.method==='POST' ? ['privacy',5,900000] :
      p==='/analytics/track' ? ['track',120,60000] : ['api',300,300000];
    const [name,max,windowMs]=rule, key=name+':'+req.ip, now=Date.now();
    let v=limits.get(key);
    if(!v||v.until<=now){
      if(limits.size>=10000){cleanup();if(limits.size>=10000)return res.status(503).json({error:'Service busy. Try again later.'});}
      v={count:0,until:now+windowMs};limits.set(key,v);
    }
    if(++v.count>max){res.setHeader('Retry-After',Math.ceil((v.until-now)/1000));return res.status(429).json({error:'Too many requests. Try again later.'});}
    next();
  });
}
