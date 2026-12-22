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

  style.textContent+=
    '#insight-studio{font-family:inherit;gap:16px;line-height:1.45}'+
    '#insight-studio .is-head{align-items:flex-end}#insight-studio .is-head h2{font-size:clamp(22px,4vw,32px)}'+
    '#insight-studio .is-tabs{display:grid;gap:10px;padding:12px 0;border-top:1px solid var(--is-line)}'+
    '#insight-studio .is-main-nav{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:7px}'+
    '#insight-studio button.is-nav-button{display:flex;align-items:center;justify-content:center;gap:8px;padding:11px 9px;min-width:0;font-size:13px;line-height:1.3}'+
    '#insight-studio .is-nav-icon{display:inline-grid;place-items:center;flex:0 0 22px;width:22px;height:24px;font-size:17px;line-height:1}'+
    '#insight-studio .is-sub-nav,#insight-studio .is-explore,#insight-studio .is-queue-controls,#insight-studio .is-queue-pager,#insight-studio .is-detail-controls{display:flex;flex-wrap:wrap;gap:7px;align-items:center}'+
    '#insight-studio .is-sub-nav{padding:7px 0}#insight-studio .is-sub-nav button{border-color:transparent;background:transparent}'+
    '#insight-studio .is-sub-nav button[aria-pressed=true]{background:#203e2b;border-color:#39774c}'+
    '#insight-studio button.is-tile{display:flex;flex-direction:column;align-items:flex-start;text-align:left;gap:5px;padding:14px;background:linear-gradient(145deg,#192a20,#101914);border:1px solid var(--is-line);border-radius:13px;color:#e6f1e9;min-width:0;line-height:1.35}'+
    '#insight-studio button.is-tile:hover,#insight-studio .is-rank-button:hover,#insight-studio .is-queue-row:hover{border-color:#39774c;background:#192b20}'+
    '#insight-studio .is-tile-label{font-size:13px;font-weight:650;color:#c9dbce}#insight-studio .is-value{display:block}'+
    '#insight-studio .is-tile-hint{font-size:11px;color:#82dda0;font-weight:600;margin-top:2px}'+
    '#insight-studio .is-panel{display:grid;align-content:start;gap:8px}#insight-studio .is-layout{align-items:start}'+
    '#insight-studio button.is-action-row,#insight-studio button.is-rank-button,#insight-studio button.is-queue-row{width:100%;display:grid;text-align:left;gap:6px;background:#15221a;border:1px solid var(--is-line);padding:10px 12px;min-width:0}'+
    '#insight-studio button.is-action-row{grid-template-columns:1fr auto;align-items:center}'+
    '#insight-studio .is-rank-button .is-track{display:block}#insight-studio .is-list{gap:6px}'+
    '#insight-studio .is-queue-controls input,#insight-studio .is-queue-controls select{font:inherit;color:#e6f1e9;background:#15221a;border:1px solid var(--is-line);border-radius:8px;padding:9px;min-width:0;max-width:100%}'+
    '#insight-studio .is-queue-controls input{flex:1 1 170px}#insight-studio .is-queue-list{display:grid;gap:6px}'+
    '#insight-studio button.is-queue-row{grid-template-columns:minmax(0,1fr) auto;align-items:center}'+
    '#insight-studio .is-queue-row>span:first-child{display:grid;gap:3px;overflow-wrap:anywhere}'+
    '#insight-studio .is-tags{display:flex;flex-wrap:wrap;gap:4px;justify-content:flex-end}#insight-studio .is-tag{background:#203e2b;border-radius:12px;padding:3px 7px;font-size:10px;color:#a4f2bd}'+
    '#insight-studio .is-queue-pager{justify-content:space-between}#insight-studio button:disabled{opacity:.45;cursor:default}'+
    '#insight-studio .is-detail{position:fixed;inset:0;margin:auto;width:min(560px,calc(100% - 24px));max-height:calc(100dvh - 24px);overflow:auto;background:#101914;color:#e6f1e9;border:1px solid #39774c;border-radius:16px;padding:18px;font-family:inherit;box-shadow:0 18px 70px #0008}'+
    '#insight-studio .is-detail::backdrop{background:#060d09bb}#insight-studio .is-detail-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}'+
    '#insight-studio .is-detail-controls{flex-wrap:nowrap}#insight-studio .is-detail-controls input{flex:1;min-width:30px}'+
    '#insight-studio .is-detail .is-chart svg{height:150px}'+
    '@media(max-width:850px){#insight-studio .is-main-nav{grid-template-columns:repeat(3,minmax(0,1fr))}}'+
    '@media(max-width:480px){#insight-studio .is-main-nav{grid-template-columns:repeat(2,minmax(0,1fr))}#insight-studio .is-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}#insight-studio button.is-tile{padding:10px}#insight-studio button.is-queue-row{grid-template-columns:1fr}#insight-studio .is-tags{justify-content:flex-start}}';

  style.textContent+='#insight-studio .is-table-wrap{overflow:auto;max-height:440px}#insight-studio .is-data-table{width:100%;border-collapse:collapse;text-align:left;font-size:13px}#insight-studio .is-data-table th,#insight-studio .is-data-table td{padding:9px;border-bottom:1px solid var(--is-line)}#insight-studio .is-data-table th{position:sticky;top:0;background:#17251b;color:var(--is-muted)}';
  document.head.append(style);
  const host=document.createElement('section');host.id='insight-studio';
  host.innerHTML='<div class="is-head"><div><div class="is-kicker">ANALYTICS STUDIO</div><h2>Site intelligence</h2><p class="is-muted" id="is-status" role="status">Loading insights...</p></div><div class="is-controls" id="is-period" aria-label="Date range"></div></div>'+
  '<div class="is-panel is-alert" id="is-signals" role="status"></div><div class="is-controls is-tabs" id="is-tabs" aria-label="Analytics sections"></div>'+
  '<div id="is-content"></div>'+
  '<div class="is-row"><p class="is-muted">Aggregate reports contain no account identities.</p><button type="button" id="is-export">Download CSV</button></div>';
  root.querySelector('.ph-head').after(host);
  const $=id=>document.getElementById('is-'+id),ns='http://www.w3.org/2000/svg';
  const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=String(text);return e};
  const svg=(tag,attrs)=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e};
  const fmt=n=>Number(n||0).toLocaleString('en-ZA');
  const labels={actions:'Map actions',registrations:'New accounts',active:'Active accounts',pin_open:'Pin opens',directions:'Directions',website:'Website clicks',phone:'Phone taps',bleaf:'B-Leaf clicks',loginRejected:'Rejected logins',loginLimited:'Rate-limited logins',loginSuccess:'Successful logins'};
  const kinds={pin_open:'P',directions:'D',website:'W',phone:'T',login_success:'S',login_rejected:'!',login_limited:'!'};
  let period=30,tab='overview',metric='registrations',data=null,seq=0,heatRegion='South Africa',growth=0,reportData=null,reportError='',reportBusy=false;
  const dayKey=t=>new Date(t+7200000).toISOString().slice(0,10),today=dayKey(Date.now());
  let reportStart=dayKey(Date.now()-6*86400000),reportEnd=today;
  const reportFields=['registrations','actions','pin_open','directions','website','phone','bleaf','loginRejected','loginLimited'];
  const selectedFields=new Set(['registrations','actions','bleaf']);
  function button(parent,label,selected,fn,attr='aria-pressed'){
    const b=el('button','',label);b.type='button';b.setAttribute(attr,String(selected));b.onclick=fn;parent.append(b);
  }
  const groups=[
    {id:'overview',icon:'🏠',name:'Overview',views:[['overview','Summary'],['explorer','Daily data explorer']]},
    {id:'people',icon:'👥',name:'People',views:[['audience','Audience'],['funnel','Conversion'],['devices','Devices']]},
    {id:'map',icon:'🗺️',name:'Map',views:[['map','Activity'],['discovery','Discovery'],['engagement','Engagement'],['geography','Heatmap']]},
    {id:'business',icon:'💼',name:'Business',views:[['business','B-Leaf'],['revenue','Revenue']]},
    {id:'ops',icon:'🛡️',name:'Operations',views:[['operations','Operations'],['reliability','Reliability'],['security','Security'],['live','Live feed']]},
    {id:'support',icon:'🛠️',name:'Manage',views:[['support','Support'],['quality','Data quality'],['reports','Reports']]}
  ];
  function groupFor(id){return groups.find(g=>g.views.some(v=>v[0]===id))||groups[0]}
  function selectView(id,focus=false){
    tab=id;metric=id==='map'?'actions':id==='security'?'loginRejected':id==='business'?'bleaf':'registrations';
    controls();render();
    if(focus)( $('tabs').querySelector('.is-sub-nav [aria-pressed="true"]')||$('tabs').querySelector('[aria-pressed="true"]') )?.focus();
  }
  function navButton(parent,icon,label,selected,fn){
    const b=el('button','is-nav-button');b.type='button';b.setAttribute('aria-pressed',String(selected));
    const i=el('span','is-nav-icon',icon);i.setAttribute('aria-hidden','true');b.append(i,el('span','',label));b.onclick=fn;parent.append(b);
  }
  function controls(){
    $('period').replaceChildren();for(const n of [1,7,30,90])button($('period'),n===1?'Today':n+' days',n===period,()=>{period=n;data=null;controls();render();load()});
    const nav=$('tabs'),group=groupFor(tab);nav.replaceChildren();
    const main=el('div','is-main-nav');main.setAttribute('aria-label','Analytics groups');
    for(const g of groups)navButton(main,g.icon,g.name,g.id===group.id,()=>selectView(g.views[0][0],true));
    const sub=el('div','is-sub-nav');sub.setAttribute('aria-label',group.name+' sections');
    if(group.views.length>1)for(const [id,label] of group.views)button(sub,label,id===tab,()=>selectView(id,true));
    nav.append(main);if(group.views.length>1)nav.append(sub);
  }
  function panel(title,sub){const p=el('section','is-panel');p.append(el('h3','',title),el('p','is-muted',sub));return p}
  function layout(){return el('div','is-layout')}
  function tile(label,value,detail){
    const t=el('button','is-tile');t.type='button';t.setAttribute('aria-label','Inspect '+label);
    t.append(el('span','is-tile-label',label),el('span','is-value',value),el('span','is-muted',detail),el('span','is-tile-hint','View details ↗'));
    t.onclick=()=>showDetail(label,value,detail);return t;
  }
  function change(current,previous){if(!previous)return current?'No prior activity':'No activity in either period';const pct=(current-previous)/previous*100;return (pct>=0?'+':'')+pct.toFixed(1)+'% vs previous period'}
  function chart(p,keys){
    if(!keys.includes(metric))metric=keys[0];
    const controls=el('div','is-controls');for(const k of keys)button(controls,labels[k],k===metric,()=>{metric=k;render()});p.append(controls);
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
    slider.oninput=()=>inspect(Number(slider.value));
    const point=e=>{const r=s.getBoundingClientRect();if(r.width)inspect(Math.round(((e.clientX-r.left)/r.width*w-pad)/(w-2*pad)*(rows.length-1)))};
    s.addEventListener('pointermove',point);s.addEventListener('click',point);
    p.append(slider,read);inspect(rows.length-1);
  }
  function ranking(p,rows,key,label){
    if(!rows.length){p.append(el('p','is-muted','No recorded activity in this period.'));return}
    const list=el('div','is-list'),max=Math.max(1,...rows.map(r=>r[key]));
    for(const r of rows){
      const row=el('button','is-rank-button'),head=el('span','is-row'),track=el('span','is-track'),bar=el('i');
      row.type='button';head.append(el('strong','',r.name),el('span','is-muted',fmt(r[key])+' '+label+' ↗'));bar.style.width=r[key]/max*100+'%';track.append(bar);row.append(head);
      if(r.city)row.append(el('span','is-muted',r.city+' · '+(r.type||'Listing')));row.append(track);
      row.onclick=()=>showDetail(r.name,fmt(r[key]),label+(r.city?' · '+r.city:''),[]);list.append(row)
    }p.append(list);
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
    const ad=panel('B-Leaf advertising','Tracked outbound clicks by placement');const a=el('div','is-value',fmt(t.bleaf));ad.append(a,el('p','is-muted',change(t.bleaf,prev.bleaf)));
    ranking(ad,(data.advanced?.placements||[]).map(x=>({name:x.name,clicks:x.clicks})),'clicks','clicks');content.append(ad);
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
    const b=data.advanced?.billing;
    if(b){const c=panel('Observed churn','App-recorded Stripe webhook transitions in the selected period');
      const cards=el('div','is-tiles');cards.append(tile('Activated',fmt(b.activated),'Observed activations'),tile('Canceled',fmt(b.canceled),'Observed cancellations'),tile('Cancellation ratio',b.churnPercent==null?'--':b.churnPercent+'%',b.baseline==null?'No starting sample':fmt(b.baseline)+' active at first daily sample'));
      c.append(cards,el('p','is-muted','Ratio uses the first sampled active count on the starting day. It can include newly activated subscriptions.'));content.append(c);
    }
    if(!stripe?.revenue){p.append(el('p','is-muted',stripe?.detail||'Waiting for Stripe service data.'));content.append(p);return}
    const r=stripe.revenue,tiles=el('div','is-tiles');
    for(const [currency,minor] of Object.entries(r.monthlyMinorUnits)){
      let digits=2;try{digits=new Intl.NumberFormat('en-ZA',{style:'currency',currency}).resolvedOptions().maximumFractionDigits}catch{}
      if(['ISK','UGX'].includes(currency))digits=2;
      let amount;try{amount=new Intl.NumberFormat('en-ZA',{style:'currency',currency}).format(minor/Math.pow(10,digits))}catch{amount=currency+' '+minor/Math.pow(10,digits)}
      tiles.append(tile(currency+' monthly estimate',amount,r.partial?'Partial estimate':'Active recurring list prices'));
    }
    for(const [label,value] of Object.entries(stripe.metrics||{}))tiles.append(tile(label,value,'Stripe records'));
    p.append(tiles,el('p','is-muted',r.note+(r.partial?' Some subscriptions or prices were excluded.':'')+(r.mode!=='live'?' Stripe mode: '+(r.mode||'unknown')+'.':''),
    ));content.append(p);
    const f=panel('Revenue scenarios','Adjust assumed monthly growth to explore projections');
    const slider=el('input');slider.type='range';slider.min='-30';slider.max='50';slider.step='1';slider.value=String(growth);slider.setAttribute('aria-label','Assumed monthly growth percent');
    const output=el('div');f.append(slider,output);
    function forecast(){
      output.replaceChildren();output.append(el('p','is-read','Assumed monthly change: '+growth+'%'));
      if(r.mode!=='live'){output.append(el('p','is-muted','Live Stripe data is required for revenue scenarios.'));return}
      for(const [currency,minor] of Object.entries(r.monthlyMinorUnits)){
        let digits=2;try{digits=new Intl.NumberFormat('en-ZA',{style:'currency',currency}).resolvedOptions().maximumFractionDigits}catch{}
        if(['ISK','UGX'].includes(currency))digits=2;
        const money=n=>{try{return new Intl.NumberFormat('en-ZA',{style:'currency',currency}).format(n)}catch{return currency+' '+n.toFixed(2)}};
        const row=el('div','is-tiles');for(const months of [1,3,6])row.append(tile(months+' month'+(months===1?'':'s'),money(minor/Math.pow(10,digits)*Math.pow(1+growth/100,months)),currency+(r.partial?' partial scenario':' scenario')));output.append(row);
      }
      output.append(el('p','is-muted','Illustrative compound growth scenarios using current estimated recurring list prices. Excludes discounts, tax and refunds.'));
    }
    slider.oninput=()=>{growth=Number(slider.value);forecast()};forecast();content.append(f);
  }
  function live(content){
    const p=panel('Live activity','Most recent events observed by this API process');const feed=el('div','is-feed');
    if(!data.liveFeed.length)feed.append(el('p','is-muted','Waiting for new map or sign-in activity.'));
    for(const item of data.liveFeed){const row=el('div','is-feedrow'),badge=el('span','is-badge',kinds[item.kind]||'\u00b7'),body=el('div');body.append(el('strong','',labels[item.kind]||item.kind.replace(/_/g,' ')),el('p','is-muted',(item.place?item.place+' - ':'')+new Date(item.at).toLocaleTimeString('en-ZA',{timeZone:'Africa/Johannesburg'})+' SAST'));row.append(badge,body);feed.append(row)}p.append(feed);content.append(p);
  }
  function funnel(content){
    const f=data.advanced?.funnel;if(!f)return;
    const p=panel('Signup to map','Observed steps for accounts created in the selected period after tracking began');
    const list=el('div','is-list'),steps=[['Registered',f.registered],['Verified email',f.verified],['Checkout started',f.checkout],['Paid activation',f.paid],['Map access granted',f.map]];
    let prev=f.registered;
    for(const [label,n] of steps){
      const row=el('div','is-listrow'),head=el('div','is-row'),track=el('div','is-track'),bar=el('i');
      head.append(el('strong','',label),el('span','is-muted',fmt(n)+(prev? ' - '+(n/prev*100).toFixed(1)+'% of prior step':'')));
      bar.style.width=(f.registered?n/f.registered*100:0)+'%';track.append(bar);row.append(head,track);list.append(row);prev=n;
    }
    p.append(list,el('p','is-muted','Steps are counted in order. Checkout and map access are recorded when observed.'));content.append(p);
  }
  function geography(content){
    const p=panel('Map activity heatmap','Half-degree grid of listing locations with at least 3 actions. No visitor location is collected.');
    const controls=el('div','is-controls');for(const r of ['South Africa','United Kingdom'])button(controls,r,r===heatRegion,()=>{heatRegion=r;render()});p.append(controls);
    const cells=(data.advanced?.heatmap||[]).filter(c=>c.region===heatRegion);
    const bounds=heatRegion==='South Africa'?{lat0:-36,lat1:-21,lng0:16,lng1:33}:{lat0:49,lat1:60,lng0:-9,lng1:2.5};
    const w=600,h=260,pad=22,scaleX=v=>pad+(v-bounds.lng0)/(bounds.lng1-bounds.lng0)*(w-2*pad),scaleY=v=>h-pad-(v-bounds.lat0)/(bounds.lat1-bounds.lat0)*(h-2*pad);
    const chart=svg('svg',{viewBox:'0 0 '+w+' '+h,role:'img','aria-label':heatRegion+' listing activity grid'}),wrap=el('div','is-chart');wrap.append(chart);p.append(wrap);
    for(let i=0;i<=5;i++){
      const x=pad+i*(w-2*pad)/5,y=pad+i*(h-2*pad)/5;
      chart.append(svg('line',{x1:x,x2:x,y1:pad,y2:h-pad,stroke:'#293b30'}),svg('line',{x1:pad,x2:w-pad,y1:y,y2:y,stroke:'#293b30'}));
    }
    const max=Math.max(1,...cells.map(c=>c.actions)),read=el('p','is-read',cells.length?'Select a cell to inspect activity.':'No cells meet the minimum activity threshold.');
    for(const c of cells){
      const rect=svg('rect',{x:scaleX(c.lng),y:scaleY(c.lat+.5),width:Math.max(1,scaleX(c.lng+.5)-scaleX(c.lng)-1),height:Math.max(1,scaleY(c.lat)-scaleY(c.lat+.5)-1),rx:2,fill:'#45d884','fill-opacity':.2+.8*c.actions/max,tabindex:0,role:'button'});
      const label='Grid '+c.lat+', '+c.lng+' - '+fmt(c.actions)+' actions';rect.setAttribute('aria-label',label);
      const show=()=>read.textContent=label;rect.addEventListener('click',show);rect.addEventListener('focus',show);rect.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')show()});chart.append(rect);
    }
    p.append(read,el('p','is-muted','Longitude increases left to right. Latitude increases bottom to top. Brighter cells show more actions.'));content.append(p);
  }
  function devices(content){
    const p=panel('Device mix','Signed-in accounts observed by device family in the selected period');
    ranking(p,(data.advanced?.devices||[]).map(x=>({name:x.name,accounts:x.accounts})),'accounts','accounts');
    p.append(el('p','is-muted','An account using multiple device families can appear in each. Only the broad family is stored.'));content.append(p);
  }
  function operations(content){
    const open=el('button','','🖥️ View platform health & services');open.type='button';open.onclick=()=>{
      const details=root.querySelector('.ph-details');if(details){details.open=true;details.scrollIntoView({behavior:'smooth',block:'start'});details.querySelector('summary')?.focus()}
    };content.append(open);
    const ops=root.w6PlatformData,adv=data.advanced,grid=layout(),p=panel('Slow API endpoints','Last 60 minutes - process-local approximate p95');
    if(!ops?.endpointStats?.length)p.append(el('p','is-muted','Collecting endpoint samples.'));
    else{
      const list=el('div','is-list');
      for(const r of ops.endpointStats){const row=el('div','is-listrow'),head=el('div','is-row');head.append(el('strong','',r.route),el('span','is-read',fmt(r.p95Ms)+' ms p95'));row.append(head,el('p','is-muted',fmt(r.requests)+' requests - '+fmt(r.errors)+' errors - '+fmt(r.averageMs)+' ms average'));list.append(row)}p.append(list);
    }
    grid.append(p);const alerts=panel('Open alerts','Automatically evaluated while the API is running');
    if(!adv?.alerts.open.length)alerts.append(el('p','is-muted','No open threshold alerts recorded.'));
    for(const a of adv?.alerts.open||[]){const row=el('div','is-listrow');row.append(el('strong','is-warn',a.key),el('p','is-muted',a.detail));alerts.append(row)}
    grid.append(alerts);content.append(grid);
    const timeline=panel('Incident timeline','Threshold changes retained for 30 days');
    for(const h of adv?.alerts.history||[]){const row=el('div','is-listrow');row.append(el('strong','',h.key+' - '+h.state),el('p','is-muted',new Date(h.at).toLocaleString('en-ZA',{timeZone:'Africa/Johannesburg'})+' SAST - '+h.detail));timeline.append(row)}
    if(!adv?.alerts.history.length)timeline.append(el('p','is-muted','No recorded incidents yet.'));content.append(timeline);
  }
  function reports(content){
    const p=panel('Custom report builder','Choose up to 90 days within the last 180 days. Compare against the preceding equal-length period.');
    const form=el('form','is-list'),start=el('input'),end=el('input');
    for(const [label,input,val] of [['Start date',start,reportStart],['End date',end,reportEnd]]){
      const l=el('label','is-muted',label);input.type='date';input.required=true;input.max=today;input.value=val;input.oninput=()=>{if(input===start)reportStart=input.value;else reportEnd=input.value};l.append(input);form.append(l);
    }
    const fields=el('div','is-controls');
    for(const k of reportFields){const label=el('label','is-muted'),box=el('input');box.type='checkbox';box.checked=selectedFields.has(k);box.onchange=()=>box.checked?selectedFields.add(k):selectedFields.delete(k);label.append(box,document.createTextNode(' '+(labels[k]||k)));fields.append(label)}
    const submit=el('button','','Run report');submit.type='submit';form.append(fields,submit);
    form.onsubmit=async e=>{
      e.preventDefault();if(reportBusy)return;reportBusy=true;submit.disabled=true;reportError='';
      try{
        if(!selectedFields.size)throw Error('Select at least one metric.');
        const token=localStorage.getItem('w6_auth_token')||localStorage.getItem('w6_owner_token'),api=(window.W6_OWNER_API||location.origin).replace(/\/$/,'');
        const q=new URLSearchParams({start:reportStart,end:reportEnd}),r=await fetch(api+'/api/ops/insights?'+q,{headers:{Authorization:'Bearer '+token}});
        const body=await r.json();if(!r.ok)throw Error(body.error||'Report unavailable.');reportData=body;
      }catch(error){reportError=error.message;reportData=null}finally{reportBusy=false;render()}
    };
    p.append(form);content.append(p);
    if(reportError)content.append(el('p','is-warn',reportError));
    if(reportData){const result=panel('Comparison',reportData.series[0].date+' to '+reportData.series.at(-1).date+' vs preceding equal-length period'),tiles=el('div','is-tiles');
      for(const k of selectedFields)tiles.append(tile(labels[k]||k,fmt(reportData.totals[k]),reportData.comparisonComplete?change(reportData.totals[k],reportData.previous[k]):'Prior history incomplete'));
      result.append(tiles);const b=el('button','','Download report CSV');b.type='button';b.onclick=()=>download(reportData,[...selectedFields]);result.append(b);content.append(result);
    }
  }
  function download(source,fields){
    if(!source)return;
    const keys=['period','date',...fields];
    const encode=(period,row)=>keys.map(k=>{const v=k==='period'?period:row[k];return Number.isFinite(v)?String(v):'"'+String(v??'').replace(/"/g,'""')+'"'}).join(',');
    const rows=[keys.join(','),...source.series.map(r=>encode('selected',r)),...(source.priorSeries||[]).map(r=>encode('previous',r))];
    const url=URL.createObjectURL(new Blob([rows.join('\r\n')],{type:'text/csv;charset=utf-8'})),a=el('a');a.href=url;a.download='water6-report-'+source.series[0].date+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function signals(){
    const h=$('signals');h.replaceChildren();const ops=root.w6PlatformData,services=root.w6ServiceData?.services||[];
    const warnings=[];
    if(ops?.reasons?.length)warnings.push(...ops.reasons);
    for(const a of data?.advanced?.alerts.open||[])warnings.push(a.key+': '+a.detail);
    if(data&&(data.totals.loginLimited>0))warnings.push('Rate-limited sign-ins recorded in this period.');
    const unavailable=services.filter(s=>s.state==='unavailable');if(unavailable.length)warnings.push('Provider checks unavailable: '+unavailable.map(s=>s.name).join(', '));
    const unconfigured=services.filter(s=>s.state==='not configured');
    const row=el('div','is-row');row.append(el('strong','',warnings.length?'Attention needed':ops?'No current threshold warnings':'Checking platform signals'),el('span','is-muted',services.length?services.filter(s=>s.state==='available').length+' / '+services.length+' providers available':'Provider checks pending'));h.append(row);
    for(const w of warnings)h.append(el('p','is-warn',w));
    if(unconfigured.length)h.append(el('p','is-muted','Not configured: '+unconfigured.map(s=>s.name).join(', ')));
    h.classList.toggle('warn',warnings.length>0);
  }
  function discovery(content){
    const e=data.experience;if(!e){content.append(el('p','is-muted','Discovery metrics are not available yet.'));return}
    const t=e.totals,total=t.zero+t.few+t.many,tiles=el('div','is-tiles');
    tiles.append(tile('Searches',fmt(total),'Completed searches'),tile('No results',fmt(t.zero),total?(100*t.zero/total).toFixed(1)+'% of searches':'No searches recorded'),tile('1–5 results',fmt(t.few),'Limited matches'));
    content.append(tiles);
    const grid=layout(),p=panel('Search results over time','Daily completed searches · selected period');
    const rows=e.series,values=rows.map(r=>r.search.zero+r.search.few+r.search.many),max=Math.max(1,...values),w=600,h=150;
    const chart=svg('svg',{viewBox:'0 0 '+w+' '+h,role:'img','aria-label':'Daily search volume by result count'});
    rows.forEach((r,i)=>{let x=i*w/rows.length,bw=Math.max(1,w/rows.length-2),y=h;
      for(const [k,color] of [['many','#45d884'],['few','#58b5ed'],['zero','#f3ad70']]){
        const height=r.search[k]/max*(h-8);y-=height;
        const bar=svg('rect',{x,y,width:bw,height,fill:color,rx:1});const title=svg('title',{});title.textContent=r.date+' · '+k+': '+r.search[k];bar.append(title);chart.append(bar);
      }
    });const wrap=el('div','is-chart');wrap.append(chart);p.append(wrap,el('p','is-muted','Green: 6+ · Blue: 1–5 · Amber: no results. Search text is never sent.'));
    const q=panel('Search gaps by category','Categories with the most zero-result searches');
    ranking(q,Object.entries(e.byCategory).map(([name,c])=>({name,count:c.zero})).filter(x=>x.count).sort((a,b)=>b.count-a.count),'count','no results');
    grid.append(p,q);content.append(grid);
  }
  function engagement(content){
    const e=data.experience;if(!e)return;const t=e.totals,tiles=el('div','is-tiles');
    tiles.append(tile('Favourites saved',fmt(t.savedAdded),'Added in period'),tile('Visits marked',fmt(t.visitedAdded),'Added in period'),tile('Current favourites',fmt(t.currentSaved),'Across account profiles'),tile('Current visits',fmt(t.currentVisited),'Across account profiles'));content.append(tiles);
    const p=panel('Collection changes','Observed changes after tracking started');
    ranking(p,[{name:'Favourite adds',n:t.savedAdded},{name:'Favourite removals',n:t.savedRemoved},{name:'Visit adds',n:t.visitedAdded},{name:'Visit removals',n:t.visitedRemoved}].sort((a,b)=>b.n-a.n),'n','changes');
    p.append(el('p','is-muted','Current totals reflect stored profiles. Changes are counted without storing account identities in these aggregates.'));content.append(p);
  }
  function reliability(content){
    const o=root.w6PlatformData;if(!o){content.append(el('p','is-muted','Waiting for platform measurements.'));return}
    const n=Number(o.requests60m)||0,errors=Number(o.errors60m)||0,tiles=el('div','is-tiles');
    tiles.append(tile('API success · 60m',n?((n-errors)/n*100).toFixed(2)+'%':'—',fmt(n)+' requests'),tile('Error budget used',n?(errors/(n*.001)*100).toFixed(1)+'%':'—','Against a 99.9% success target'),tile('P95 latency',o.p95Ms==null?'—':fmt(o.p95Ms)+' ms','Approximate, last 60 minutes'),tile('Server errors',fmt(errors),'HTTP 5xx · last 60 minutes'));content.append(tiles);
    const p=panel('Reliability targets','Current API process only · resets on restart');
    p.append(el('p','is-muted',n<30?'Low traffic: wait for at least 30 requests before interpreting rates.':errors/(n*.001)>1?'Error budget exceeded. Review slow endpoints and incidents in Operations.':'Within the 99.9% success target for the observed window.'));
    p.append(el('p','is-muted','This excludes Cloudflare availability and client-side failures.'));content.append(p);
  }
  function support(content){
    const e=data.experience;if(!e)return;const t=e.support,tiles=el('div','is-tiles');
    tiles.append(tile('Open reports',fmt(t.open),'Current inbox'),tile('Reports received',fmt(t.opened),'Selected period'),tile('Resolved',fmt(t.resolved),'Selected period'));content.append(tiles);
    const p=panel('Issue categories','Reports received in the selected period');ranking(p,Object.entries(t.categories).map(([name,n])=>({name,n})).sort((a,b)=>b.n-a.n),'n','reports');
    const b=el('button','','Open report inbox');b.type='button';b.onclick=()=>document.querySelector('[data-master-tab="reports"]')?.click();p.append(b);content.append(p);
  }
  let qualityQuery='',qualityIssue='All',qualityPage=0,qualitySort='name';
  function quality(content){
    const q=data.experience?.quality;if(!q)return;const tiles=el('div','is-tiles');
    tiles.append(tile('Map listings',fmt(q.total),'Current full map'),tile('Missing address',fmt(q.missingAddress),'Needs review'),tile('Missing coordinates',fmt(q.missingCoordinates),'Needs review'),tile('No contact',fmt(q.missingContact),'No phone or website'),tile('Possible duplicates',fmt(q.duplicateNames),'Same name and city'));content.append(tiles);
    const p=panel('Listing review queue','Search, filter and inspect potential data issues');
    const controls=el('div','is-queue-controls'),search=el('input'),filter=el('select'),sort=el('select');
    search.type='search';search.placeholder='Search name, city or ID';search.value=qualityQuery;search.setAttribute('aria-label','Search review queue');
    filter.setAttribute('aria-label','Filter issue');for(const v of ['All','Address','Coordinates','Contact','Possible duplicate']){const o=el('option','',v);o.value=v;filter.append(o)}filter.value=qualityIssue;
    sort.setAttribute('aria-label','Sort review queue');for(const [v,label] of [['name','Name A–Z'],['city','City A–Z'],['issues','Most issues']]){const o=el('option','',label);o.value=v;sort.append(o)}sort.value=qualitySort;
    controls.append(search,filter,sort);p.append(controls);
    const list=el('div','is-queue-list'),pager=el('div','is-queue-pager');p.append(list,pager);content.append(p);
    function update(){
      const query=qualityQuery.trim().toLowerCase(),rows=(q.review||[]).filter(r=>
        (!query||[r.name,r.city,r.id].join(' ').toLowerCase().includes(query))&&(qualityIssue==='All'||r.issues.includes(qualityIssue)));
      rows.sort((a,b)=>qualitySort==='issues'?b.issues.length-a.issues.length||String(a.name).localeCompare(String(b.name)):
        String(a[qualitySort]||'').localeCompare(String(b[qualitySort]||'')));
      const pages=Math.max(1,Math.ceil(rows.length/12));qualityPage=Math.max(0,Math.min(qualityPage,pages-1));list.replaceChildren();pager.replaceChildren();
      if(!rows.length)list.append(el('p','is-muted','No matching listings.'));
      for(const r of rows.slice(qualityPage*12,qualityPage*12+12)){
        const b=el('button','is-queue-row');b.type='button';const left=el('span'),tags=el('span','is-tags');
        left.append(el('strong','',r.name||'Unnamed listing'),el('span','is-muted',(r.city||'Unknown city')+' · ID '+r.id));
        for(const issue of r.issues)tags.append(el('span','is-tag',issue));b.append(left,tags);
        b.onclick=()=>showDetail(r.name||'Listing','ID '+r.id,(r.city||'Unknown city')+' · '+r.issues.join(', '),[]);list.append(b);
      }
      const prev=el('button','','← Previous'),next=el('button','','Next →');prev.type=next.type='button';prev.disabled=qualityPage===0;next.disabled=qualityPage>=pages-1;
      prev.onclick=()=>{qualityPage--;update()};next.onclick=()=>{qualityPage++;update()};
      pager.append(prev,el('span','is-muted','Page '+(qualityPage+1)+' of '+pages+' · '+fmt(rows.length)+' listings'),next);
    }
    search.oninput=()=>{qualityQuery=search.value;qualityPage=0;update()};
    filter.onchange=()=>{qualityIssue=filter.value;qualityPage=0;update()};
    sort.onchange=()=>{qualitySort=sort.value;qualityPage=0;update()};update();
  }
  function dailyFor(label){
    const direct={'New accounts':'registrations','Active accounts':'active','Map actions':'actions',
      'Pin opens':'pin_open','Directions':'directions','Website clicks':'website','Phone taps':'phone','B-Leaf clicks':'bleaf',
      'Rejected logins':'loginRejected','Rate-limited logins':'loginLimited','Successful logins':'loginSuccess'};
    const rows=tab==='reports'&&reportData?reportData.series:data?.series||[];
    if(direct[label])return rows.map(r=>({date:r.date,value:Number(r[direct[label]])||0}));
    const ex=data?.experience?.series||[];
    if(label==='Searches')return ex.map(r=>({date:r.date,value:r.search.zero+r.search.few+r.search.many}));
    if(label==='No results')return ex.map(r=>({date:r.date,value:r.search.zero}));
    if(label==='1–5 results')return ex.map(r=>({date:r.date,value:r.search.few}));
    if(label==='Favourites saved')return ex.map(r=>({date:r.date,value:r.savedAdded}));
    if(label==='Visits marked')return ex.map(r=>({date:r.date,value:r.visitedAdded}));
    if(label==='Reports received'||label==='Resolved')return (data?.experience?.reportSeries||[]).map(r=>({date:r.date,value:label==='Resolved'?r.resolved:r.opened}));
    return [];
  }
  function showDetail(label,value,detail,customRows){
    const previous=document.activeElement,rows=customRows||dailyFor(label);
    const d=el('dialog','is-detail');d.setAttribute('aria-label',label+' details');
    const top=el('div','is-detail-head'),heading=el('div'),close=el('button','','Close ✕');close.type='button';
    heading.append(el('div','is-kicker','DATA DETAIL'),el('h3','',label));top.append(heading,close);
    d.append(top,el('div','is-value',value),el('p','is-muted',detail));
    if(rows.length){
      const chart=el('div','is-chart'),w=600,h=150,p=12,max=Math.max(1,...rows.map(r=>r.value));
      const graph=svg('svg',{viewBox:'0 0 '+w+' '+h,role:'img','aria-label':label+' daily values'});
      const x=i=>p+i*(w-2*p)/Math.max(1,rows.length-1),y=v=>h-p-v/max*(h-2*p);
      for(let i=0;i<=4;i++){const yy=p+i*(h-2*p)/4;graph.append(svg('line',{x1:p,x2:w-p,y1:yy,y2:yy,stroke:'#293b30'}))}
      if(rows.length>1)graph.append(svg('path',{d:rows.map((r,i)=>(i?'L':'M')+x(i)+','+y(r.value)).join(' '),fill:'none',stroke:'#45d884','stroke-width':3,'stroke-linejoin':'round'}));
      const dot=svg('circle',{r:5,fill:'#a5f4bd'});graph.append(dot);chart.append(graph);d.append(chart);
      const controls=el('div','is-detail-controls'),prev=el('button','','←'),next=el('button','','→'),range=el('input'),read=el('p','is-read');
      prev.type=next.type='button';prev.setAttribute('aria-label','Previous day');next.setAttribute('aria-label','Next day');
      range.type='range';range.min='0';range.max=String(rows.length-1);range.setAttribute('aria-label','Inspect day');
      function inspect(i){i=Math.max(0,Math.min(rows.length-1,i));range.value=String(i);dot.setAttribute('cx',x(i));dot.setAttribute('cy',y(rows[i].value));
        read.textContent=rows[i].date+' · '+fmt(rows[i].value);prev.disabled=i===0;next.disabled=i===rows.length-1;}
      prev.onclick=()=>inspect(Number(range.value)-1);next.onclick=()=>inspect(Number(range.value)+1);range.oninput=()=>inspect(Number(range.value));
      graph.addEventListener('click',ev=>{const r=graph.getBoundingClientRect();if(r.width)inspect(Math.round(((ev.clientX-r.left)/r.width*w-p)/(w-2*p)*(rows.length-1)))});
      controls.append(prev,range,next);d.append(controls,read);inspect(rows.length-1);
      const exportBtn=el('button','','Download daily CSV');exportBtn.type='button';exportBtn.onclick=()=>{
        const csv=['date,value',...rows.map(r=>r.date+','+r.value)].join(String.fromCharCode(10));
        const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});
        const url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download='water6-daily-data.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
      };d.append(exportBtn);
    }else d.append(el('p','is-muted','A daily breakdown is unavailable for this metric.'));
    close.onclick=()=>d.close();d.addEventListener('close',()=>{d.remove();previous?.focus()},{once:true});
    host.append(d);d.showModal();close.focus();
  }
  function overview(content){
    const t=data.totals,prev=data.previous,tiles=el('div','is-tiles');
    tiles.append(tile('New accounts',fmt(t.registrations),change(t.registrations,prev.registrations)),
      tile('Active accounts',fmt(data.activeAccounts),'Unique signed-in accounts in period'),
      tile('Map actions',fmt(t.actions),change(t.actions,prev.actions)),
      tile('B-Leaf clicks',fmt(t.bleaf),change(t.bleaf,prev.bleaf)));
    content.append(tiles);
    const grid=layout(),trend=panel('Activity trend','Select a metric or inspect a day with the slider');chart(trend,['actions','registrations','active','bleaf']);grid.append(trend);
    const attention=panel('Workspace signals','Current items to review');
    const ex=data.experience,ops=root.w6PlatformData;
    for(const [label,value,id] of [['🛠️ Open reports',ex?.support?.open||0,'support'],['📋 Listing review',ex?.quality?.review?.length||0,'quality'],['🛡️ API errors · 60m',ops?.errors60m||0,'reliability']]){
      const b=el('button','is-action-row');b.type='button';b.append(el('span','',label),el('strong','',fmt(value)));b.onclick=()=>selectView(id,true);attention.append(b);
    }
    grid.append(attention);content.append(grid);
    const peak=data.series.reduce((a,b)=>!a||b.actions>a.actions?b:a,null),gaps=ex?.totals,searches=gaps?gaps.zero+gaps.few+gaps.many:0;
    const highlights=panel('Period highlights','Calculated from recorded activity');
    if(peak&&peak.actions)highlights.append(el('p','is-muted','📈 Busiest map day · '+peak.date+' · '+fmt(peak.actions)+' actions'));
    if(searches)highlights.append(el('p','is-muted','🔎 No-result searches · '+(100*gaps.zero/searches).toFixed(1)+'% of '+fmt(searches)));
    if(!peak?.actions&&!searches)highlights.append(el('p','is-muted','More highlights appear as activity is recorded.'));content.append(highlights);
    const explore=panel('Explore the workspace','Open a dedicated section for more detail'),links=el('div','is-explore');
    for(const g of groups.slice(1))navButton(links,g.icon,g.name,false,()=>selectView(g.views[0][0],true));
    explore.append(links);content.append(explore);
  }
  function explorer(content){
    const p=panel('Daily data explorer','Inspect recorded values, filter dates and export the current view');
    const controls=el('div','is-queue-controls'),metricSelect=el('select'),dateInput=el('input'),order=el('select');
    const metrics=[['registrations','New accounts'],['active','Active accounts'],['actions','Map actions'],['pin_open','Pin opens'],['directions','Directions'],['website','Website clicks'],['phone','Phone taps'],['bleaf','B-Leaf clicks'],['searches','Searches'],['zero','Searches without results'],['savedAdded','Favourites saved'],['visitedAdded','Visits marked'],['opened','Reports received'],['resolved','Reports resolved']];
    metricSelect.setAttribute('aria-label','Metric');for(const [v,label] of metrics){const o=el('option','',label);o.value=v;metricSelect.append(o)}
    dateInput.type='search';dateInput.placeholder='Filter date (YYYY-MM-DD)';dateInput.setAttribute('aria-label','Filter dates');
    order.setAttribute('aria-label','Sort dates');for(const [v,label] of [['new','Newest first'],['old','Oldest first'],['high','Highest value']]){const o=el('option','',label);o.value=v;order.append(o)}
    controls.append(metricSelect,dateInput,order);p.append(controls);
    const wrap=el('div','is-table-wrap'),table=el('table','is-data-table'),head=el('thead'),header=el('tr'),body=el('tbody');
    for(const label of ['Date','Value','Details'])header.append(el('th','',label));head.append(header);table.append(head,body);wrap.append(table);p.append(wrap);
    const exportBtn=el('button','','Download filtered CSV');exportBtn.type='button';p.append(exportBtn);let current=[];
    function update(){
      const key=metricSelect.value,label=metrics.find(m=>m[0]===key)?.[1]||key,ex=data.experience?.series||[],reports=data.experience?.reportSeries||[];
      const source=['searches','zero','savedAdded','visitedAdded'].includes(key)?ex:['opened','resolved'].includes(key)?reports:data.series;
      current=source.map(r=>({date:r.date,value:key==='searches'?r.search.zero+r.search.few+r.search.many:key==='zero'?r.search.zero:Number(r[key])||0}))
        .filter(r=>r.date.includes(dateInput.value.trim())).sort((a,b)=>order.value==='high'?b.value-a.value||b.date.localeCompare(a.date):order.value==='old'?a.date.localeCompare(b.date):b.date.localeCompare(a.date));
      body.replaceChildren();
      for(const row of current){const tr=el('tr'),action=el('button','','Inspect ↗');action.type='button';action.onclick=()=>showDetail(label,fmt(row.value),row.date,[row]);
        const cell=el('td');cell.append(action);tr.append(el('td','',row.date),el('td','',fmt(row.value)),cell);body.append(tr)}
      if(!current.length){const tr=el('tr'),td=el('td','is-muted','No matching dates.');td.colSpan=3;tr.append(td);body.append(tr)}
      exportBtn.disabled=!current.length;
    }
    metricSelect.onchange=dateInput.oninput=order.onchange=update;
    exportBtn.onclick=()=>{const csv=['date,value',...current.map(r=>r.date+','+r.value)].join(String.fromCharCode(10));
      const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=el('a');a.href=url;a.download='water6-explorer.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
    update();content.append(p);
  }
  function business(content){
    const t=data.totals,tiles=el('div','is-tiles');tiles.append(tile('B-Leaf clicks',fmt(t.bleaf),change(t.bleaf,data.previous.bleaf)));content.append(tiles);
    const grid=layout(),p=panel('B-Leaf referral trend','Outbound clicks in the selected period');chart(p,['bleaf']);grid.append(p);
    const q=panel('Placement performance','Tracked clicks by placement');ranking(q,(data.advanced?.placements||[]).map(x=>({name:x.name,clicks:x.clicks})),'clicks','clicks');grid.append(q);content.append(grid);
    const b=el('button','','View revenue');b.type='button';b.onclick=()=>selectView('revenue',true);content.append(b);
  }
  function render(){
    signals();
    const content=$('content');content.replaceChildren();if(!data)return;
    ({overview,explorer,business,audience,funnel,map,geography,devices,security,revenue,operations,reports,live,discovery,engagement,reliability,support,quality}[tab])(content);
  }
  async function load(){
    const id=++seq;$('status').textContent='Loading insights...';const token=localStorage.getItem('w6_auth_token')||localStorage.getItem('w6_owner_token');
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
  root.addEventListener('w6-platform',()=>{signals();if(['security','operations','reliability'].includes(tab)&&data)render()});
  controls();load();setInterval(()=>{if(!document.hidden&&root.getClientRects().length&&tab!=='reports')load()},60000);
})();