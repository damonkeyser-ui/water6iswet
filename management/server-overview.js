(function(){
  const root=document.getElementById('server-overview');
  if(!root || root.dataset.ready)return;
  root.dataset.ready='true';
  const style=document.createElement('style');
  style.textContent=
  '#server-overview{--p-bg:#0d1612;--p-line:#243028;--p-muted:#8fa894;--p-green:#338653;--p-blue:#58b5ed;color:#e8f0e9;min-width:0;font-family:inherit;display:grid;gap:14px;margin:12px 0 24px}'+
  '#server-overview *{box-sizing:border-box}#server-overview h2,#server-overview h3,#server-overview p{margin:0;color:inherit}'+
  '#server-overview .ph-muted{color:var(--p-muted);font-size:12px;line-height:1.5}'+
  '#server-overview .ph-head,#server-overview .ph-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}'+
  '#server-overview .ph-head{padding:4px 0}#server-overview .ph-head h2{font-size:clamp(23px,4vw,32px);letter-spacing:-.045em}'+
  '#server-overview .ph-kicker{font-size:10px;letter-spacing:.14em;font-weight:750;color:var(--p-green);margin-bottom:5px}'+
  '#server-overview button{font-family:inherit;font-size:12px;font-weight:600;cursor:pointer;color:#e8f0e9;background:#121a14;border:1px solid var(--p-line);border-radius:9px;padding:8px 11px}'+
  '#server-overview button:hover,#server-overview button[aria-pressed=true]{background:#14291c;color:#338653;border-color:#365640}'+
  '#server-overview button:focus-visible{outline:2px solid #7ee6a4;outline-offset:2px}'+
  '#server-overview .ph-pill{display:inline-flex;align-items:center;gap:7px;font-size:11px;color:#338653;background:#163320;border:1px solid #294a32;border-radius:30px;padding:5px 9px}'+
  '#server-overview .ph-dot{width:8px;height:8px;background:#338653;border-radius:50%;box-shadow:0 0 8px #33865366}'+
  '#server-overview .ph-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(155px,100%),1fr));gap:10px}'+
  '#server-overview .ph-card{border:1px solid var(--p-line);background:var(--p-bg);border-radius:15px;padding:15px;min-width:0}'+
  '#server-overview .ph-kpi{position:relative;overflow:hidden;background:linear-gradient(145deg,#121a14,#0d1612 75%)}'+
  '#server-overview .ph-icon{width:32px;height:32px;display:grid;place-items:center;border-radius:10px;background:#14291c;color:#338653}'+
  '#server-overview .ph-icon svg{width:19px;height:19px;stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}'+
  '#server-overview .ph-number{font-size:clamp(24px,4vw,34px);font-weight:750;letter-spacing:-.045em;line-height:1.2;margin:10px 0 3px;overflow-wrap:anywhere}'+
  '#server-overview .ph-layout{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(235px,1fr);gap:12px}'+
  '#server-overview .ph-card h3{font-size:17px;letter-spacing:-.025em;margin-bottom:3px}'+
  '#server-overview .ph-controls{display:flex;gap:4px;flex-wrap:wrap}#server-overview .ph-controls button{padding:6px 9px}'+
  '#server-overview .ph-chart{position:relative;margin-top:14px;min-width:0}#server-overview .ph-chart svg{width:100%;height:190px;display:block;overflow:visible}'+
  '#server-overview .ph-axis{display:flex;justify-content:space-between;color:var(--p-muted);font-size:10px;margin-top:4px}'+
  '#server-overview .ph-readout{font-size:12px;color:#338653;min-height:19px;margin-top:6px}'+
  '#server-overview .ph-gauge{display:flex;align-items:center;gap:13px;margin-top:13px}'+
  '#server-overview .ph-ring{width:76px;height:76px;border-radius:50%;display:grid;place-items:center;flex:none}'+
  '#server-overview .ph-ring b{width:60px;height:60px;display:grid;place-items:center;border-radius:50%;background:var(--p-bg);font-size:15px;letter-spacing:-.04em}'+
  '#server-overview .ph-services{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(190px,100%),1fr));gap:9px;margin-top:12px}'+
  '#server-overview .ph-service{background:#121a14;border:1px solid var(--p-line);border-radius:11px;padding:12px;min-width:0}'+
  '#server-overview .ph-state{font-size:10px;border-radius:20px;padding:3px 7px;background:#26332a;color:#b8c7bc}'+
  '#server-overview .ph-state.good{background:#173c24;color:#94e9ab}#server-overview .ph-state.bad{background:#442b21;color:#ffbc90}'+
  '#server-overview .ph-metric{display:flex;justify-content:space-between;gap:8px;font-size:12px;border-top:1px solid var(--p-line);padding-top:6px;margin-top:6px;overflow-wrap:anywhere}'+
  '#server-overview .ph-advice{border-left:3px solid var(--p-green)}#server-overview .ph-advice p{margin-top:5px}'+
  '#server-overview .ph-spark{height:23px;width:100%;display:block;margin-top:7px}'+
  '@media(max-width:760px){#server-overview .ph-layout{grid-template-columns:1fr}#server-overview .ph-chart svg{height:155px}#server-overview .ph-card{padding:12px}}';
  document.head.append(style);
  root.innerHTML='<header class="ph-head"><div><div class="ph-kicker">WATER6ISWET \u00b7 MANAGEMENT</div><h2>Analytics workspace</h2><p class="ph-muted" id="ph-updated" role="status">Loading live metrics\u2026</p></div><div class="ph-row"><span class="ph-pill"><i class="ph-dot"></i> Master analytics</span><button type="button" id="ph-refresh">\u21bb Refresh</button></div></header>'+
  '<div class="ph-kpis" id="ph-kpis"></div>'+
  '<div class="ph-layout"><section class="ph-card"><div class="ph-row"><div><h3>API activity</h3><p class="ph-muted">Hourly measurements from this API process</p></div></div>'+
  '<div class="ph-row" style="margin-top:12px"><div class="ph-controls" id="ph-metrics" aria-label="Chart metric"></div><div class="ph-controls" id="ph-period" aria-label="Chart period"></div></div>'+
  '<div class="ph-chart" id="ph-chart"></div><div class="ph-axis" id="ph-axis"></div><div class="ph-readout" id="ph-readout"></div></section>'+
  '<section class="ph-card"><h3>Compute resources</h3><p class="ph-muted" id="ph-plan">Waiting for resource data</p><div id="ph-gauges"></div></section></div>'+
  '<section class="ph-card ph-advice"><h3>Capacity guidance</h3><div id="ph-advice" class="ph-muted">Waiting for measurements\u2026</div></section>'+
  '<section class="ph-card"><div class="ph-row"><div><h3>Connected services</h3><p class="ph-muted" id="ph-services-status">Loading provider summaries\u2026</p></div></div><div class="ph-services" id="ph-services"></div></section>'+
  '<p class="ph-muted">Process metrics reset on restart and cover this instance. Provider reporting windows vary. Resource percentages compare process usage with the configured plan.</p>';
  // Keep the operational detail available without pushing the analytics below it.
  const platformDetails=document.createElement('details');platformDetails.className='ph-details';
  const summary=document.createElement('summary');summary.textContent='🖥️ Platform health & connected services';
  const body=document.createElement('div');body.className='ph-details-body';
  for(const child of [...root.children])if(!child.classList.contains('ph-head'))body.append(child);
  platformDetails.append(summary,body);root.append(platformDetails);
  const extraStyle=document.createElement('style');extraStyle.textContent='#server-overview .ph-details{border:1px solid #243028;border-radius:14px;background:#0d1612;min-width:0}#server-overview .ph-details summary{cursor:pointer;padding:13px 16px;color:#e8f0e9;font-weight:650}#server-overview .ph-details-body{display:grid;gap:12px;padding:0 12px 12px}#server-overview .ph-details:not([open]) .ph-details-body{display:none}';
  document.head.append(extraStyle);
  const kpiStyle=document.createElement('style');kpiStyle.textContent='#server-overview button.ph-kpi{display:grid;align-content:start;justify-items:start;gap:4px;text-align:left;color:#e8f0e9;min-width:0;padding:14px}#server-overview .ph-kpi-hint{font-size:11px;color:#338653}#server-overview .ph-dialog{background:#0d1612;color:#e8f0e9;border:1px solid #365640;border-radius:14px;padding:18px;width:min(420px,calc(100% - 24px));font-family:inherit}#server-overview .ph-dialog::backdrop{background:#0009}#server-overview .ph-dialog button{margin:8px 6px 0 0}';document.head.append(kpiStyle);
  const dialogStyle=document.createElement('style');dialogStyle.textContent=`
    dialog.ph-dialog{position:fixed;inset:0;margin:auto;box-sizing:border-box;max-height:calc(100dvh - 24px);overflow:auto;overscroll-behavior:contain;background:#0d1612;color:#e8f0e9;border:1px solid #365640;border-radius:14px;padding:18px;width:min(460px,calc(100% - 24px));font:14px/1.45 system-ui}
    dialog.ph-dialog::backdrop{background:#060d09bb}
    dialog.ph-dialog button{font:600 13px system-ui;padding:8px 10px;margin:8px 5px 0 0;border:1px solid #304237;border-radius:8px;background:#142119;color:#e8f0e9;cursor:pointer}
    dialog.ph-dialog .ph-metric{display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid #243028}
    dialog.ph-dialog .ph-chart svg{width:100%;height:130px}
  `;document.head.append(dialogStyle);
  const $=id=>document.getElementById('ph-'+id), ns='http://www.w3.org/2000/svg';
  const node=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
  const svg=(tag,attrs)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n};
  const num=n=>Number(n||0).toLocaleString();
  const icons={users:['M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2','M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8','M20 21v-2a4 4 0 0 0-3-4'],active:['M2 12h5l3-8 4 16 3-8h5'],new:['M12 4v16M4 12h16'],traffic:['M3 18l5-6 4 3 8-10','M15 5h5v5'],latency:['M12 8v5l3 2','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18'],error:['M12 3l10 18H2L12 3z','M12 9v5m0 3h.01']};
  function icon(key){const box=node('span','ph-icon'),s=svg('svg',{viewBox:'0 0 24 24','aria-hidden':'true'});icons[key].forEach(d=>s.append(svg('path',{d})));box.append(s);return box}
  let data=null,metric='requests',period=24,busy=false;
  const metrics=[['requests','Requests'],['errors','Errors'],['averageMs','Latency']];
  function controls(host,items,selected,change){host.replaceChildren();for(const [v,label] of items){const b=node('button','',label);b.type='button';b.setAttribute('aria-pressed',String(v===selected));b.onclick=()=>{change(v);drawControls();chart()};host.append(b)}}
  function drawControls(){controls($('metrics'),metrics,metric,v=>metric=v);controls($('period'),[[6,'6h'],[12,'12h'],[24,'24h']],period,v=>period=v)}
  function spark(rows,key){const s=svg('svg',{viewBox:'0 0 150 24',preserveAspectRatio:'none',class:'ph-spark','aria-hidden':'true'});const vals=rows.map(r=>Number(r[key])||0),max=Math.max(1,...vals);const d=vals.map((v,i)=>(i?'L':'M')+(i*150/Math.max(1,vals.length-1))+','+(22-v/max*20)).join(' ');s.append(svg('path',{d,fill:'none',stroke:'#338653','stroke-width':1.7,'vector-effect':'non-scaling-stroke','stroke-linecap':'round','stroke-linejoin':'round'}));return s}
  function kpis(d){const host=$('kpis');host.replaceChildren();const items=[
    ['users','Registered users',num(d.totalUsers),num(d.verifiedUsers)+' email verified',null],
    ['active','Active accounts',num(d.activeUsers24h),'Seen in 24h \u00b7 process',null],
    ['new','New accounts',num(d.registrations7d),'Last 7 days',null],
    ['traffic','API requests',num(d.requests24h),'Last 24h \u00b7 process','requests'],
    ['latency','Response p95',d.p95Ms==null?'\u2014':num(d.p95Ms)+' ms','Last 60 minutes · chart shows hourly average','averageMs'],
    ['error','Server errors',num(d.errors60m),'Last 60 minutes','errors']];
    for(const [key,label,value,detail,series] of items){
      const card=node('button','ph-card ph-kpi');card.type='button';card.setAttribute('aria-label','Inspect '+label);
      card.append(icon(key),node('span','ph-number',value),node('span','',label),node('span','ph-muted',detail),node('span','ph-kpi-hint','View details ↗'));
      if(series)card.append(spark(d.hourly,series));
      card.onclick=()=>{
        const dialog=node('dialog','ph-dialog'),close=node('button','','Close ✕');close.type='button';
        dialog.append(node('h3','',label),node('div','ph-number',value),node('p','ph-muted',detail));
        window.W6DetailGuide?.render(dialog,label,detail,'Platform health');
        if(series){const chart=node('div','ph-chart');chart.append(spark(d.hourly,series));dialog.append(chart)}
        if(series){const inspect=node('button','','Open hourly chart');inspect.type='button';inspect.onclick=()=>{
          const rows=node('div','ph-health-guide');rows.append(node('strong','',series==='averageMs'?'Hourly average response time (ms)':'Hourly breakdown'));
          for(const r of d.hourly||[]){
            const row=node('div','ph-metric'),time=new Date(r.hour).toLocaleString('en-ZA',{timeZone:'Africa/Johannesburg',hour:'2-digit',minute:'2-digit',day:'numeric',month:'short'});
            row.append(node('span','ph-muted',time+' SAST'),node('strong','',r[series]==null?'No sample':num(r[series])));rows.append(row);
          }
          inspect.replaceWith(rows);
        };dialog.append(inspect)}
        dialog.append(close);close.onclick=()=>dialog.close();dialog.addEventListener('close',()=>{dialog.remove();if(card.isConnected)card.focus({preventScroll:true})},{once:true});
        document.body.append(dialog);dialog.showModal();close.focus({preventScroll:true});
      };host.append(card)
    }
  }
  function chart(){
    const host=$('chart');host.replaceChildren();$('axis').replaceChildren();if(!data)return;
    const rows=data.hourly.slice(-period),vals=rows.map(r=>r[metric]==null?null:Number(r[metric])),max=Math.max(1,...vals.filter(v=>v!==null));
    const w=600,h=170,p=12,xy=(i,v)=>[p+i*(w-2*p)/Math.max(1,rows.length-1),h-p-(v/max)*(h-2*p)];
    const s=svg('svg',{viewBox:'0 0 '+w+' '+h,role:'img','aria-label':'Hourly '+metric+' over '+period+' hours',preserveAspectRatio:'none'});
    const defs=svg('defs',{}),grad=svg('linearGradient',{id:'ph-area',x1:'0',x2:'0',y1:'0',y2:'1'});grad.append(svg('stop',{offset:'0%','stop-color':'#338653','stop-opacity':'.35'}),svg('stop',{offset:'100%','stop-color':'#338653','stop-opacity':'.02'}));defs.append(grad);s.append(defs);
    for(let i=0;i<5;i++){const y=p+i*(h-2*p)/4;s.append(svg('line',{x1:p,x2:w-p,y1:y,y2:y,stroke:'#243028','stroke-width':1,'vector-effect':'non-scaling-stroke'}))}
    let segments=[],segment=[];
    vals.forEach((v,i)=>{if(v===null){if(segment.length)segments.push(segment);segment=[]}else segment.push(xy(i,v))});if(segment.length)segments.push(segment);
    for(const pts of segments){const line=pts.map(([x,y],i)=>(i?'L':'M')+x+','+y).join(' ');s.append(svg('path',{d:line+' L'+pts.at(-1)[0]+','+(h-p)+' L'+pts[0][0]+','+(h-p)+' Z',fill:'url(#ph-area)'}),svg('path',{d:line,fill:'none',stroke:'#338653','stroke-width':2.5,'vector-effect':'non-scaling-stroke','stroke-linejoin':'round','stroke-linecap':'round'}))}
    const label=i=>new Date(rows[i].hour).toLocaleTimeString('en-ZA',{hour:'2-digit',minute:'2-digit',timeZone:'Africa/Johannesburg'});
    const describe=i=>label(i)+' \u00b7 '+(vals[i]===null?'No samples':num(vals[i])+(metric==='averageMs'?' ms':' '+metric))+' SAST';
    const marker=svg('circle',{r:4,fill:'#338653',stroke:'#0d1612','stroke-width':2,visibility:'hidden'});s.append(marker);
    const inspect=e=>{const box=s.getBoundingClientRect();if(!box.width)return;const i=Math.max(0,Math.min(rows.length-1,Math.round(((e.clientX-box.left)/box.width*w-p)/(w-2*p)*(rows.length-1))));$('readout').textContent=describe(i);if(vals[i]!==null){const [x,y]=xy(i,vals[i]);marker.setAttribute('cx',x);marker.setAttribute('cy',y);marker.setAttribute('visibility','visible')}else marker.setAttribute('visibility','hidden')};
    s.addEventListener('pointermove',inspect);s.addEventListener('click',inspect);
    s.addEventListener('pointerleave',()=>marker.setAttribute('visibility','hidden'));
    host.append(s);$('axis').append(node('span','',label(0)),node('span','','Peak '+num(max)+(metric==='averageMs'?' ms':'')),node('span','',label(rows.length-1)));$('readout').textContent='Latest hour \u00b7 '+describe(rows.length-1);
  }
  function gauges(d){$('plan').textContent='Configured plan \u00b7 '+(d.plan||'Not configured');const host=$('gauges');host.replaceChildren();
    for(const [label,value,pct,color] of [['CPU',d.cpuCores==null?'Sampling':d.cpuCores.toFixed(2)+' cores',d.cpuPercent,'#338653'],['Memory',num(d.rssMb)+' MB',d.memoryPercent,'#58b5ed']]){
      const row=node('div','ph-gauge'),ring=node('div','ph-ring'),n=pct==null?0:Math.max(0,Math.min(100,pct));ring.style.background='conic-gradient('+color+' '+n+'%, #243028 0)';ring.append(node('b','',pct==null?'\u2014':pct+'%'));const desc=node('div');desc.append(node('strong','',label),node('p','ph-muted',value));row.append(ring,desc);host.append(row)
    }
    host.append(node('p','ph-muted','Uptime \u00b7 '+Math.floor(d.uptimeSeconds/3600)+'h '+Math.floor(d.uptimeSeconds%3600/60)+'m'));
    const a=$('advice');a.replaceChildren(node('p','',d.advice));for(const r of d.reasons||[])a.append(node('p','','\u2022 '+r));if(d.nextPlan)a.append(node('p','','Next compute option \u00b7 '+d.nextPlan+' (review pricing before upgrading).'));
    healthGuide(d,a);
  }
  function healthGuide(d,host){
    const box=node('section','ph-health-guide');box.append(node('strong','','Health benchmarks'),node('p','ph-muted','Suggested targets for this process. Review sustained readings before upgrading.'));
    for(const [name,value,unit,warn,critical,action] of [
      ['CPU',d.cpuPercent,'%',70,90,'Check traffic and CPU-heavy requests if sustained.'],
      ['Memory',d.memoryPercent,'%',70,80,'Review memory growth and the configured instance limit.'],
      ['Response p95',d.p95Ms,' ms',500,750,'Inspect slow endpoints and database queries.']
    ]){
      const valid=typeof value==='number'&&Number.isFinite(value),level=!valid?'unknown':value>=critical?'critical':value>=warn?'warning':'good';
      const row=node('div','ph-health-row'),head=node('div','ph-row');
      head.append(node('strong','',name),node('span','ph-health-status '+level,valid?num(value)+unit+' · '+level:'No sample'));
      row.append(head,node('p','ph-muted','Good < '+warn+unit+' · Watch from '+warn+unit+' · Investigate ≥ '+critical+unit));
      if(level==='warning'||level==='critical')row.append(node('p','ph-muted',action));box.append(row);
    }
    const requests=Number(d.requests60m),errors=Number(d.errors60m);
    const rate=Number.isFinite(requests)&&requests>0&&Number.isFinite(errors)?100*errors/requests:null;
    const row=node('div','ph-health-row');row.append(node('strong','','API error rate'),node('p','ph-muted',rate===null?'No request sample available.':rate.toFixed(2)+'% of requests in the last hour.'),node('p','ph-muted','Good < 1% · Watch 1–5% · Investigate ≥ 5%. Low traffic can make percentages unstable.'));box.append(row);host.append(box);
  }
  function services(d){$('services-status').textContent='Provider summaries \u00b7 '+new Date(d.updatedAt).toLocaleTimeString();const host=$('services');host.replaceChildren();
    for(const service of d.services){
      const box=node('article','ph-service'),head=node('div','ph-row'),state=node('span','ph-state '+(service.state==='available'?'good':service.state==='on hold'?'hold':'bad'),service.state);
      box.style.setProperty('--service-color','#abcab3');
      head.append(node('strong','',service.name),state);box.append(head,node('p','ph-muted',service.detail));
      for(const [k,v] of Object.entries(service.metrics||{})){const row=node('div','ph-metric');row.append(node('span','ph-muted',k),node('strong','',typeof v==='number'?num(v):String(v)));box.append(row)}
      if(service.state!=='available'&&service.state!=='on hold')box.append(node('p','ph-next',service.name==='Cloudflare'?'Next: configure a scoped analytics token and account or zone ID.':'Next: review provider configuration and connection status.'));
      host.append(box);
    }
  }

  style.textContent += '#server-overview .ph-deep{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}'+
  '#server-overview .ph-bars{display:flex;align-items:end;gap:5px;height:145px;padding:9px 0 0;border-bottom:1px solid var(--p-line)}'+
  '#server-overview .ph-barcol{flex:1;min-width:0;height:100%;display:flex;flex-direction:column;justify-content:end;align-items:stretch;gap:0}'+
  '#server-overview .ph-barcol i{display:block;min-height:0;background:#4fd88a;border-radius:3px 3px 0 0}#server-overview .ph-barcol em{display:block;background:#286444}'+
  '#server-overview .ph-deep svg{width:100%;height:95px;display:block}#server-overview .ph-resource-row{margin-top:12px}'+
  '#server-overview .ph-traffic{display:flex;align-items:center;gap:16px;margin-top:15px;flex-wrap:wrap}'+
  '#server-overview .ph-donut{height:100px;width:100px;border-radius:50%;display:grid;place-items:center;flex:none}'+
  '#server-overview .ph-donut b{width:75px;height:75px;border-radius:50%;background:var(--p-bg);display:grid;place-items:center;font-size:18px}'+
  '#server-overview .ph-legend{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--p-muted);margin-top:5px}'+
  '#server-overview .ph-legend i{width:9px;height:9px;border-radius:3px;background:#4fd88a}'+
  '@media(max-width:760px){#server-overview .ph-deep{grid-template-columns:1fr}}';
  const deep=node('div','ph-deep');
  deep.innerHTML='<section class="ph-card"><h3>Member growth</h3><p class="ph-muted">Registrations by day \u00b7 14 days \u00b7 SAST</p><div id="ph-member-bars" class="ph-bars" role="img" aria-label="Daily registrations"></div><div class="ph-axis" id="ph-member-axis"></div><div class="ph-legend"><i></i> Email verified <i style="background:#286444"></i> Awaiting verification</div></section>'+
  '<section class="ph-card"><h3>Request outcomes</h3><p class="ph-muted">Observed API responses \u00b7 up to 24 hours</p><div class="ph-traffic" id="ph-outcomes"></div></section>'+
  '<section class="ph-card"><h3>Resource history</h3><p class="ph-muted">Five-minute averages \u00b7 last hour \u00b7 current process</p><div class="ph-resource-row"><div class="ph-row"><strong>CPU</strong><span class="ph-muted" id="ph-cpu-last"></span></div><div id="ph-cpu-chart"></div></div><div class="ph-resource-row"><div class="ph-row"><strong>Memory</strong><span class="ph-muted" id="ph-ram-last"></span></div><div id="ph-ram-chart"></div></div><div class="ph-axis"><span>60 min ago</span><span>Now</span></div></section>'+
  '<section class="ph-card"><h3>Traffic momentum</h3><p class="ph-muted">Completed hourly request volumes · current hour shown separately</p><div id="ph-momentum"></div></section>';
  root.querySelector('.ph-advice').before(deep);
  function deepRender(d){
    const days=d.memberDaily||[],bars=$('member-bars'),axis=$('member-axis');bars.replaceChildren();axis.replaceChildren();
    const max=Math.max(1,...days.map(x=>x.registered));
    for(const day of days){const col=node('div','ph-barcol'),verified=node('i'),pending=node('em');col.title=day.date+': '+day.registered+' registered, '+day.verified+' verified';
      verified.style.height=day.verified/max*100+'%';pending.style.height=(day.registered-day.verified)/max*100+'%';col.append(verified,pending);bars.append(col)}
    bars.setAttribute('aria-label',days.map(x=>x.date+': '+x.registered+' registrations, '+x.verified+' verified').join('; '));
    if(days.length)axis.append(node('span','',days[0].date.slice(5)),node('span','','Peak '+num(max===1&&days.every(x=>!x.registered)?0:max)),node('span','',days.at(-1).date.slice(5)));
    const total=Number(d.requests24h)||0,errors=Number(d.errors24h)||0,pct=total?errors/total*100:0,out=$('outcomes');out.replaceChildren();
    const ring=node('div','ph-donut'),center=node('b','',total?(100-pct).toFixed(1)+'%':'\u2014');
    ring.style.background=total?'conic-gradient(#338653 '+(100-pct)+'%, #f18a65 0)':'#243028';ring.append(center);out.append(ring);
    const info=node('div');for(const [label,n,color] of [['Non-5xx',total-errors,'#338653'],['Server errors',errors,'#f18a65']]){const l=node('div','ph-legend'),dot=node('i');dot.style.background=color;l.append(dot,node('span','',label+' \u00b7 '+num(n)));info.append(l)}
    info.append(node('p','ph-muted',total?'Share without a server error':'No requests observed yet'));out.append(info);
    function resource(key,hostId,lastId,unit,color){
      const rows=d.resourceHistory||[],vals=rows.map(x=>x[key]),known=vals.filter(x=>x!=null),host=$(hostId);host.replaceChildren();
      if(!known.length){host.append(node('p','ph-muted','Collecting samples\u2026'));$(lastId).textContent='No samples';return}
      const max=Math.max(1,...known),s=svg('svg',{viewBox:'0 0 300 65',preserveAspectRatio:'none',role:'img','aria-label':key+' five-minute averages'});
      for(let y=10;y<=60;y+=25)s.append(svg('line',{x1:0,x2:300,y1:y,y2:y,stroke:'#243028','vector-effect':'non-scaling-stroke'}));
      let path='',prev=false;vals.forEach((v,i)=>{if(v==null){prev=false;return}const x=i*294/Math.max(1,vals.length-1)+3,y=60-v/max*50;path+=(prev?' L':' M')+x+','+y;prev=true});
      s.append(svg('path',{d:path,fill:'none',stroke:color,'stroke-width':2,'vector-effect':'non-scaling-stroke','stroke-linecap':'round','stroke-linejoin':'round'}));host.append(s);
      $(lastId).textContent=known.at(-1)+' '+unit+' \u00b7 peak '+max+' '+unit;
    }
    resource('cores','cpu-chart','cpu-last','cores','#338653');resource('rssMb','ram-chart','ram-last','MB','#70dc91');
    const m=$('momentum');m.replaceChildren();
    const hours=(d.hourly||[]).slice().sort((a,b)=>a.hour-b.hour),last=hours.at(-1),complete=hours.slice(0,-1),latest=complete.at(-1),prior=complete.at(-2);
    if(!latest){m.append(node('p','ph-muted','Waiting for completed hourly samples.'));return}
    const delta=prior?.requests?100*(latest.requests-prior.requests)/prior.requests:null;
    m.append(node('div','ph-number',num(latest.requests)),node('p','ph-muted','Requests · last completed hour'),node('p','ph-readout',delta===null?'No prior traffic baseline':(delta>=0?'+':'')+delta.toFixed(1)+'% vs previous completed hour'));
    const samples=complete.slice(-12),w=360,h=120,p=8,maxTraffic=Math.max(1,...samples.map(x=>x.requests));
    const time=x=>new Date(x.hour).toLocaleTimeString('en-ZA',{timeZone:'Africa/Johannesburg',hour:'2-digit',minute:'2-digit'});
    const graph=svg('svg',{viewBox:'0 0 '+w+' '+h,role:'img','aria-label':samples.map(x=>time(x)+': '+x.requests+' requests').join('; '),style:'width:100%;height:120px;display:block'});
    for(let i=0;i<4;i++){const y=p+i*(h-2*p)/3;graph.append(svg('line',{x1:p,x2:w-p,y1:y,y2:y,stroke:'#29392e'}))}
    const step=(w-2*p)/Math.max(1,samples.length);
    samples.forEach((x,i)=>{const height=(h-2*p)*x.requests/maxTraffic;graph.append(svg('rect',{x:p+i*step+2,y:h-p-height,width:Math.max(1,step-4),height,rx:3,fill:i===samples.length-1?'#abcab3':'#267c46'}))});
    m.append(graph);const trafficAxis=node('div','ph-axis');trafficAxis.append(node('span','',time(samples[0])+' SAST'),node('span','','Peak '+num(maxTraffic)),node('span','',time(latest)));m.append(trafficAxis);
    if(last)m.append(node('p','ph-muted','Current partial hour · '+num(last.requests)+' requests.'));
  }

  async function refresh(){
    if(busy)return;const token=localStorage.getItem('w6_auth_token')||localStorage.getItem('w6_owner_token');if(!token){$('updated').textContent='Master sign-in required.';return}
    busy=true;$('refresh').disabled=true;const api=(window.W6_OWNER_API||location.origin).replace(/\/$/,'');
    const get=async path=>{const r=await fetch(api+path,{headers:{Authorization:'Bearer '+token}});if(!r.ok)throw Error(r.status===403?'Master access required.':'Metrics unavailable.');return r.json()};
    try{data=await get('/api/ops/overview');root.w6PlatformData=data;root.dispatchEvent(new Event('w6-platform'));if(!root.querySelector('dialog[open]')&&!$('kpis').contains(document.activeElement))kpis(data);chart();gauges(data);deepRender(data);$('updated').textContent='Updated '+new Date(data.measuredAt).toLocaleTimeString('en-ZA',{timeZone:'Africa/Johannesburg'})+' SAST \u00b7 '+data.scope}
    catch(e){$('updated').textContent=e.message}
    try{const svc=await get('/api/ops/services');root.w6ServiceData=svc;services(svc);root.dispatchEvent(new Event('w6-services'))}catch(e){$('services-status').textContent='Provider summaries unavailable.'}
    busy=false;$('refresh').disabled=false;
  }
  style.textContent+=`
    #server-overview .ph-service{border:1px solid #2a3c31;background:#142019;border-radius:11px}
    #server-overview .ph-service .ph-row strong{color:var(--service-color)}
    #server-overview .ph-state.good{background:#125333;color:#a7ffca}
    #server-overview .ph-state.bad{background:#572425;color:#ffb4ae}
    #server-overview .ph-state.hold{background:#26352e;color:#a6c6b0}
    #server-overview .ph-next{color:#a3c3ac;font-size:12px;margin-top:8px}
    #server-overview .ph-health-guide{display:grid;gap:8px;border-top:1px solid #243028;padding-top:12px;margin-top:10px}
    #server-overview .ph-health-row{display:grid;gap:4px;padding:8px 0;border-bottom:1px solid #243028}
    #server-overview .ph-health-status{font-size:11px;padding:4px 8px;border-radius:12px;background:#26352e;color:#b8c7bc}
    #server-overview .ph-health-status.good{background:#173c24;color:#94e9ab}
    #server-overview .ph-health-status.warning{background:#48371c;color:#ffd28a}
    #server-overview .ph-health-status.critical{background:#482822;color:#ffad98}
    #server-overview :is(button,input):focus-visible{outline:2px solid #338653;outline-offset:2px}
  `;
  const studio=document.createElement('script');studio.src=new URL('../management/insight-studio.js?v=18',location.href).href;document.head.append(studio);
  $('refresh').onclick=refresh;drawControls();refresh();const timer=setInterval(()=>{if(!root.isConnected){clearInterval(timer);return}if(!document.hidden && root.getClientRects().length)refresh()},60000);
})();