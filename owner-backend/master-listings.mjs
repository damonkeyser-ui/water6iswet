export function registerMasterListings(app, db, save, requireAuth, getAll) {
  db.listingOverrides ||= {};
  const fields = ['name','type','address','city','country','phone','website','hours','description','lat','lng'];
  function master(req,res) {
    const user = requireAuth(req,res);
    if (!user) return false;
    if (user.role !== 'master') { res.status(403).json({error:'Master access required'}); return false; }
    return true;
  }
  app.get('/api/map/listing-overrides', (req,res) => res.json({overrides:db.listingOverrides}));
  app.get('/api/master/listings', async (req,res) => {
    if (!master(req,res)) return;
    try {
      const q = String(req.query.q || '').trim().toLowerCase().slice(0,100);
      const rows = [...(await getAll()).values()].map(s => ({...s,...db.listingOverrides[s.id]}));
      const exact = /^\d+$/.test(q) ? rows.find(s => String(s.id) === q) : null;
      const matches = exact ? [exact] : rows.filter(s => !q || [s.id,s.name,s.city,s.type,s.address].join(' ').toLowerCase().includes(q));
      res.json({listings:matches.slice(0,100),total:matches.length});
    } catch { res.status(503).json({error:'Listings unavailable'}); }
  });
  app.put('/api/master/listings/:id', async (req,res) => {
    if (!master(req,res)) return;
    const id = String(req.params.id);
    if (!/^[1-9]\d{0,8}$/.test(id)) return res.status(400).json({error:'Invalid listing ID'});
    try {
      const original = (await getAll()).get(id);
      if (!original) return res.status(404).json({error:'Listing not found'});
      const next = {...db.listingOverrides[id]};
      for (const key of fields) {
        if (!(key in (req.body || {}))) continue;
        const value = req.body[key];
        if (key === 'lat' || key === 'lng') {
          const n = Number(value), limit = key === 'lat' ? 90 : 180;
          if (value === '' || value == null || !Number.isFinite(n) || Math.abs(n)>limit) return res.status(400).json({error:'Invalid coordinates'});
          next[key] = n;
        } else {
          if (typeof value !== 'string' || value.length > (key === 'description' ? 1500 : 500)) return res.status(400).json({error:'Invalid '+key});
          next[key] = value.trim();
        }
      }
      if ('name' in next && !next.name) return res.status(400).json({error:'Name is required'});
      if ('type' in next && !['Dispensary','Private Club','CBD Shop','Grow Shop','Headshop','Grow Facility','Processing Facility','Testing Lab','Farm'].includes(next.type)) return res.status(400).json({error:'Invalid category'});
      if (next.website) {
        try { if (!['https:','http:'].includes(new URL(next.website).protocol)) throw Error(); }
        catch { return res.status(400).json({error:'Use an HTTP or HTTPS website'}); }
      }
      db.listingOverrides[id] = next; save();
      res.json({listing:{...original,...next}});
    } catch { res.status(503).json({error:'Could not save listing'}); }
  });
  app.delete('/api/master/listings/:id/override', (req,res) => {
    if (!master(req,res)) return;
    const id = String(req.params.id);
    if (!/^[1-9]\d{0,8}$/.test(id)) return res.status(400).json({error:'Invalid listing ID'});
    delete db.listingOverrides[id]; save(); res.json({ok:true});
  });
}
