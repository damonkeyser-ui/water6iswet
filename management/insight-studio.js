(function(){
  const root=document.getElementById('server-overview');
  if(!root||root.querySelector('#insight-studio'))return;
  const style=document.createElement('style');
  style.textContent=
  '#insight-studio{--is-line:#293b30;--is-bg:#101914;--is-muted:#9aafa0;--is-green:#45d884;--is-blue:#58b5ed;color:#e6f1e9;min-width:0;display:grid;gap:12px}'+
  '#insight-studio *{box-sizing:border-box}#insight-studio h2,#insight-studio h3,#insight-studio p{margin:0;color:inherit}'+
  '#insight-studio .is-muted{font-size:12px;line-height:1.5;color:var(--is-muted)}'+
  '#insight-studio .is-panel{background:var(--is-bg);border:1px solid var(--is-line);border-radius:15px;padding:16px;min-width:0}'+
  '#insight-studio .is-head,#insight-studio .is-row{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}'+
  '#insight-studio .is-head h2{font-size:22px;letter-spacing:-.04em}#insight-studio h3{font-size:17px;letter-spacing:-.025em}'+
  '#insight-studio .is-kicker{color:var(--is-green);font-size:10px;letter-spacing:.14em;font-weight:750;margin-bottom:4px}'+
  '#insight-studio .is-controls{display:flex;flex-wrap:wrap;gap:5px}'+
  '#insight-studio button{font-family:inherit;font-size:12px;font-weight:650;color:#c9dbce;background:#17251b;border:1px solid var(--is-line);border-radius:9px;padding:8px 11px;cursor:pointer}'+
  '#insight-studio button[aria-pressed=true],#insight-studio button[aria-selected=true],#insight-studio button:hover{color:#a4f2bd;background:#203e2b;border-color:#39774c}'+
  '#insight-studio button:focus-visible,#insight-studio input:focus-visible{outline:2px solid #7ee6a4;outline-offset:2px}'+
  '#insight-studio .is-tabs{border-bottom:1px solid var(--is-line);padding-bottom:10px}'+
  '#insight-studio .is-layout{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(220px,1fr);gap:12px}'+
  '#insight-studio .is-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(140px,100%),1fr));gap:9px}'+
  '#insight-studio .is-tile{border:1px solid var(--is-line);background:linear-gradient(145deg,#192a20,#101914);border-radius:12px;padding:12px;min-width:0}'+
  '#insight-studio .is-value{font-size:clamp(23px,4vw,32px);font-weight:750;letter-spacing:-.045em;overflow-wrap:anywhere}'+
  '#insight-studio .is-change{font-size:12px;color:#83e8a7}#insight-studio .is-warn{color:#ffb88c}'+
  '#insight-studio .is-chart{margin-top:14px;position:relative}#insight-studio .is-chart svg{width:100%;height:190px;display:block;overflow:visible}'+
  '#insight-studio .is-axis{display:flex;justify-content:space-between;font-size:10px;color:var(--is-muted)}'+
  '#insight-studio input[type=range]{width:100%;accent-color:var(--is-green);margin:7px 0}'+
  '#insight-studio .is-read{color:#a4f2bd;font-size:12px;min-height:20px}'+
  '#insight-studio .is-list{display:grid;gap:9px;margin-top:12px}#insight-studio .is-listrow{border-bottom:1px solid var(--is-line);padding-bottom:8px}'+
  '#insight-studio .is-track{height:7px;background:#293b30;border-radius:8px;overflow:hidden;margin-top:5px}#insight-studio .is-track i{display:block;height:100%;background:var(--is-green);border-radius:8px}'+
  '#insight-studio .is-feed{max-height:330px;overflow:auto;display:grid;gap:0}#insight-studio .is-feedrow{display:flex;align-items:center;gap:9px;border-bottom:1px solid var(--is-line);padding:9px 0}'+
  '#insight-studio .is-badge{display:grid;place-items:center;background:#203d2a;color:#79e69d;border-radius:9px;width:29px;height:29px;flex:none;font-size:13px;font-weight:700}'+
  '#insight-studio .is-alert{border-left:3px solid var(--is-green)}#insight-studio .is-alert.warn{border-left-color:#f18a65}'+
  '#insight-studio [hidden]{display:none!important}'+
  '@media(max-width:760px){#insight-studio .is-layout{grid-template-columns:1fr}#insight-studio .is-panel{padding:12px}#insight-studio .is-chart svg{height:150px}}';
  document.head.append(style);
  const host=document.createElement('section');host.id='insight-studio';
  host.innerHTML='<div class="is-head"><div><div class="is-kicker">ANALYTICS STUDIO</div><h2>Site intelligence</h2><p class="is-muted" id="is-status" role="status">Loading insights...</p></div><div class="is-controls" id="is-period" aria-label="Date range"></div></div>'+
  '<div class="is-panel is-alert" id="is-signals" role="status"></div><div class="is-controls is-tabs" id="is-tabs" aria-label="Analytics sections"></div>'+
  '<div id="is-content"></div>'+
  '<div class="is-row"><p class="is-muted">Aggregate reports contain no account identities.</p><button type="button" id="is-export">Download CSV</button></div>';
  root.querySelector('#ph-kpis').after(host);
  const $=id=>document.getElementById('is-'+id),ns='http://www.w3.org/2000/svg';
  const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=String(text);return e};
  const svg=(tag,attrs)=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e};
  const fmt=n=>Number(n||0).toLocaleString('en-ZA');
  const labels={actions:'Map actions',registrations:'New accounts',active:'Active accounts',pin_open:'Pin opens',directions:'Directions',website:'Website clicks',phone:'Phone taps',bleaf:'B-Leaf clicks',loginRejected:'Rejected logins',loginLimited:'Rate-limited logins',loginSuccess:'Successful logins'};
  const kinds={pin_open:'P',directions:'D',website:'W',phone:'T',login_success:'S',login_rejected:'!',login_limited:'!'};
  const tabLabels=[['audience','Audience'],['map','Map activity'],['security','Security'],['revenue','Revenue'],['live','Live feed']];
  let period=30,tab='audience',metric='registrations',data=null,seq=0;
  function button(parent,label,selected,fn,attr='aria-pressed'){
    const b=el('button','',label);b.type='button';b.setAttribute(attr,String(selected));b.onclick=fn;parent.append(b);
  }
  function controls(){
    $('period').replaceChildren();for(const n of [1,7,30,90])button($('period'),n===1?'Today':n+' days',n===period,()=>{period=n;data=null;render();load()});
    $('tabs').replaceChildren();for(const [id,label] of tabLabels)button($('tabs'),label,id===tab,()=>{tab=id;metric=id==='map'?'actions':id==='security'?'loginRejected':'registrations';render();controls()});
  }
  function panel(title,sub){const p=el('section','is-panel');p.append(el('h3','',title),el('p','is-muted',sub));return p}
  function layout(){return el('div','is-layout')}
  function tile(label,value,detail){const t=el('article','is-tile');t.append(el('p','is-muted',label),el('div','is-value',value),el('p','is-muted',detail));return t}
  function change(current,previous){if(!previous)return current?'No prior activity':'No activity in either period';const pct=(current-previous)/previous*100;return (pct>=0?'+':'')+pct.toFixed(1)+'% vs previous period'}
  function chart(p,keys){
    const controls=el('div','is-controls');for(const k of keys)button(controls,labels[k],k===metric,()=>{metric=k;render()});p.append(controls);
    if(!keys.includes(metric))metric=keys[0];
    const rows=data.series,values=rows.map(r=>Number(r[metric])||0),max=Math.max(1,...values),w=600,h=170,pad=12;
    const x=i=>pad+i*(w-2*pad)/Math.max(1,rows.length-1),y=v=>h-pad-v/max*(h-2*pad);
    const wrap=el('div','is-chart'),s=svg('svg',{viewBox:'0 0 '+w+' '+h,preserveAspectRatio:'none',role:'img','aria-label':labels[metric]+' over selected period'});
    const defs=svg('defs',{}),g=svg('linearGradient',{id:'is-chart-fill',x1:'0',x2:'0',y1:'0',y2:'1'});g.append(svg('stop',{offset:'0%','stop-color':'#45d884','stop-opacity':'.36'}),svg('stop',{offset:'100%','stop-color':'#45d884','stop-opacity':'.02'}));defs.append(g);s.append(defs);
    for(let i=0;i<5;i++){const yy=pad+i*(h-2*pad)/4;s.append(svg('line',{x1:pad,x2:w-pad,y1:yy,y2:yy,stroke:'#293b30','vector-effect':'non-scaling-stroke'}))}
    const line=values.map((v,i)=>(i?'L':'M')+x(i)+','+y(v)).join(' ');
    if(rows.length>1){s.append(svg('path',{d:line+' L'+x(rows.length-1)+','+(h-pad)+' L'+x(0)+','+(h-pad)+' Z',fill:'url(#is-chart-fill)'}),svg('path',{d:line,fill:'none',stroke:'#45d884','stroke-width':2.5,'vector-effect':'non-scaling-stroke','stroke-linecap':'round','stroke-linejoin':'round'}))}
    const dot=svg('circle',{r:4,fill:'#a5f4bd',stroke:'#101914','stroke-width':2});s.append(dot);wrap.append(s);p.append(wrap);
    const axis=el('div','is-axis');axis.append(el('span','',rows[0].date),el('span','','Peak '+fmt(Math.max(...values))),el('span','',rows.at(-1).date));p.append(axis);
    const read=el('div','is-read'),slider=el('input');slider.type='range';slider.min='0';slider.max=String(Math.max(0,rows.length-1));slider.value=slider.max;slider.setAttribute('aria-label','Inspect chart day');
    function inspect(i){i=Math.max(0,Math.min(rows.length-1,i));slider.value=String(i);dot.setAttribute('cx',x(i));dot.setAttribute('cy',y(values[i]));read.textContent=rows[i].date+' - '+labels[metric]+': '+fmt(values[i])}
    slider.oninput=()=>inspect(Number(slider.value));s.addEventListener('pointermove',e=>{const r=s.getBoundingClientRect();inspect(Math.round(((e.clientX-r.left)/r.width*w-pad)/(w-2*pad)*(rows.length-1)))});
    p.append(slider,read);inspect(rows.length-1);
  }
  function ranking(p,rows,key,label){
    if(!rows.length){p.append(el('p','is-muted','No recorded activity in this period.'));return}
    const list=el('div','is-list'),max=Math.max(1,...rows.map(r=>r[key]));
    for(const r of rows){const row=el('div','is-listrow'),head=el('div','is-row'),track=el('div','is-track'),bar=el('i');head.append(el('strong','',r.name),el('span','is-muted',fmt(r[key])+' '+label));bar.style.width=r[key]/max*100+'%';track.append(bar);row.append(head);if(r.city)row.append(el('p','is-muted',r.city+' - '+(r.type||'Listing')));row.append(track);list.append(row)}p.append(list);
  }
  function audience(content){
    const tiles=el('div','is-tiles'),t=data.totals,prev=data.previous;
    tiles.append(tile('New accounts',fmt(t.registrations),change(t.registrations,prev.registrations)),tile('Active accounts',fmt(data.activeAccounts),'Signed-in heartbeat in period'),tile('Map actions',fmt(t.actions),change(t.actions,prev.actions)));
    for(const [label,m] of [['Day 1 return',data.retention.day1],['Day 7 return',data.retention.day7]])tiles.append(tile(label,m.eligible?((m.returned/m.eligible)*100).toFixed(1)+'%':'--',fmt(m.returned)+' of '+fmt(m.eligible)+' eligible'));
    content.append(tiles);const grid=layout(),p=panel('Audience trend','Daily account and map activity; today is in progress');chart(p,['registrations','active','actions']);grid.append(p);
    const note=panel('Retention cohorts','Returns on the exact day after registration');note.append(el('p','is-muted','Only accounts registered after tracking began and old enough to return are included. Active accounts require a signed-in heartbeat.'));grid.append(note);content.append(grid);
  }
  function map(content){
    const t=data.totals,prev=data.previous,tiles=el('div','is-tiles');
    for(const k of ['pin_open','directions','website','phone','bleaf'])tiles.append(tile(labels[k],fmt(t[k]),change(t[k],prev[k])));
    content.append(tiles);const grid=layout(),p=panel('Map engagement','Daily recorded interactions');chart(p,['actions','pin_open','directions','website','phone','bleaf']);grid.append(p);
    const cats=panel('Category activity','Actions on listed places');ranking(cats,data.categories,'actions','actions');grid.append(cats);content.append(grid);
    const top=panel('Most engaged places','Top 10 by recorded actions');ranking(top,data.topStores,'actions','actions');content.append(top);
    const ad=panel('B-Leaf advertising','Tracked outbound clicks to b-leaf.co.za');const a=el('div','is-value',fmt(t.bleaf));ad.append(a,el('p','is-muted',change(t.bleaf,prev.bleaf)));content.append(ad);
  }
  function security(content){
    const t=data.totals,tiles=el('div','is-tiles');for(const k of ['loginSuccess','loginRejected','loginLimited'])tiles.append(tile(labels[k],fmt(t[k]),change(t[k],data.previous[k])));content.append(tiles);
    const grid=layout(),p=panel('Login outcomes','Aggregate login responses; rejected includes unverified accounts');chart(p,['loginRejected','loginLimited','loginSuccess']);grid.append(p);
    const alerts=panel('Security signals','Thresholds for the selected period');const total=t.loginSuccess+t.loginRejected+t.loginLimited;
    const warn=t.loginLimited>0||(total>=20&&t.loginRejected/total>=.3);
    alerts.classList.add('is-alert');if(warn)alerts.classList.add('warn');
    alerts.append(el('p',warn?'is-warn':'is-muted',warn?'Review elevated rejected or rate-limited sign-ins.':'No threshold alert in recorded login outcomes.'),el('p','is-muted','Signals are aggregate indicators. They do not identify attackers or prove an attack.'));
    grid.append(alerts);content.append(grid);
    const health=root.w6PlatformData;if(health){const h=panel('Performance signals','Current API process');h.append(el('p','',health.advice));for(const reason of health.reasons||[])h.append(el('p','is-warn',reason));content.append(h)}
  }
  function revenue(content){
    const services=root.w6ServiceData?.services||[],stripe=services.find(s=>s.name==='Stripe'),p=panel('Subscription revenue','Stripe read-only estimates');
    if(!stripe?.revenue){p.append(el('p','is-muted',stripe?.detail||'Waiting for Stripe service data.'));content.append(p);return}
    const r=stripe.revenue,tiles=el('div','is-tiles');
    for(const [currency,minor] of Object.entries(r.monthlyMinorUnits)){
      let digits=2;try{digits=new Intl.NumberFormat('en-ZA',{style:'currency',currency}).resolvedOptions().maximumFractionDigits}catch{}
      if(['ISK','UGX'].includes(currency))digits=2;
      let amount;try{amount=new Intl.NumberFormat('en-ZA',{style:'currency',currency}).format(minor/Math.pow(10,digits))}catch{amount=currency+' '+minor/Math.pow(10,digits)}
      tiles.append(tile(currency+' monthly estimate',amount,r.partial?'Partial estimate':'Active recurring list prices'));
    }
    for(const [label,value] of Object.entries(stripe.metrics||{}))tiles.append(tile(label,value,'Stripe records'));
    p.append(tiles,el('p','is-muted',r.note+(r.partial?' Some subscriptions or prices were excluded.':'')));content.append(p);
  }
  function live(content){
    const p=panel('Live activity','Most recent events observed by this API process');const feed=el('div','is-feed');
    if(!data.liveFeed.length)feed.append(el('p','is-muted','Waiting for new map or sign-in activity.'));
    for(const item of data.liveFeed){const row=el('div','is-feedrow'),badge=el('span','is-badge',kinds[item.kind]||'·'),body=el('div');body.append(el('strong','',labels[item.kind]||item.kind.replace(/_/g,' ')),el('p','is-muted',(item.place?item.place+' - ':'')+new Date(item.at).toLocaleTimeString('en-ZA',{timeZone:'Africa/Johannesburg'})+' SAST'));row.append(badge,body);feed.append(row)}p.append(feed);content.append(p);
  }
  function signals(){
    const h=$('signals');h.replaceChildren();const ops=root.w6PlatformData,services=root.w6ServiceData?.services||[];
    const warnings=[];
    if(ops?.reasons?.length)warnings.push(...ops.reasons);
    if(data&&(data.totals.loginLimited>0))warnings.push('Rate-limited sign-ins recorded in this period.');
    const unavailable=services.filter(s=>s.state==='unavailable');if(unavailable.length)warnings.push('Provider checks unavailable: '+unavailable.map(s=>s.name).join(', '));
    const unconfigured=services.filter(s=>s.state==='not configured');
    const row=el('div','is-row');row.append(el('strong','',warnings.length?'Attention needed':ops?'No current threshold warnings':'Checking platform signals'),el('span','is-muted',services.length?services.filter(s=>s.state==='available').length+' / '+services.length+' providers available':'Provider checks pending'));h.append(row);
    for(const w of warnings)h.append(el('p','is-warn',w));
    if(unconfigured.length)h.append(el('p','is-muted','Not configured: '+unconfigured.map(s=>s.name).join(', ')));
    h.classList.toggle('warn',warnings.length>0);
  }
  function render(){
    signals();
    const content=$('content');content.replaceChildren();if(!data)return;
    ({audience,map,security,revenue,live}[tab])(content);
  }
  async function load(){
    const id=++seq;controls();$('status').textContent='Loading insights...';const token=localStorage.getItem('w6_auth_token')||localStorage.getItem('w6_owner_token');
    if(!token){$('status').textContent='Master sign-in required.';return}
    try{
      const api=(window.W6_OWNER_API||location.origin).replace(/\/$/,'');
      const res=await fetch(api+'/api/ops/insights?days='+period,{headers:{Authorization:'Bearer '+token}});
      if(!res.ok)throw Error(res.status===403?'Master access required.':'Insights unavailable.');
      const next=await res.json();if(id!==seq)return;data=next;render();$('status').textContent='Updated '+new Date(data.updatedAt).toLocaleTimeString('en-ZA',{timeZone:'Africa/Johannesburg'})+' SAST - tracking since '+new Date(data.trackingSince).toLocaleDateString('en-ZA',{timeZone:'Africa/Johannesburg'});
    }catch(e){if(id===seq){$('status').textContent=e.message;if(!data)$('content').replaceChildren()}}
  }
  $('export').onclick=()=>{
    if(!data)return;
    const keys=['date','registrations','active','actions','pin_open','directions','website','phone','bleaf','loginSuccess','loginRejected','loginLimited'];
    const csv=[keys.join(','),...data.series.map(row=>keys.map(k=>Number.isFinite(row[k])?String(row[k]):'"'+String(row[k]??'').replace(/"/g,'""')+'"').join(','))].join('\r\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=el('a');a.href=url;a.download='water6-analytics-'+data.period+'d.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  root.addEventListener('w6-services',()=>{signals();if(tab==='revenue')render()});
  root.addEventListener('w6-platform',()=>{signals();if(tab==='security'&&data)render()});
  controls();load();setInterval(()=>{if(!document.hidden&&root.getClientRects().length)load()},60000);
})();