// Aggregate-only discovery and collection activity. Dates use SAST.
const day=()=>new Date(Date.now()+7200000).toISOString().slice(0,10);
const categories=['All','Dispensary','Private Club','Grow Shop','CBD Shop','Headshop','Facilities','Other'];
const buckets=['zero','few','many'];
export function createExperienceInsights(db,save){
  const state=db.experienceInsights ||= {startedAt:new Date().toISOString(),days:{}};
  let pending=null;
  function schedule(){if(!pending){pending=setTimeout(()=>{pending=null;save()},15000);pending.unref?.()}}
  function row(){
    const today=day();
    for(const d of Object.keys(state.days))if(d<new Date(Date.now()+7200000-180*86400000).toISOString().slice(0,10))delete state.days[d];
    return state.days[today] ||= {search:{zero:0,few:0,many:0},categories:{},savedAdded:0,savedRemoved:0,visitedAdded:0,visitedRemoved:0};
  }
  function search(category,bucket){
    if(!categories.includes(category)||!buckets.includes(bucket))return false;
    const r=row();r.search[bucket]++;const c=r.categories[category] ||= {zero:0,few:0,many:0};c[bucket]++;schedule();return true;
  }
  function ids(list){return new Set((Array.isArray(list)?list:[]).map(x=>String(typeof x==='object'&&x!==null?(x.storeId??x.id??''):x)).filter(x=>/^[1-9]\d{0,8}$/.test(x)))}
  function collection(before,after){
    const counts={};
    for(const k of ['saved','visited']){
      const a=ids(before?.[k]),b=ids(after?.[k]);
      counts[k+'Added']=[...b].filter(x=>!a.has(x)).length;
      counts[k+'Removed']=[...a].filter(x=>!b.has(x)).length;
    }
    if(Object.values(counts).some(Boolean)){const r=row();for(const [k,v] of Object.entries(counts))r[k]+=v;}
  }
  function snapshot(dates,all){
    const series=dates.map(date=>({date,...(state.days[date]||{search:{zero:0,few:0,many:0},categories:{},savedAdded:0,savedRemoved:0,visitedAdded:0,visitedRemoved:0})}));
    const totals={zero:0,few:0,many:0,savedAdded:0,savedRemoved:0,visitedAdded:0,visitedRemoved:0,currentSaved:0,currentVisited:0},byCategory={};
    for(const r of series){
      for(const k of buckets)totals[k]+=r.search[k]||0;
      for(const k of ['savedAdded','savedRemoved','visitedAdded','visitedRemoved'])totals[k]+=r[k]||0;
      for(const [name,c] of Object.entries(r.categories)){const a=byCategory[name] ||= {zero:0,few:0,many:0};for(const k of buckets)a[k]+=c[k]||0}
    }
    for(const d of Object.values(db.userData||{})){totals.currentSaved+=ids(d.saved).size;totals.currentVisited+=ids(d.visited).size}
    const reports=db.supportReports||[],support={open:reports.filter(r=>r.status==='open').length,opened:0,resolved:0,categories:{}};
    const selected=new Set(dates);
    const reportSeries=dates.map(date=>({date,opened:0,resolved:0}));
    const reportDays=new Map(reportSeries.map(r=>[r.date,r]));
    for(const r of reports){
      const created=new Date(Date.parse(r.createdAt)+7200000).toISOString().slice(0,10);
      if(selected.has(created)){support.opened++;support.categories[r.category]=(support.categories[r.category]||0)+1;reportDays.get(created).opened++}
      if(r.closedAt){const closed=new Date(Date.parse(r.closedAt)+7200000).toISOString().slice(0,10);if(selected.has(closed)){support.resolved++;reportDays.get(closed).resolved++}}
    }
    const quality={total:all.size,missingAddress:0,missingCoordinates:0,missingContact:0,duplicateNames:0,review:[]},names=new Map();
    for(const s of all.values()){const key=(String(s.name||'').trim().toLowerCase()+'|'+String(s.city||'').trim().toLowerCase());names.set(key,(names.get(key)||0)+1)}
    for(const s of all.values()){
      const issues=[];
      if(s.reviewed)continue;
      if(!String(s.address||'').trim()){quality.missingAddress++;issues.push('Address')}
      if(s.lat==null||s.lng==null||!Number.isFinite(Number(s.lat))||!Number.isFinite(Number(s.lng))||Math.abs(Number(s.lat))>90||Math.abs(Number(s.lng))>180){quality.missingCoordinates++;issues.push('Coordinates')}
      if(!s.phone&&!s.website){quality.missingContact++;issues.push('Contact')}
      const key=(String(s.name||'').trim().toLowerCase()+'|'+String(s.city||'').trim().toLowerCase());
      if(names.get(key)>1){quality.duplicateNames++;issues.push('Possible duplicate')}
      if(issues.length)quality.review.push({id:s.id,name:s.name,city:s.city,issues});
    }
    return {startedAt:state.startedAt,series,totals,byCategory,support,reportSeries,quality};
  }
  return {search,collection,snapshot};
}
