import {randomUUID} from 'node:crypto';
export function registerSupportReports(app,db,save,requireAuth){
  const limits=new Map(),categories=['Sign-in','Map','Dashboard','Membership','Other'];
  function prune(){
    const before=(db.supportReports||[]).length;
    db.supportReports=(db.supportReports||[]).filter(r=>!r.closedAt||Date.parse(r.closedAt)>Date.now()-90*86400000);
    if(db.supportReports.length!==before)save();
  }
  app.post('/api/support/reports',(req,res)=>{
    const u=requireAuth(req,res);if(!u)return;
    prune();
    const category=String(req.body?.category||''),title=String(req.body?.title||'').trim(),details=String(req.body?.details||'').trim();
    if(!categories.includes(category)||title.length<3||title.length>120||details.length<10||details.length>4000)return res.status(400).json({error:'Choose a category and provide a title and details.'});
    const now=Date.now(),l=limits.get(u.id);
    if(l&&now-l.start<3600000&&l.count>=5)return res.status(429).json({error:'Please try again later.'});
    if(!l||now-l.start>=3600000){if(limits.size>10000)limits.clear();limits.set(u.id,{start:now,count:1})}else l.count++;
    if(db.supportReports.length>=5000)return res.status(503).json({error:'Support is temporarily unavailable.'});
    const r={id:randomUUID(),userId:u.id,category,title,details,status:'open',createdAt:new Date().toISOString()};
    db.supportReports.push(r);save();res.status(201).json({id:r.id,status:r.status});
  });
  function master(req,res){const u=requireAuth(req,res);if(!u)return false;if(u.role!=='master'){res.status(403).json({error:'Master access required.'});return false}return true}
  app.get('/api/admin/site-reports',(req,res)=>{
    if(!master(req,res))return;prune();
    res.json({reports:db.supportReports.map(({userId,...r})=>r).reverse()});
  });
  app.patch('/api/admin/site-reports/:id',(req,res)=>{
    if(!master(req,res))return;
    const r=(db.supportReports||[]).find(x=>x.id===req.params.id);
    if(!r)return res.status(404).json({error:'Report not found.'});
    if(!['open','resolved'].includes(req.body?.status))return res.status(400).json({error:'Invalid status.'});
    r.status=req.body.status;if(r.status==='resolved')r.closedAt=new Date().toISOString();else delete r.closedAt;
    save();res.json({ok:true});
  });
}
