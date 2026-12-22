// Privacy-minimised operational aggregates and observed subscription milestones.
const DAY=86400000, OFFSET=7200000, BLEAF='999999999';
const date=t=>new Date(t+OFFSET).toISOString().slice(0,10);
const shift=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*DAY).toISOString().slice(0,10);
const range=(end,n)=>Array.from({length:n},(_,i)=>shift(end,i-n+1));
export function resolveReportRange(start,end,now=Date.now()){
  const valid=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
  if(!valid(start)||!valid(end))throw Error('Choose valid start and end dates.');
  const today=date(now),n=Math.round((Date.parse(end)-Date.parse(start))/DAY)+1;
  if(n<1||n>90||end>today||start<shift(today,-179))throw Error('Choose up to 90 days within the last 180 days.');
  const days=range(end,n),previous=range(shift(start,-1),n);
  return {days,previous,comparisonComplete:previous[0]>=shift(today,-179)};
}
export function deviceClass(ua=''){
  const s=String(ua);
  if(/iPad/i.test(s))return 'iPad';
  if(/iPhone|iPod/i.test(s))return 'iPhone';
  if(/Android/i.test(s))return 'Android';
  if(/Windows|Macintosh|Mac OS X|Linux|CrOS/i.test(s))return 'Desktop';
  return 'Other';
}
export function createAdvancedInsights(db,save){
  const now=Date.now();
  const s=db.advancedInsights ||= {startedAt:new Date(now).toISOString(),members:{},days:{},alerts:{},history:[],processed:{}};
  let lastPrune='',authMinutes=new Map(),healthy=new Map(),providerFailures=new Map();
  function prune(){
    const today=date(Date.now());if(today===lastPrune)return;lastPrune=today;
    const keep90=new Set(range(today,90)),keep180=new Set(range(today,180));
    for(const k of Object.keys(s.days))if(!keep180.has(k))delete s.days[k];
    for(const [id,m] of Object.entries(s.members)){
      for(const d of Object.keys(m.devices||{}))if(!keep90.has(d))delete m.devices[d];
      for(const [k,t] of Object.entries(m.steps||{}))if(t<Date.now()-90*DAY)delete m.steps[k];
      if(!Object.keys(m.devices||{}).length&&!Object.keys(m.steps||{}).length)delete s.members[id];
    }
    for(const [id,t] of Object.entries(s.processed))if(t<Date.now()-180*DAY)delete s.processed[id];
    s.history=s.history.filter(h=>h.at>=Date.now()-30*DAY).slice(0,100);
    save();
  }
  function bucket(day=date(Date.now())){return s.days[day] ||= {placements:{},billing:{activated:0,canceled:0},activeAtFirstSample:null};}
  function milestone(user,step){
    if(!user||user.role==='master'||!['checkout','paid','map'].includes(step)||!(Date.parse(user.createdAt)>=Date.parse(s.startedAt)))return false;
    prune();const m=s.members[user.id] ||= {steps:{},devices:{}};m.steps ||= {};
    if(m.steps[step])return false;m.steps[step]=Date.now();return true;
  }
  function device(id,kind){
    if(!id||!['iPhone','iPad','Android','Desktop','Other'].includes(kind))return false;
    prune();const m=s.members[id] ||= {steps:{},devices:{}};m.devices ||= {};
    const d=m.devices[date(Date.now())] ||= [];
    if(d.includes(kind))return false;d.push(kind);return true;
  }
  function placement(kind){
    if(!['map','dashboard','other'].includes(kind))kind='unknown';
    const b=bucket();b.placements[kind]=(b.placements[kind]||0)+1;
  }
  function billing(eventId,kind){
    if(!eventId||!['activated','canceled'].includes(kind)||s.processed[eventId])return false;
    prune();s.processed[eventId]=Date.now();bucket().billing[kind]++;return true;
  }
  function sampleBilling(){
    prune();const b=bucket();if(b.activeAtFirstSample!==null)return;
    const t=Date.now();b.activeAtFirstSample=db.users.filter(u=>u.role!=='master'&&u.stripeSubscription&&u.subscriptionStatus==='active'&&Date.parse(u.subscriptionEndsAt)>t).length;save();
  }
  function auth(status){
    const minute=Math.floor(Date.now()/60000),b=authMinutes.get(minute)||{rejected:0,limited:0};
    if(status===401||status===403)b.rejected++;else if(status===429)b.limited++;else return;
    authMinutes.set(minute,b);for(const k of authMinutes.keys())if(k<minute-4)authMinutes.delete(k);
  }
  function transition(key,bad,detail){
    const current=s.alerts[key];
    if(bad){
      healthy.delete(key);if(current)return false;
      const at=Date.now();s.alerts[key]={at,detail};s.history.unshift({key,state:'opened',at,detail});return true;
    }
    if(!current)return false;
    const n=(healthy.get(key)||0)+1;healthy.set(key,n);if(n<2)return false;
    delete s.alerts[key];healthy.delete(key);s.history.unshift({key,state:'resolved',at:Date.now(),detail:'Threshold cleared.'});return true;
  }
  function finish(changed){if(changed){s.history=s.history.slice(0,100);save();}}
  function evaluate(o){
    const minute=Math.floor(Date.now()/60000);let rejects=0,limited=0;
    for(const [k,b] of authMinutes)if(k>=minute-4){rejects+=b.rejected;limited+=b.limited}else authMinutes.delete(k);
    let changed=false;const check=(k,b,d)=>{changed=transition(k,b,d)||changed};
    if(o.cpuPercent!==null)check('CPU capacity',o.cpuPercent>=70,'Process CPU at or above 70% of configured allocation.');
    if(o.memoryPercent!==null)check('Memory capacity',o.memoryPercent>=80,'Process memory at or above 80% of configured allocation.');
    if(o.requests60m>=30){
      check('API errors',o.errors60m/o.requests60m>=.02,'At least 2% of recent API responses are server errors.');
      if(o.p95Ms!==null)check('API latency',o.p95Ms>=750,'Recent p95 API latency is at least 750 ms.');
    }
    if(o.uptimeSeconds>=1800&&o.baseline5m>=10)check('Traffic spike',o.traffic5m>=100&&o.traffic5m>=3*o.baseline5m,'Five-minute traffic is at least 3x the preceding baseline.');
    check('Login pressure',rejects>=10||limited>0,'Elevated rejected or rate-limited login attempts in five minutes.');
    finish(changed);
  }
  function providers(rows){
    let changed=false;
    for(const row of rows){
      if(row.state==='not configured')continue;
      const fails=row.state==='available'?0:(providerFailures.get(row.name)||0)+1;providerFailures.set(row.name,fails);
      if(fails){healthy.delete(row.name+' connection');if(fails>=2)changed=transition(row.name+' connection',true,'Provider checks failed twice. Check configuration or availability.')||changed;}
      else changed=transition(row.name+' connection',false,'')||changed;
    }
    finish(changed);
  }
  function snapshot(days,listings){
    prune();const chosen=new Set(days),members=db.users.filter(u=>u.role!=='master'),started=Date.parse(s.startedAt);
    const cohort=members.filter(u=>Date.parse(u.createdAt)>=started&&chosen.has(date(Date.parse(u.createdAt))));
    let verified=0,checkout=0,paid=0,map=0;
    for(const u of cohort){
      const step=s.members[u.id]?.steps||{};
      if(!u.emailVerified)continue;verified++;
      if(!step.checkout)continue;checkout++;
      if(!step.paid)continue;paid++;
      if(step.map)map++;
    }
    const deviceSets={};for(const u of members){
      const devices=s.members[u.id]?.devices||{},seen=new Set();
      for(const [d,kinds] of Object.entries(devices))if(chosen.has(d))for(const k of kinds)seen.add(k);
      for(const k of seen)deviceSets[k]=(deviceSets[k]||0)+1;
    }
    const placements={};let activated=0,canceled=0,baseline=null;
    for(const d of days){
      const b=s.days[d];if(!b)continue;
      for(const [k,v] of Object.entries(b.placements||{}))placements[k]=(placements[k]||0)+v;
      activated+=b.billing?.activated||0;canceled+=b.billing?.canceled||0;
      if(d===days[0])baseline=b.activeAtFirstSample;
    }
    const cells=new Map();
    for(const d of days)for(const [id,counts] of Object.entries(db.insightMetrics?.days?.[d]?.stores||{})){
      if(id===BLEAF)continue;const p=listings.get(id);if(!p)continue;
      const lat=Number(p.lat),lng=Number(p.lng);if(!Number.isFinite(lat)||!Number.isFinite(lng))continue;
      const region=lat>=-36&&lat<=-21&&lng>=16&&lng<=33?'South Africa':lat>=49&&lat<=60&&lng>=-9&&lng<=2.5?'United Kingdom':null;
      if(!region||p.lat==null||p.lng==null)continue;
      const y=Math.floor(lat*2)/2,x=Math.floor(lng*2)/2,key=region+'|'+y+'|'+x;
      const cell=cells.get(key)||{region,lat:y,lng:x,actions:0};
      cell.actions+=['pin_open','directions','website','phone'].reduce((n,k)=>n+(counts[k]||0),0);cells.set(key,cell);
    }
    return {startedAt:s.startedAt,funnel:{registered:cohort.length,verified,checkout,paid,map},
      devices:Object.entries(deviceSets).map(([name,accounts])=>({name,accounts})).sort((a,b)=>b.accounts-a.accounts),
      placements:Object.entries(placements).map(([name,clicks])=>({name,clicks})).sort((a,b)=>b.clicks-a.clicks),
      billing:{activated,canceled,baseline,churnPercent:baseline>0?Number((canceled/baseline*100).toFixed(1)):null},
      heatmap:[...cells.values()].filter(c=>c.actions>=3),
      alerts:{open:Object.entries(s.alerts).map(([key,v])=>({key,...v})),history:s.history.slice(0,50)}};
  }
  prune();
  return {milestone,device,placement,billing,sampleBilling,auth,evaluate,providers,snapshot};
}