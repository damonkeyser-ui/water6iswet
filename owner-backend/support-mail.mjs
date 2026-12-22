// Private support delivery. Recipient and provider credentials stay on the server.
import { createHash, randomUUID } from 'node:crypto';

const categories=new Set(['Sign-in','Map','Dashboard','Membership','Other']);
const validEmail=s=>typeof s==='string' && s.length<=254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
export function registerSupportMail(app,{db,storage,saveDb}) {
  const clients=new Map();
  let globalWindow=Date.now(), globalCount=0;
  const windowMs=15*60*1000;
  app.post('/api/support/email', async (req,res)=>{
    res.set('Cache-Control','no-store');
    const {category,title,details,replyEmail,website}=req.body||{};
    if(website) return res.status(400).json({error:'Invalid report.'});
    const cleanTitle=typeof title==='string'?title.trim():'';
    const cleanDetails=typeof details==='string'?details.trim():'';
    const reply=typeof replyEmail==='string'?replyEmail.trim():'';
    if(!categories.has(category)||cleanTitle.length<3||cleanTitle.length>80||cleanDetails.length<10||cleanDetails.length>1200||(reply&&!validEmail(reply)))
      return res.status(400).json({error:'Please check the report fields.'});
    const key= createHash('sha256').update(String(req.ip||req.socket.remoteAddress||'unknown')).digest('hex');
    const now=Date.now();
    for(const [k,v] of clients) if(now-v.start>=windowMs) clients.delete(k);
    if(now-globalWindow>=60*60*1000){globalWindow=now;globalCount=0}
    const entry=clients.get(key)||{start:now,count:0};
    if(entry.count>=3||globalCount>=40||(!clients.has(key)&&clients.size>=10000)) return res.status(429).json({error:'Too many reports. Please try again later.'});
    if(storage.kind!=='postgres') return res.status(503).json({error:'Private reporting is not available yet. Your report has not been sent.'});
    db.supportReports ||= [];
    if(db.supportReports.length>=5000) return res.status(503).json({error:'Support is temporarily unavailable.'});
    const apiKey=process.env.RESEND_API_KEY, from=process.env.AUTH_EMAIL_FROM, to=process.env.SUPPORT_EMAIL_TO;
    if(!apiKey||!from||!validEmail(to)) return res.status(503).json({error:'Email support is not available yet. Please try again later.'});
    entry.count++; clients.set(key,entry); globalCount++;
    try {
      const response=await fetch('https://api.resend.com/emails',{
        method:'POST',headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},
        body:JSON.stringify({from,to:[to],subject:'water6iswet site issue',text:'Category: '+category+'\nTitle: '+cleanTitle+'\n\n'+cleanDetails+'\n\nReply email: '+(reply||'Not provided')}),
        signal:AbortSignal.timeout(10000)
      });
      if(!response.ok) return res.status(502).json({error:'Email delivery is temporarily unavailable. Please try again later.'});
      const report={id:randomUUID(),category,title:cleanTitle,details:cleanDetails,status:'open',createdAt:new Date().toISOString()};
      db.supportReports.push(report);
      try{saveDb();await storage.flush()}catch{return res.status(503).json({error:'Email may have been sent, but the private report could not be saved.'})}
      return res.status(202).json({ok:true});
    } catch {return res.status(502).json({error:'Email delivery is temporarily unavailable. Please try again later.'})}
  });
}
