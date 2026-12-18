import { randomUUID } from 'node:crypto';

export function registerPrivacy(app,db,save,requireAuth,storage) {
  db.privacyRequests ||= [];
  function prune(){
    const cutoff=Date.now()-90*86400000, before=db.privacyRequests.length;
    db.privacyRequests=db.privacyRequests.filter(r=>!(r.status==='closed' && Date.parse(r.closedAt)<cutoff));
    if(before!==db.privacyRequests.length)save();
  }
  app.post('/api/privacy/requests',(req,res)=>{
    if(storage.kind!=='postgres')return res.status(503).json({error:'Privacy requests are temporarily unavailable.'});
    prune();
    const email=String(req.body?.email||'').trim().toLowerCase();
    const type=String(req.body?.type||'');
    const message=String(req.body?.message||'').trim();
    if(email.length>254||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email)||!['access','correct','delete','object','paia','other'].includes(type)||message.length>1500)
      return res.status(400).json({error:'Check the email, request type and message length.'});
    if(db.privacyRequests.length>=5000)return res.status(503).json({error:'Request queue is full. Please try again later.'});
    const id=randomUUID();
    db.privacyRequests.push({id,email,type,message,status:'open',createdAt:new Date().toISOString()});
    save();res.status(201).json({reference:id});
  });
  function master(req,res){const u=requireAuth(req,res);if(!u)return false;if(u.role!=='master'){res.status(403).json({error:'Management access required.'});return false;}return true;}
  app.get('/api/admin/privacy-requests',(req,res)=>{
    if(!master(req,res))return;
    prune();res.json({requests:[...db.privacyRequests].reverse()});
  });
  app.patch('/api/admin/privacy-requests/:id',(req,res)=>{
    if(!master(req,res))return;
    const r=db.privacyRequests.find(x=>x.id===req.params.id);
    if(!r)return res.status(404).json({error:'Request not found.'});
    if(!['open','in-progress','closed'].includes(req.body?.status))return res.status(400).json({error:'Invalid status.'});
    r.status=req.body.status;
    if(r.status==='closed')r.closedAt=new Date().toISOString();else delete r.closedAt;
    save();res.json({ok:true});
  });
}
