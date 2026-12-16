import crypto from 'node:crypto';
export function registerPromotions(app,db,save,requireAuth,canManageStore,getListings){
  db.promotions ||= [];
  const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Johannesburg',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).reduce((a,p)=>(a[p.type]=p.value,a),{});
  const dateKey=()=>{const d=today();return d.year+'-'+d.month+'-'+d.day};
  const active=p=>p.status==='approved'&&p.endsOn>=dateKey();
  function master(req,res){const u=requireAuth(req,res);if(!u)return null;if(u.role!=='master'){res.status(403).json({error:'Master access required'});return null}return u}
  app.get('/api/store/:storeId/promotion',(req,res)=>{
    const p=db.promotions.find(x=>x.storeId===req.params.storeId&&active(x));
    res.json({promotion:p?{title:p.title,detail:p.detail,endsOn:p.endsOn}:null});
  });
  app.get('/api/owner/promotions',(req,res)=>{
    const u=requireAuth(req,res);if(!u)return;
    if(!['owner','master'].includes(u.role))return res.status(403).json({error:'Owner access required'});
    res.json({promotions:db.promotions.filter(p=>canManageStore(u,p.storeId))});
  });
  app.post('/api/stores/:storeId/promotions',async(req,res)=>{
    const u=requireAuth(req,res);if(!u)return;
    const storeId=String(req.params.storeId);
    if(!/^[1-9]\d{0,8}$/.test(storeId)||!canManageStore(u,storeId))return res.status(403).json({error:'Verified listing required'});
    const title=String(req.body?.title||'').trim(),detail=String(req.body?.detail||'').trim(),endsOn=String(req.body?.endsOn||'');
    const d=new Date(endsOn+'T00:00:00Z');
    if(!title||title.length>100||!detail||detail.length>500||!/^\d{4}-\d{2}-\d{2}$/.test(endsOn)||Number.isNaN(d.getTime())||d.toISOString().slice(0,10)!==endsOn||endsOn<dateKey())return res.status(400).json({error:'Enter a title, details and a valid end date'});
    try{if(!(await getListings()).has(storeId))return res.status(404).json({error:'Listing not found'})}catch{return res.status(503).json({error:'Listing service unavailable'})}
    if(db.promotions.some(p=>p.storeId===storeId&&p.status==='pending'))return res.status(409).json({error:'A promotion is already awaiting review'});
    const p={id:crypto.randomUUID(),storeId,title,detail,endsOn,status:'pending',createdAt:new Date().toISOString()};
    db.promotions.unshift(p);save();res.status(201).json({promotion:p});
  });
  app.delete('/api/owner/promotions/:id',(req,res)=>{
    const u=requireAuth(req,res);if(!u)return;
    const p=db.promotions.find(x=>x.id===req.params.id);
    if(!p||!canManageStore(u,p.storeId))return res.status(404).json({error:'Promotion not found'});
    db.promotions=db.promotions.filter(x=>x.id!==p.id);save();res.json({ok:true});
  });
  app.get('/api/admin/promotions',(req,res)=>{if(!master(req,res))return;res.json({promotions:db.promotions.filter(p=>p.status==='pending')})});
  app.post('/api/admin/promotions/:id',(req,res)=>{
    if(!master(req,res))return;
    const p=db.promotions.find(x=>x.id===req.params.id&&x.status==='pending');
    if(!p)return res.status(404).json({error:'Pending promotion not found'});
    if(!['approved','rejected'].includes(req.body?.status))return res.status(400).json({error:'Invalid review decision'});
    if(req.body.status==='approved')for(const old of db.promotions)if(old.storeId===p.storeId&&old.status==='approved')old.status='replaced';
    p.status=req.body.status;save();res.json({promotion:p});
  });
}
