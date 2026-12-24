(function(){
'use strict';
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
const fmt=n=>typeof n==='number'&&Number.isFinite(n)?n.toLocaleString('en-ZA'):'—';
const label={pin_open:'Pin opened',directions:'Directions',website:'Website click',phone:'Phone tap',login_success:'Sign-in',login_rejected:'Sign-in rejected',login_limited:'Sign-in limited'};
function mount({host,quick,navigate}){
 const style=el('style');style.textContent=
 '.w6-command[hidden],.w6-quick[hidden]{display:none!important}.w6-quick,.w6-command{color:#e8f0e9;display:grid;gap:14px;margin-bottom:20px}.w6-quick h2,.w6-command h2,.w6-command h3,.w6-command p{margin:0}'+
 '.w6-quick h2{font-size:15px;color:#9ab09f}.w6-quick-links,.w6-command-actions,.w6-command-tabs{display:flex;gap:8px;flex-wrap:wrap}'+
 '.w6-quick button,.w6-command button{border:0;border-radius:10px;background:#18251c;color:#d9e9dc;padding:10px 13px;font:600 14px/1.3 inherit;cursor:pointer;min-height:40px}'+
 '.w6-quick button,.w6-command button{font-family:inherit;font-size:14px;font-weight:650}.w6-quick button:hover,.w6-command button:hover{background:#22372a}'+
 '.w6-command button[aria-pressed=true]{background:#338653;color:#052e16}.w6-quick button:focus-visible,.w6-command button:focus-visible{outline:2px solid #abcab3;outline-offset:2px}'+
 '.w6-command-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}.w6-command-head h2{font-size:clamp(24px,4vw,34px);letter-spacing:-.04em}'+
 '.w6-command-muted{font-size:13px;color:#9ab09f;line-height:1.5}.w6-command-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr));gap:12px}'+
 '.w6-command-card{background:#0d1612;border:1px solid #243028;border-radius:14px;padding:16px;min-width:0;display:grid;align-content:start;gap:9px}'+
 '.w6-command-card h3{font-size:17px}.w6-command-number{font-size:28px;font-weight:750;letter-spacing:-.04em;overflow-wrap:anywhere}.w6-command-card[data-level=warning]{border-left:3px solid #eab308}'+
 '.w6-command-card[data-level=critical]{border-left:3px solid #ef4444}.w6-command-list{display:grid;gap:8px}.w6-command-row{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:9px 0;border-bottom:1px solid #243028;overflow-wrap:anywhere}'+
 '.w6-command-row:last-child{border:0}.w6-command-row strong{flex-shrink:0}.w6-command select{background:#152119;color:#e8f0e9;border:1px solid #304437;border-radius:9px;padding:9px;font:inherit;min-height:40px}'+
 '.w6-command-list-scroll{max-height:300px;overflow:auto}.w6-command-wide{grid-column:1/-1}.w6-command-bar{height:7px;background:#243028;border-radius:10px;overflow:hidden}.w6-command-bar i{display:block;height:100%;background:#338653;border-radius:10px}';
 document.head.append(style);
 const btn=(text,fn)=>{const b=el('button','',text);b.type='button';b.onclick=fn;return b};
 const links=[['🧭 Command center','command'],['📈 Trends','trends'],['🌿 B-Leaf','platform','business'],['🖥️ Platform health','platform','platform'],['🛠️ Site reports','reports'],['📥 Reports & export','exports']];
 quick.append(el('h2','','Quick navigation'));const quickLinks=el('div','w6-quick-links');
 for(const [name,p,v] of links)quickLinks.append(btn(name,()=>navigate(p,v)));quick.append(quickLinks);quick.classList.add('w6-quick');
 host.classList.add('w6-command');const head=el('div','w6-command-head'),title=el('div');title.append(el('h2','','🧭 Command center'),el('p','w6-command-muted','Management insights from recorded activity.'));
 const controls=el('div','w6-command-actions'),period=el('select');period.setAttribute('aria-label','Reporting period');
 for(const n of [7,30]){const o=el('option','',n+' days');o.value=String(n);period.append(o)}
 const refresh=btn('↻ Refresh',()=>load());controls.append(period,refresh);head.append(title,controls);host.append(head);
 const tabs=el('div','w6-command-tabs');tabs.setAttribute('aria-label','Command center sections');host.append(tabs);
 const status=el('p','w6-command-muted');status.setAttribute('role','status');host.append(status);
 const body=el('div','w6-command-grid');host.append(body);
 let current='pulse',active=false,serial=0,data=null,ops=null,services=null;
 const tabsDef=[['📊 Site pulse','pulse'],['📍 Places','places'],['🌿 B-Leaf','bleaf'],['🛡️ Operations','ops'],['📡 Recent activity','feed']];
 const tabButtons=new Map();
 for(const [name,key] of tabsDef){const b=btn(name,()=>{current=key;render()});tabButtons.set(key,b);tabs.append(b)}
 function card(title,wide=false){const c=el('article','w6-command-card'+(wide?' w6-command-wide':''));c.append(el('h3','',title));body.append(c);return c}
 function line(c,name,value){const r=el('div','w6-command-row');r.append(el('span','',name),el('strong','',value));c.append(r)}
 function metric(title,n,detail){const c=card(title);c.append(el('strong','w6-command-number',fmt(n)),el('p','w6-command-muted',detail));return c}
 function action(c,name,p,v){c.append(btn(name,()=>navigate(p,v)))}
 function comparison(key){
   if(!data)return 'Comparison unavailable';
   const first=data.series?.[0]?.date,started=Date.parse(data.trackingSince);
   const priorStart=Date.parse(first||'')-Number(period.value)*86400000;
   if(!Number.isFinite(started)||!Number.isFinite(priorStart)||started+86400000>priorStart)return 'Earlier history is still building';
   const n=data.totals?.[key],p=data.previous?.[key];if(typeof n!=='number'||typeof p!=='number')return 'Comparison unavailable';
   if(!p)return n?'No events in the preceding period':'No activity in either period';
   const change=(n-p)/p*100;return (change>=0?'+':'')+change.toFixed(1)+'% vs previous '+period.value+' days';
 }
 function render(){
   for(const [k,b] of tabButtons)b.setAttribute('aria-pressed',String(k===current));
   body.replaceChildren();
   if(current==='pulse'){
     metric('👥 New members',data?.totals?.registrations,comparison('registrations'));
     metric('🗺️ Map actions',data?.totals?.actions,comparison('actions'));
     metric('🌿 B-Leaf clicks',data?.totals?.bleaf,comparison('bleaf'));
     metric('⚡ API p95',ops?.p95Ms,ops?.p95Ms==null?'No latency samples':'Milliseconds · current API process');
     const c=card('📈 Daily activity',true),rows=data?.series||[];
     if(!rows.length)c.append(el('p','w6-command-muted','Activity unavailable.'));
     else {const list=el('div','w6-command-list w6-command-list-scroll');c.append(list);const max=Math.max(1,...rows.map(r=>r.actions||0));for(const r of rows){const row=el('div','w6-command-row'),bar=el('div','w6-command-bar'),fill=el('i');fill.style.width=((r.actions||0)/max*100)+'%';bar.style.flex='1';fill.setAttribute('aria-hidden','true');bar.append(fill);row.append(el('span','',r.date),bar,el('strong','',fmt(r.actions)));list.append(row)}}
     action(c,'Open trends →','trends');
   }else if(current==='places'){
     const c=card('📍 Most active places',true);c.append(el('p','w6-command-muted','Ranked by recorded map actions for this period.'));
     if(!data?.topStores?.length)c.append(el('p','w6-command-muted','No ranked places available yet.'));
     for(const p of data?.topStores||[]){const d=el('details','w6-command-row'),sum=el('summary','',p.name+(p.city?' · '+p.city:''));d.append(sum,el('p','w6-command-muted',fmt(p.actions)+' actions · '+fmt(p.opens)+' pin opens · '+(p.type||'Place')));c.append(d)}
     action(c,'Explore map analytics →','platform','map');
   }else if(current==='bleaf'){
     const c=card('🌿 B-Leaf referrals');line(c,'Tracked clicks',fmt(data?.totals?.bleaf));line(c,'Change',comparison('bleaf'));line(c,'All website clicks',fmt(data?.totals?.website));action(c,'Open B-Leaf analytics →','platform','business');
     const d=card('Daily clicks'),list=el('div','w6-command-list w6-command-list-scroll');d.append(list);for(const r of data?.series||[])line(list,r.date,fmt(r.bleaf));if(!data)d.append(el('p','w6-command-muted','Referral data unavailable.'));
   }else if(current==='ops'){
     const c=card('🖥️ API health');line(c,'Storage',ops?.storage||'Unavailable');line(c,'CPU',ops?.cpuPercent==null?'—':fmt(ops.cpuPercent)+'%');line(c,'Memory',ops?.memoryPercent==null?'—':fmt(ops.memoryPercent)+'%');line(c,'Errors · 1h',fmt(ops?.errors60m));line(c,'p95 latency',ops?.p95Ms==null?'—':fmt(ops.p95Ms)+' ms');action(c,'Platform health →','platform','platform');
     const a=card('⚠️ Open alerts');const alerts=data?.advanced?.alerts?.open;
     if(!Array.isArray(alerts))a.append(el('p','w6-command-muted','Alert data unavailable.'));
     else if(!alerts.length)a.append(el('p','w6-command-muted','No open threshold alerts recorded.'));
     else for(const x of alerts){const item=el('div','w6-command-card');item.dataset.level='warning';item.append(el('strong','',x.key),el('p','w6-command-muted',x.detail||''));a.append(item)}
     const s=card('🔌 Connected services');if(!services?.services)s.append(el('p','w6-command-muted','Service checks unavailable.'));
     for(const v of services?.services||[])line(s,v.name,v.state);action(s,'Service analytics →','platform','platform');
   }else{
     const c=card('📡 Recent activity',true);c.append(el('p','w6-command-muted','Recent events in the current API process. This feed resets when the process restarts.'));
     if(!data?.liveFeed?.length)c.append(el('p','w6-command-muted','No recent events recorded in this process.'));
     for(const r of data?.liveFeed||[]){const time=new Date(r.at);line(c,(label[r.kind]||r.kind)+(r.place?' · '+r.place:''),Number.isFinite(time.getTime())?time.toLocaleTimeString('en-ZA',{timeZone:'Africa/Johannesburg'}):'—')}
     action(c,'Open analytics studio →','platform','overview');
   }
 }
 async function load(){
   const id=++serial;refresh.disabled=true;status.textContent='Loading measurements…';
   const results=await Promise.allSettled(['/api/ops/insights?days='+period.value,'/api/ops/overview','/api/ops/services'].map(p=>W6Auth.request(p)));
   if(id!==serial)return;
   [data,ops,services]=results.map(r=>r.status==='fulfilled'?r.value:null);
   const failures=results.filter(r=>r.status==='rejected').length;
   status.textContent=(failures?'Some measurements are unavailable · ':'Updated · ')+new Date().toLocaleTimeString('en-ZA',{timeZone:'Africa/Johannesburg'})+' SAST';
   refresh.disabled=false;render();
 }
 period.onchange=()=>{if(active)load()};
 function view(e){const next=e.detail==='command';if(next&&!active){active=true;load()}else if(!next)active=false}
 window.addEventListener('w6-command-view',view);
 const timer=setInterval(()=>{if(!host.isConnected){clearInterval(timer);window.removeEventListener('w6-command-view',view)}else if(active&&!document.hidden)load()},60000);
 if(!host.hidden){active=true;load()}else render();
}
window.W6CommandCenter={mount};
})();