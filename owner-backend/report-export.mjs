import {createHash,timingSafeEqual} from 'node:crypto';

// Read-only endpoint for the private report workflow.
export function registerReportExport(app,{insights,getListings,serverMonitor,db,storage,requireAuth}){
  const hash=value=>createHash('sha256').update(value).digest();
  let dispatchPending=false, lastDispatch=0;
  app.post('/api/reports/send-private',async(req,res)=>{
    res.setHeader('Cache-Control','no-store');
    const user=requireAuth(req,res);if(!user)return;
    if(user.role!=='master')return res.status(403).json({error:'Master access required.'});
    const token=process.env.W6_GITHUB_ACTIONS_TOKEN;
    if(!token||!process.env.W6_REPORT_TOKEN||storage.kind!=='postgres')
      return res.status(503).json({error:'Private reporting needs PostgreSQL and the reporting tokens configured.'});
    if(dispatchPending||Date.now()-lastDispatch<60000)return res.status(429).json({error:'Please wait before sending another snapshot.'});
    dispatchPending=true;
    try{
      const response=await fetch('https://api.github.com/repos/damonkeyser-ui/water6iswet-private-reports/actions/workflows/manual-snapshot.yml/dispatches',{
        method:'POST',headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','Content-Type':'application/json','X-GitHub-Api-Version':'2022-11-28'},
        body:JSON.stringify({ref:'main'}),signal:AbortSignal.timeout(15000)
      });
      if(!response.ok)return res.status(502).json({error:'GitHub could not start the snapshot workflow. Check the private repository configuration.'});
      lastDispatch=Date.now();
      return res.status(202).json({accepted:true});
    }catch{return res.status(502).json({error:'GitHub is unavailable. Try again later.'});}
    finally{dispatchPending=false;}
  });
  app.get('/api/reports/daily',async(req,res,next)=>{
    res.setHeader('Cache-Control','no-store');
    const expected=process.env.W6_REPORT_TOKEN;
    const auth=String(req.get('authorization')||'');
    const supplied=auth.startsWith('Bearer ')?auth.slice(7):'';
    if(!expected||expected.length<32||supplied.length>256||!timingSafeEqual(hash(supplied),hash(expected)))
      return res.status(404).json({error:'Not found.'});
    if(storage.kind!=='postgres')return res.status(503).json({error:'Durable storage is required.'});
    try{
      const data=insights.snapshot(7,await getListings());
      const today=data.series.at(-1);
      const ops=serverMonitor.snapshot(db,storage.kind);
      if(req.query?.aggregateOnly==='1')return res.json({
        version:1,date:today.date,today,activeAccounts:insights.snapshot(1,new Map()).activeAccounts,
        series:data.series,operations:{requests60m:ops.requests60m,errors60m:ops.errors60m,p95Ms:ops.p95Ms,cpuPercent:ops.cpuPercent,memoryPercent:ops.memoryPercent}
      });
      const redact=value=>String(value||'')
        .replace(/https?:\/\/\S+/gi,'[link removed]')
        .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,'[email removed]')
        .replace(/\b(?:bearer\s+\S+|(?:sk|pk|ghp|github_pat)[_-][A-Za-z0-9_-]{12,})/gi,'[secret removed]')
        .replace(/\b\d[\d ()+-]{7,}\d\b/g,'[number removed]')
        .replace(/\b(?:password|passwd|token|api[_ -]?key|secret)\s*[:=]\s*\S+/gi,'[credential removed]')
        .replace(/\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g,'[token removed]')
        .slice(0,1200);
      const supportDays=Math.max(1,Math.min(90,Number(req.query?.supportDays)||7));
      const supportReports=(db.supportReports||[])
        .filter(r=>Number.isFinite(Date.parse(r.createdAt)) && Date.now()-Date.parse(r.createdAt)<supportDays*24*3600000 && Date.parse(r.createdAt)<=Date.now())
        .sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt)).slice(0,5000)
        .map(r=>({id:String(r.id).slice(0,80),category:String(r.category).slice(0,40),title:redact(r.title),details:redact(r.details),createdAt:r.createdAt,status:r.status}));
      res.json({
        version:1,supportReports,date:today.date,generatedAt:new Date().toISOString(),trackingSince:data.trackingSince,
        today,activeAccounts:insights.snapshot(1, new Map()).activeAccounts,
        series:data.series,
        topPlaces:data.topStores.map(({name,city,actions})=>({name,city,actions})),
        operations:{storage:ops.storage,requests60m:ops.requests60m,errors60m:ops.errors60m,p95Ms:ops.p95Ms,cpuPercent:ops.cpuPercent,memoryPercent:ops.memoryPercent}
      });
    }catch(error){next(error)}
  });
}
