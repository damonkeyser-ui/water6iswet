import crypto from 'node:crypto';

const provinces = ['Eastern Cape','Free State','Gauteng','KwaZulu-Natal','Limpopo','Mpumalanga','Northern Cape','North West','Western Cape'];
const categories = ['Sign-in','Map','Dashboard','Membership','Other'];
const dayKey = time => new Date(time + 7200000).toISOString().slice(0,10);

export function registerInsights(app, db, saveDb, requireAuth) {
  const master = (req,res) => {
    const user = requireAuth(req,res);
    if (!user) return null;
    if (user.role !== 'master') { res.status(403).json({error:'Management access required.'}); return null; }
    return user;
  };
  app.get('/api/admin/insights',(req,res) => {
    if (!master(req,res)) return;
    const now = Date.now(), members = db.users.filter(user => user.role !== 'master');
    const regions = new Map(provinces.map(name => [name,{name,members:0,active:0}]));
    let unreported = 0;
    for (const user of members) {
      const region = regions.get(db.userData[user.id]?.prefs?.province);
      if (!region) { unreported++; continue; }
      region.members++;
      if (now - (db.activitySeen[user.id] || 0) < 300000) region.active++;
    }
    const daily = Array.from({length:30},(_,i) => ({date:dayKey(now-(29-i)*86400000),pin_open:0,directions:0,website:0,phone:0,bleaf:0,registrations:0}));
    const buckets = new Map(daily.map(row => [row.date,row]));
    let retainedSince = null;
    for (const row of db.analytics || []) {
      const time = Date.parse(row.at);
      if (!Number.isFinite(time)) continue;
      if (retainedSince === null || time < retainedSince) retainedSince = time;
      const bucket = buckets.get(dayKey(time));
      if (!bucket || !['pin_open','directions','website','phone'].includes(row.event)) continue;
      bucket[row.event]++;
      if (String(row.storeId) === '999999999' && row.event === 'website') bucket.bleaf++;
    }
    for (const user of members) {
      const time = Date.parse(user.createdAt);
      if (Number.isFinite(time)) { const bucket = buckets.get(dayKey(time)); if (bucket) bucket.registrations++; }
    }
    res.json({provinces:[...regions.values()],unreported,daily,retainedSince:retainedSince === null ? null : new Date(retainedSince).toISOString(),updatedAt:new Date(now).toISOString()});
  });
  app.post('/api/support/reports',(req,res) => {
    const user = requireAuth(req,res); if (!user) return;
    const category = String(req.body?.category || ''), title = String(req.body?.title || '').trim(), details = String(req.body?.details || '').trim();
    if (!categories.includes(category) || title.length < 3 || title.length > 80 || details.length < 10 || details.length > 1200)
      return res.status(400).json({error:'Choose a category and provide a title and 10–1200 characters of detail.'});
    const reports = db.siteReports ||= [];
    const recent = reports.filter(r => r.userId === user.id && Date.parse(r.createdAt) > Date.now()-3600000);
    if (recent.length >= 5) return res.status(429).json({error:'Too many reports. Please try again later.'});
    if (reports.length >= 5000) return res.status(503).json({error:'The report inbox is full. Please try again later.'});
    const report = {id:crypto.randomUUID(),userId:user.id,category,title,details,status:'open',createdAt:new Date().toISOString()};
    reports.push(report); saveDb();
    res.status(201).json({id:report.id,status:report.status});
  });
  app.get('/api/admin/site-reports',(req,res) => {
    if (!master(req,res)) return;
    res.json({reports:(db.siteReports || []).slice().reverse().slice(0,200).map(({id,category,title,details,status,createdAt})=>({id,category,title,details,status,createdAt}))});
  });
  app.patch('/api/admin/site-reports/:id',(req,res) => {
    if (!master(req,res)) return;
    const status = req.body?.status;
    if (!['open','resolved'].includes(status)) return res.status(400).json({error:'Invalid status.'});
    const report = (db.siteReports || []).find(row => row.id === req.params.id);
    if (!report) return res.status(404).json({error:'Report not found.'});
    report.status = status; saveDb(); res.json({ok:true});
  });
}
