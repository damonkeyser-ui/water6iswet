import {createHash,timingSafeEqual} from 'node:crypto';

// Read-only, aggregate-only endpoint for the private report workflow.
export function registerReportExport(app,{insights,getListings,serverMonitor,db,storage}){
  const hash=value=>createHash('sha256').update(value).digest();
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
      res.json({
        version:1,date:today.date,generatedAt:new Date().toISOString(),trackingSince:data.trackingSince,
        today,activeAccounts:insights.snapshot(1, new Map()).activeAccounts,
        series:data.series,
        topPlaces:data.topStores.map(({name,city,actions})=>({name,city,actions})),
        operations:{storage:ops.storage,requests60m:ops.requests60m,errors60m:ops.errors60m,p95Ms:ops.p95Ms,cpuPercent:ops.cpuPercent,memoryPercent:ops.memoryPercent}
      });
    }catch(error){next(error)}
  });
}
