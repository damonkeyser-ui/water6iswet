// Aggregated, master-only insights. No IP addresses, emails or request bodies are retained.
const DAY=86400000, OFFSET=7200000, BLEAF='999999999';
const kinds=['pin_open','directions','website','phone'];
const dateKey=t=>new Date(t+OFFSET).toISOString().slice(0,10);
const dates=(now,n)=>Array.from({length:n},(_,i)=>dateKey(now-(n-1-i)*DAY));
export function createAnalyticsInsights(db,save){
  const now=Date.now();
  const state=db.insightMetrics ||= {version:1,startedAt:new Date(now).toISOString(),days:{},memberDays:{}};
  let dirty=false,pruned='';
  const liveEvents=[];
  function live(kind,storeId=null){liveEvents.unshift({kind,storeId:storeId==null?null:String(storeId),at:Date.now()});if(liveEvents.length>40)liveEvents.length=40;}
  function prune(t=Date.now()){
    const today=dateKey(t);if(today===pruned)return;pruned=today;
    const keep=new Set(dates(t,180)),memberKeep=new Set(dates(t,90));
    for(const k of Object.keys(state.days))if(!keep.has(k))delete state.days[k];
    for(const [id,days] of Object.entries(state.memberDays)){
      const filtered=days.filter(d=>memberKeep.has(d));
      if(filtered.length)state.memberDays[id]=filtered;else delete state.memberDays[id];
    }
  }
  function bucket(day){return state.days[day] ||= {actions:{},stores:{},auth:{success:0,rejected:0,limited:0}}}
  function action(storeId,event,time=Date.now()){
    if(!kinds.includes(event)||!/^[1-9]\d{0,8}$/.test(String(storeId))||!Number.isFinite(time))return;
    prune();const day=dateKey(time),b=bucket(day),id=String(storeId);
    b.actions[event]=(b.actions[event]||0)+1;
    const store=b.stores[id] ||= {};store[event]=(store[event]||0)+1;
    dirty=true;
  }
  function auth(status){
    const b=bucket(dateKey(Date.now()));b.auth ||= {success:0,rejected:0,limited:0};
    if(status===429)b.auth.limited++;
    else if(status===401||status===403)b.auth.rejected++;
    else if(status>=200&&status<300)b.auth.success++;
    else return;
    live(status===429?'login_limited':status>=400?'login_rejected':'login_success');
    dirty=true;prune();
  }
  function heartbeat(id){
    if(!id)return false;
    prune();const day=dateKey(Date.now()),days=state.memberDays[id] ||= [];
    if(days.includes(day))return false;
    days.push(day);dirty=true;return true;
  }
  function removeUser(id){delete state.memberDays[id];dirty=true}
  // Import only the retained action rows once. Earlier history may be incomplete.
  if(!state.imported){
    const allowed=new Set(dates(now,180));
    for(const row of db.analytics||[]){const t=Date.parse(row.at);if(Number.isFinite(t)&&allowed.has(dateKey(t)))action(row.storeId,row.event,t)}
    state.imported=true;dirty=true;
  }
  prune();if(dirty){save();dirty=false}
  const timer=setInterval(()=>{prune();if(dirty){save();dirty=false}},60000);timer.unref();
  function snapshot(period,listings,range=null){
    const t=Date.now(),n=[1,7,30,90].includes(Number(period))?Number(period):30;
    prune();const days=range?.days||dates(t,n),previous=range?.previous||dates(t,2*n).slice(0,n),members=db.users.filter(u=>u.role!=='master');
    function build(keys){
      const result=keys.map(date=>({date,actions:0,pin_open:0,directions:0,website:0,phone:0,bleaf:0,registrations:0,active:0,loginSuccess:0,loginRejected:0,loginLimited:0}));
      const map=new Map(result.map(x=>[x.date,x]));
      for(const row of result){
        const b=state.days[row.date];if(!b)continue;
        for(const k of kinds){row[k]=b.actions?.[k]||0;row.actions+=row[k]}
        row.bleaf=b.stores?.[BLEAF]?.website||0;
        row.loginSuccess=b.auth?.success||0;row.loginRejected=b.auth?.rejected||0;row.loginLimited=b.auth?.limited||0;
      }
      for(const u of members){
        const created=Date.parse(u.createdAt);if(Number.isFinite(created)){const row=map.get(dateKey(created));if(row)row.registrations++}
        for(const day of state.memberDays[u.id]||[]){const row=map.get(day);if(row)row.active++}
      }
      return result;
    }
    const series=build(days),prior=build(previous);
    const sum=rows=>Object.fromEntries(['actions',...kinds,'bleaf','registrations','loginSuccess','loginRejected','loginLimited'].map(k=>[k,rows.reduce((a,r)=>a+(r[k]||0),0)]));
    const storeCounts={},categoryCounts={};
    for(const day of days){
      for(const [id,counts] of Object.entries(state.days[day]?.stores||{})){
        if(id===BLEAF)continue;
        const listing=listings.get(id);if(!listing)continue;
        const total=kinds.reduce((a,k)=>a+(counts[k]||0),0);
        const s=storeCounts[id] ||= {id,name:listing.name,city:listing.city,type:listing.type,actions:0,opens:0};
        s.actions+=total;s.opens+=counts.pin_open||0;
        const cat=listing.type||'Other';categoryCounts[cat]=(categoryCounts[cat]||0)+total;
      }
    }
    const day1={eligible:0,returned:0},day7={eligible:0,returned:0};
    const today=dateKey(t),started=dateKey(Date.parse(state.startedAt));
    for(const u of members){
      const created=Date.parse(u.createdAt);if(!Number.isFinite(created))continue;
      const cohort=dateKey(created);if(cohort<started||!days.includes(cohort))continue;
      for(const [offset,metric] of [[1,day1],[7,day7]]){
        const target=dateKey(created+offset*DAY);
        if(target>=today)continue;metric.eligible++;
        if((state.memberDays[u.id]||[]).includes(target))metric.returned++;
      }
    }
    const recent=[];
    // Hourly operational events remain in the process monitor; this feed contains daily aggregates.
    for(const row of [...series].reverse().slice(0,7))recent.push({date:row.date,actions:row.actions,registrations:row.registrations,loginRejected:row.loginRejected,loginLimited:row.loginLimited});
    const liveFeed=liveEvents.map(e=>({kind:e.kind,at:e.at,place:e.storeId===BLEAF?'B-Leaf':listings.get(e.storeId)?.name||null}));
    return {liveFeed,updatedAt:new Date(t).toISOString(),trackingSince:state.startedAt,period:days.length,comparisonComplete:range?range.comparisonComplete&&previous[0]>=dateKey(Date.parse(state.startedAt)):true,priorSeries:range?prior:undefined,series,totals:sum(series),previous:sum(prior),
      activeAccounts:new Set(members.filter(u=>(state.memberDays[u.id]||[]).some(d=>days.includes(d))).map(u=>u.id)).size,
      retention:{day1,day7},topStores:Object.values(storeCounts).sort((a,b)=>b.actions-a.actions).slice(0,10),
      categories:Object.entries(categoryCounts).sort((a,b)=>b[1]-a[1]).map(([name,actions])=>({name,actions})),
      recent,scope:'Client-reported map interactions; signed-in activity recorded via heartbeat. Imported history may be incomplete.'};
  }
  return {action,auth,heartbeat,removeUser,snapshot,live};
}