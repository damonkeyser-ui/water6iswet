import { randomUUID } from 'node:crypto';

const repo = 'damonkeyser-ui/water6iswet';
const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const types = ['Dispensary','Private Club','CBD Shop','Grow Shop','Headshop'];
const marker = /(<script id="w6-stores" type="application\/json">)([\s\S]*?)(<\/script>)/;
const clean = (s, n = 200) => typeof s === 'string' ? s.trim().slice(0,n) : '';
function url(s) { try { const u = new URL(s); return u.protocol === 'https:' && !u.username && !u.password ? u.href : ''; } catch { return ''; } }
export function registerStoreSearch(app, requireAuth) {
  let lastSearch = new Map(), publishing = false;
  function master(req,res) {
    const u = requireAuth(req,res);
    if (!u) return null;
    if (u.role !== 'master') { res.status(403).json({error:'Master access required'}); return null; }
    return u;
  }
  app.post('/api/master/store-search', async (req,res) => {
    const u = master(req,res); if (!u) return;
    const country = clean(req.body?.country,40), city = clean(req.body?.city,80), type = clean(req.body?.type,40);
    if (!['South Africa','United Kingdom'].includes(country) || !city || !types.includes(type)) return res.status(400).json({error:'Choose country, city and category.'});
    const now = Date.now();
    if (now - (lastSearch.get(u.id) || 0) < 30000) return res.status(429).json({error:'Please wait 30 seconds between searches.'});
    if (!process.env.EXA_API_KEY && !process.env.TAVILY_API_KEY) return res.status(503).json({error:'Configure EXA_API_KEY or TAVILY_API_KEY on Render.'});
    lastSearch.set(u.id,now);
    const query = type + ' physical shop ' + city + ' ' + country + ' official website address hours';
    const results = [], failures = [];
    const jobs = [];
    if (process.env.EXA_API_KEY) jobs.push((async () => {
      const r = await fetch('https://api.exa.ai/search',{method:'POST',headers:{'x-api-key':process.env.EXA_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({query,numResults:10,contents:{highlights:true}}),signal:AbortSignal.timeout(20000)});
      if (!r.ok) throw Error('Exa');
      const j = await r.json(); return (j.results || []).map(x => ({title:clean(x.title),url:url(x.url),snippet:clean((x.highlights || []).join(' '),500),provider:'Exa'}));
    })());
    if (process.env.TAVILY_API_KEY) jobs.push((async () => {
      const r = await fetch('https://api.tavily.com/search',{method:'POST',headers:{Authorization:'Bearer '+process.env.TAVILY_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({query,search_depth:'advanced',max_results:10}),signal:AbortSignal.timeout(20000)});
      if (!r.ok) throw Error('Tavily');
      const j = await r.json(); return (j.results || []).map(x => ({title:clean(x.title),url:url(x.url),snippet:clean(x.content,500),provider:'Tavily'}));
    })());
    for (const x of await Promise.allSettled(jobs)) {
      if (x.status === 'fulfilled') results.push(...x.value); else failures.push('A search provider failed');
    }
    const seen = new Set();
    res.json({results:results.filter(x => x.url && !seen.has(x.url) && seen.add(x.url)),warnings:failures});
  });
  app.post('/api/master/store-search/publish', async (req,res) => {
    if (!master(req,res)) return;
    if (!process.env.W6_GITHUB_WRITE_TOKEN) return res.status(503).json({error:'Configure W6_GITHUB_WRITE_TOKEN on Render.'});
    if (publishing) return res.status(409).json({error:'Another publication is in progress.'});
    const b = req.body || {}, name=clean(b.name), city=clean(b.city,80), country=clean(b.country,40), address=clean(b.address,300), type=clean(b.type,40);
    const lat=Number(b.lat), lng=Number(b.lng), source=url(b.sourceUrl);
    if (!b.confirmed || !name || !city || !address || !types.includes(type) || !['South Africa','United Kingdom'].includes(country) || !source || b.lat === '' || b.lng === '' || b.lat == null || b.lng == null || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat)>90 || Math.abs(lng)>180) return res.status(400).json({error:'Complete and confirm all required fields.'});
    publishing = true;
    try {
      const headers = {Authorization:'Bearer '+process.env.W6_GITHUB_WRITE_TOKEN,Accept:'application/vnd.github+json','Content-Type':'application/json','User-Agent':'Water6iswet-master'};
      const endpoint = 'https://api.github.com/repos/'+repo+'/contents/index.html';
      const get = await fetch(endpoint+'?ref=main',{headers,signal:AbortSignal.timeout(20000)});
      if (!get.ok) throw Error('GitHub read failed');
      const file = await get.json();
      if (!file.sha) throw Error('GitHub file unavailable');
      const raw = await fetch(endpoint+'?ref=main',{headers:{...headers,Accept:'application/vnd.github.raw+json'},signal:AbortSignal.timeout(20000)});
      if (!raw.ok) throw Error('GitHub map unavailable');
      const html = await raw.text(), match = html.match(marker);
      if (!match) throw Error('Map data unavailable');
      const rows = JSON.parse(match[2]);
      if (!Array.isArray(rows) || rows.length < 1000) throw Error('Incomplete map');
      if (rows.some(x => norm(x.name) === norm(name) && norm(x.city) === norm(city) || norm(x.address) === norm(address))) return res.status(409).json({error:'A matching listing already exists.'});
      const id = Math.max(...rows.map(x => Number(x.id) || 0))+1;
      const entry = {id,name,type,city,country,address,province:clean(b.province,80),suburb:clean(b.suburb,80),lat,lng,phone:clean(b.phone,50),website:url(b.website),hours:clean(b.hours,250)||null,category:'Store',tags:[type],rating:null,reviews:0,openNow:null,verified:true,isNew:true,verificationStatus:'source-confirmed',verificationCheckedAt:new Date().toISOString().slice(0,10),description:'Address and details reviewed by the master account.',slug:norm(name)+'-'+id,sourceUrls:[source]};
      rows.push(entry);
      let next = html.replace(marker,(_,a,c,z)=>a+JSON.stringify(rows).replace(/</g,'\\u003c')+z);
      if (!/NEW_STORE_IDS\s*=\s*\[[^\]]*\]/.test(next)) throw Error('New list marker missing');
      next = next.replace(/NEW_STORE_IDS\s*=\s*\[[^\]]*\]/,'NEW_STORE_IDS = ['+id+']');
      const put = await fetch(endpoint,{method:'PUT',headers,body:JSON.stringify({message:'Add reviewed store: '+name+' [skip render]',content:Buffer.from(next).toString('base64'),sha:file.sha,branch:'main'}),signal:AbortSignal.timeout(30000)});
      if (put.status === 409 || put.status === 422) return res.status(409).json({error:'Map changed or GitHub rejected the update. Reload and retry.'});
      if (!put.ok) throw Error('GitHub write failed');
      const result = await put.json();
      res.json({ok:true,id,commit:result.commit?.sha, message:'Published to GitHub. Cloudflare will deploy the update.'});
    } catch { res.status(503).json({error:'Publication failed. Check GitHub configuration and map status.'}); }
    finally { publishing = false; }
  });
}
