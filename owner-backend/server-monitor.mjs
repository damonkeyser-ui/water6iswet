import { performance } from 'node:perf_hooks';

const plans = {
  free: { cpu: 0.1, ram: 512, next: '0.5c-512mb' },
  '0.5c-512mb': { cpu: 0.5, ram: 512, next: '1c-2g' },
  '1c-2g': { cpu: 1, ram: 2048, next: '2c-4g' },
  '2c-4g': { cpu: 2, ram: 4096, next: '2c-8g' },
  '2c-8g': { cpu: 2, ram: 8192, next: '2c-16g' },
  '2c-16g': { cpu: 2, ram: 16384, next: null }
};

export function createServerMonitor({ getUserId = () => null, plan = process.env.W6_SERVER_PLAN } = {}) {
  const started = Date.now(), buckets = new Map(), users = new Map(), endpoints = new Map();
  let lastCpu = process.cpuUsage(), lastTime = performance.now(), cpuSamples = [], resourceSamples = [];
  function sampleCpu() {
    const current = process.cpuUsage(), now = performance.now(), elapsed = now - lastTime;
    if (elapsed > 0) {
      const cores = ((current.user - lastCpu.user) + (current.system - lastCpu.system)) / (elapsed * 1000);
      cpuSamples.push(cores);
      resourceSamples.push({ at: Date.now(), cores, rssMb: process.memoryUsage().rss / 1048576 });
      if (resourceSamples.length > 720) resourceSamples.shift();
      if (cpuSamples.length > 12) cpuSamples.shift();
    }
    lastCpu = current; lastTime = now;
  }
  setInterval(sampleCpu, 5000).unref();
  function prune() {
    const cutoff = Date.now() - 86400000;
    for (const [k] of buckets) if (k < Math.floor(cutoff / 60000)) buckets.delete(k);
    for (const [k, t] of users) if (t < cutoff) users.delete(k);
    const minuteCutoff=Math.floor((Date.now()-3600000)/60000);
    for(const [route,rows] of endpoints){for(const k of rows.keys())if(k<minuteCutoff)rows.delete(k);if(!rows.size)endpoints.delete(route);}
  }
  setInterval(prune, 60000).unref();
  function middleware(req, res, next) {
    if (!req.path.startsWith('/api/') || req.path.startsWith('/api/ops/')) return next();
    const start = performance.now();
    const userId = getUserId(req);
    res.once('finish', () => {
      const now = Date.now(), minute = Math.floor(now / 60000);
      let b = buckets.get(minute);
      if (!b) { b = { count: 0, errors: 0, totalMs: 0, samples: [] }; buckets.set(minute, b); }
      b.count++;
      if (res.statusCode >= 500) b.errors++;
      const ms = performance.now() - start;
      b.totalMs += ms;
      const matched=typeof req.route?.path==='string'?req.route.path:'unmatched';
      const route=(endpoints.has(matched)||endpoints.size<99)?matched:'other';
      let rows=endpoints.get(route);if(!rows){rows=new Map();endpoints.set(route,rows);}
      let e=rows.get(minute);if(!e){e={count:0,errors:0,totalMs:0,samples:[]};rows.set(minute,e);}
      e.count++;e.totalMs+=ms;if(res.statusCode>=500)e.errors++;
      if(e.samples.length<64)e.samples.push(ms);else {const i=Math.floor(Math.random()*e.count);if(i<64)e.samples[i]=ms;}
      // Bounded reservoir for approximate latency percentiles.
      if (b.samples.length < 128) b.samples.push(ms);
      else { const i = Math.floor(Math.random() * b.count); if (i < 128) b.samples[i] = ms; }
      if (userId && (users.has(userId) || users.size < 100000)) users.set(userId, now);
    });
    next();
  }
  function snapshot(db, storageKind) {
    prune();
    const now = Date.now(), spec = plans[plan] || null, hour = Math.floor(now / 3600000);
    const hours = Array.from({ length: 24 }, (_, i) => ({ hour: (hour - 23 + i) * 3600000, requests: 0, errors: 0, averageMs: null }));
    const durationByHour = Array(24).fill(0);
    let requests = 0, errors = 0, recent = 0, recentErrors = 0, samples = [];
    for (const [minute, b] of buckets) {
      const h = Math.floor(minute / 60), index = h - (hour - 23);
      if (index >= 0 && index < 24) {
        hours[index].requests += b.count;
        hours[index].errors += b.errors;
        durationByHour[index] += b.totalMs || 0;
      }
      requests += b.count; errors += b.errors;
      if (minute >= Math.floor(now / 60000) - 59) {
        recent += b.count; recentErrors += b.errors; samples.push(...b.samples);
      }
    }
    hours.forEach((h,i) => { h.averageMs = h.requests ? Math.round(durationByHour[i] / h.requests) : null; });
    samples.sort((a,b) => a-b);
    const p95 = samples.length ? Math.round(samples[Math.ceil(samples.length * .95) - 1]) : null;
    const cpu = cpuSamples.length ? cpuSamples.reduce((a,b)=>a+b,0)/cpuSamples.length : null;
    const rss = Math.round(process.memoryUsage().rss / 1048576);
    const cpuPct = spec && cpu !== null ? Math.round(cpu / spec.cpu * 100) : null;
    const ramPct = spec ? Math.round(rss / spec.ram * 100) : null;
    const members = db.users.filter(u => u.role !== 'master');
    const registrations = members.filter(u => Date.parse(u.createdAt) >= now - 7*86400000).length;
    const memberDaily = Array.from({ length: 14 }, (_, i) => {
      const date = new Date(now + 7200000 - (13-i)*86400000).toISOString().slice(0,10);
      return { date, registered: 0, verified: 0 };
    });
    const dayMap = new Map(memberDaily.map(d=>[d.date,d]));
    for (const u of members) {
      const t=Date.parse(u.createdAt);
      if (!Number.isFinite(t)) continue;
      const day=dayMap.get(new Date(t+7200000).toISOString().slice(0,10));
      if(day){day.registered++;if(u.emailVerified)day.verified++;}
    }
    const resourceHistory = Array.from({length:12},(_,i)=>({at:Math.floor(now/300000)*300000-(11-i)*300000, cores:null, rssMb:null, cpuPercent:null, memoryPercent:null}));
    const resourceBuckets=Array.from({length:12},()=>[]);
    for(const sample of resourceSamples){const i=(Math.floor(sample.at/300000)*300000-resourceHistory[0].at)/300000;if(i>=0&&i<12)resourceBuckets[i].push(sample);}
    resourceHistory.forEach((row,i)=>{const a=resourceBuckets[i];if(!a.length)return;row.cores=Number((a.reduce((n,s)=>n+s.cores,0)/a.length).toFixed(2));row.rssMb=Math.round(a.reduce((n,s)=>n+s.rssMb,0)/a.length);if(spec){row.cpuPercent=Math.round(row.cores/spec.cpu*100);row.memoryPercent=Math.round(row.rssMb/spec.ram*100);}});
    const minuteNow=Math.floor(now/60000);
    let traffic5m=0,prior25=0;
    for(const [m,b] of buckets){if(m>=minuteNow-4)traffic5m+=b.count;else if(m>=minuteNow-29)prior25+=b.count;}
    const endpointStats=[];
    for(const [route,rows] of endpoints){
      let count=0,errors=0,total=0,values=[];
      for(const [m,b] of rows)if(m>=minuteNow-59){count+=b.count;errors+=b.errors;total+=b.totalMs;values.push(...b.samples);}
      if(!count)continue;values.sort((a,b)=>a-b);
      endpointStats.push({route,requests:count,errors,averageMs:Math.round(total/count),p95Ms:Math.round(values[Math.ceil(values.length*.95)-1])});
    }
    endpointStats.sort((a,b)=>b.p95Ms-a.p95Ms);
    const reasons = [];
    if (cpuPct !== null && cpuPct >= 70) reasons.push('Sustained process CPU is high.');
    if (ramPct !== null && ramPct >= 80) reasons.push('Process memory is near the configured limit.');
    if (recent >= 30 && recentErrors/recent >= .02) reasons.push('The API has an elevated server-error rate. Investigate errors first.');
    if (recent >= 30 && p95 !== null && p95 > 750) reasons.push('API response times are elevated. Check database and dependency latency.');
    const ready = now - started >= 900000;
    const advice = !spec ? 'Configure W6_SERVER_PLAN to compare usage with your compute allocation.' :
      !ready ? 'Collect at least 15 minutes of activity before judging capacity.' :
      reasons.length ? 'Investigate bottlenecks and consider the next compute size.' : 'No immediate capacity warning in this process.';
    return { measuredAt: now, uptimeSeconds: Math.floor((now-started)/1000), scope: 'Current API process; resets on restart', 
      endpointStats:endpointStats.slice(0,15), traffic5m, baseline5m:prior25/5, memberDaily, resourceHistory, plan: spec ? plan : null, allocation: spec ? { cpu: spec.cpu, ramMb: spec.ram } : null,
      cpuCores: cpu, cpuPercent: cpuPct, rssMb: rss, memoryPercent: ramPct,
      totalUsers: members.length, activeUsers24h: users.size, registrations7d: registrations,
      verifiedUsers: members.filter(u=>u.emailVerified).length,
      requests24h: requests, requests60m: recent, errors24h: errors, errors60m: recentErrors,
      p95Ms: p95, hourly: hours, storage: storageKind, advice, reasons, nextPlan: spec?.next || null };
  }
  return { middleware, snapshot };
}
