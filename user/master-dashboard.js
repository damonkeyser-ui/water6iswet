window.W6MasterDashboard={mount(){
 const root=document.body;
 root.innerHTML="<main class=\"master-shell\"><header class=\"master-header\"><a class=\"master-brand\" href=\"../index.html?w6open=1\"><span>W6</span> water6iswet</a><div><a href=\"../index.html?w6open=1\">Open map</a><button id=\"master-logout\">Sign out</button></div></header><section class=\"master-heading\"><span>MANAGEMENT</span><h1>Dashboard</h1></section><div class=\"master-status\" role=\"status\" id=\"master-status\">Loading analytics…</div><nav class=\"master-tabs\" aria-label=\"Analytics sections\"><button data-master-tab=\"overview\" aria-pressed=\"true\">Overview</button><button data-master-tab=\"trends\" aria-pressed=\"false\">Trends</button><button data-master-tab=\"breakdown\" aria-pressed=\"false\">Breakdown</button><button data-master-tab=\"visits\" aria-pressed=\"false\">Visited</button><button data-master-tab=\"reports\" aria-pressed=\"false\">Site reports</button></nav><section class=\"master-grid\" id=\"master-grid\" data-master-panel=\"overview\" aria-label=\"Site overview\"></section><section class=\"master-charts\" data-master-panel=\"overview\"><article class=\"master-chart\"><h2>Activity over 7 days</h2><p>Recorded map actions</p><div id=\"overview-activity\"></div></article><article class=\"master-chart\"><h2>Activity mix</h2><p>Recorded action types</p><div class=\"master-mix\" id=\"overview-mix\"></div></article></section><section data-master-panel=\"visits\" hidden><article class=\"master-visited-frame\"><div class=\"master-frame-status\" id=\"master-frame-status\" role=\"status\">Loading your original Visited view…</div><iframe id=\"master-visited-frame\" title=\"Original map Visited view\" hidden></iframe></article></section><section class=\"master-grid master-secondary\" id=\"master-secondary\" data-master-panel=\"overview\" aria-label=\"More site activity\"></section><section class=\"master-charts\" data-master-panel=\"trends\" hidden><article class=\"master-chart\"><h2>Map activity</h2><p>Recorded actions · last 7 days</p><div id=\"actions-chart\"></div></article><article class=\"master-chart\"><h2>New members</h2><p>Registrations · last 7 days</p><div id=\"members-chart\"></div></article></section><section data-master-panel=\"breakdown\" hidden><article class=\"master-chart\"><h2>Activity breakdown</h2><p>All recorded map actions</p><div id=\"breakdown\"></div></article></section><section data-master-panel=\"reports\" hidden><article class=\"master-chart\"><h2>Site reports</h2><p>Public GitHub reports. GitHub notifications depend on your watch settings.</p><div class=\"master-tabs\"><button id=\"refresh-reports\">Refresh</button><a href=\"https://github.com/damonkeyser-ui/water6iswet/issues\" target=\"_blank\" rel=\"noopener noreferrer\">Open GitHub inbox ↗</a></div><div id=\"report-list\" role=\"status\">Open this tab to load reports.</div></article></section><p class=\"master-note\">Active members are signed-in map visitors seen in the last 5 minutes. Charts use retained records. Dates use South African time.</p></main>";
 const style=document.createElement('style');style.textContent=`
 .master-shell{max-width:1100px;margin:auto;padding:clamp(16px,4vw,44px);color:#e8f0e9}
 .master-header,.master-header>div{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
 .master-header{padding-bottom:18px;border-bottom:1px solid #243028}.master-brand{font-size:18px;font-weight:750}
 .master-brand span{display:inline-grid;place-items:center;background:#22c55e;color:#052e16;width:34px;height:34px;border-radius:9px;font-size:13px}
 .master-header button,.master-header>div a{padding:9px 14px;border:1px solid #243028;background:#121a14;color:#e8f0e9;border-radius:10px;font:600 14px system-ui}
 .master-heading{margin:30px 0 16px}.master-heading span{font-size:11px;letter-spacing:.12em;color:#22c55e;font-weight:700}
 .master-heading h1{font-size:clamp(28px,5vw,42px);letter-spacing:-.04em;margin:6px 0}
 .master-heading p,.master-status,.master-note,.master-tile span,.master-chart p{color:#8fa894}
 .master-status,.master-note{font-size:13px;margin:12px 0}.master-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr));gap:12px}
 .master-tile,.master-chart{background:#0d1612;border:1px solid #243028;border-radius:14px;padding:18px}
 .master-tile{display:grid;gap:8px}.master-tile strong{font-size:30px;letter-spacing:-.035em;color:#e8f0e9}.master-tile span{font-size:14px}
 .master-charts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:18px}
 .master-chart h2{font-size:19px;letter-spacing:-.02em;margin:0 0 4px}.master-chart p{font-size:13px;margin:0 0 16px}
 .master-bars{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;align-items:end;height:160px;border-bottom:1px solid #243028}
 .master-bar-col{height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;min-width:0;gap:4px}
 .master-bar{width:70%;max-width:32px;min-height:0;background:#22c55e;border-radius:5px 5px 0 0}
 .master-bar-value,.master-bar-date{font-size:11px;color:#8fa894}.master-dates{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;text-align:center;margin-top:7px}
 .master-break{display:grid;gap:10px}.master-break-row{display:grid;grid-template-columns:minmax(85px,1fr) 2fr auto;align-items:center;gap:8px;font-size:13px;color:#e8f0e9}
 .master-track{height:8px;background:#121a14;border:1px solid #243028;border-radius:9px;overflow:hidden}.master-fill{height:100%;background:#22c55e;border-radius:9px}
 .master-shell{max-width:1200px;padding:clamp(12px,2.5vw,26px)}
 .master-header{padding-bottom:10px}.master-heading{margin:14px 0 2px}.master-heading h1{font-size:clamp(25px,3vw,34px);margin:2px 0}
 .master-status{margin:4px 0 10px}.master-grid{grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
 .master-tile,.master-chart{padding:12px;border-radius:11px}.master-tile{gap:3px}
 .master-tile strong{font-size:24px}.master-tile span{font-size:12px}
 .master-tabs{display:flex;gap:6px;margin:10px 0 12px;flex-wrap:wrap}
 .master-tabs button{border:1px solid #243028;background:#121a14;color:#8fa894;border-radius:9px;padding:7px 12px;font:650 13px system-ui;cursor:pointer}
 .master-tabs button[aria-pressed=true]{color:#22c55e;border-color:#365640;background:#14291c}
 .master-charts{margin-top:0;gap:8px}.master-chart p{margin-bottom:8px}.master-bars{height:120px}
 .master-shell [hidden]{display:none!important}
 @media(max-width:760px){.master-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.master-charts{grid-template-columns:1fr}.master-tile{padding:9px}.master-note{margin:8px 0}}
 `;document.head.append(style);
 document.getElementById('master-logout').onclick=async()=>{await W6Auth.logout();location.replace('index.html')};
 const tabs=[...root.querySelectorAll('[data-master-tab]')],panels=[...root.querySelectorAll('[data-master-panel]')];
 let reportLoaded=false,reportBusy=false;
 async function loadReports(){
   if(reportBusy)return;reportBusy=true;
   const host=document.getElementById('report-list');host.textContent='Loading reports…';
   try{
     const res=await fetch('https://api.github.com/repos/damonkeyser-ui/water6iswet/issues?state=open&per_page=100',{headers:{Accept:'application/vnd.github+json'}});
     if(!res.ok)throw Error();
     const rows=(await res.json()).filter(x=>!x.pull_request&&String(x.title).startsWith('[Site report]'));
     host.replaceChildren();
     if(!rows.length)host.textContent='No site reports among the latest 100 open issues.';
     for(const row of rows){
       const item=document.createElement('p'),link=document.createElement('a');
       link.href='https://github.com/damonkeyser-ui/water6iswet/issues/'+Number(row.number);
       link.target='_blank';link.rel='noopener noreferrer';link.textContent='#'+row.number+' · '+row.title;item.append(link);host.append(item);
     }
     reportLoaded=true;
   }catch{host.textContent='Could not load reports. Open the GitHub inbox or try Refresh.'}
   finally{reportBusy=false}
 }
 document.getElementById('refresh-reports').onclick=loadReports;
 tabs.forEach(tab=>tab.addEventListener('click',()=>{
   tabs.forEach(t=>t.setAttribute('aria-pressed',String(t===tab)));
   panels.forEach(panel=>panel.hidden=panel.dataset.masterPanel!==tab.dataset.masterTab);
   if(tab.dataset.masterTab==='reports'&&!reportLoaded)loadReports();
   if(tab.dataset.masterTab==='visits')loadMasterVisits();
 }));
 const labels=[['active','Active now'],['members','Registered members'],['subscribers','Active subscribers'],['new24h','New members · 24h'],['saved','Saved places'],['visits','Recorded visits'],['pin_open','Pin opens'],['directions','Directions'],['website','Website clicks'],['phone','Phone taps']];
 const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};


 const colors=['#22c55e','#38bdf8','#a78bfa','#f5b942'];
 function drawMix(counts){
   const host=document.getElementById('overview-mix');host.replaceChildren();
   const entries=[['pin_open','Pin opens'],['directions','Directions'],['website','Website clicks'],['phone','Phone taps']];
   const total=entries.reduce((s,[k])=>s+(Number(counts[k])||0),0);
   const ring=el('div','master-ring'),legend=el('div','master-ring-legend');let at=0;
   const stops=entries.map(([k],j)=>{const from=at;at+=total?(Number(counts[k])||0)/total*100:0;return colors[j]+' '+from+'% '+at+'%'});
   ring.style.background=total?'conic-gradient('+stops.join(',')+')':'#26352b';
   const center=el('div','master-ring-center');center.append(el('strong','',total.toLocaleString()),el('small','','Actions'));ring.append(center);
   entries.forEach(([k,label],j)=>{const row=el('div','master-ring-row'),dot=el('i');dot.style.background=colors[j];row.append(dot,el('span','',label),el('strong','',(Number(counts[k])||0).toLocaleString()));legend.append(row)});
   host.append(ring,legend);
 }


 let frameStarted=false;
 function loadMasterVisits(){
   if(frameStarted)return;
   const frame=document.getElementById('master-visited-frame'),status=document.getElementById('master-frame-status');
   frameStarted=true;status.textContent='Loading your original Visited view…';status.hidden=false;frame.hidden=true;
   let timer;
   function fail(){
     clearInterval(timer);frameStarted=false;status.hidden=false;status.replaceChildren(document.createTextNode('Could not open the master Visited view. Check your session. '));
     const retry=document.createElement('button');retry.textContent='Retry';retry.onclick=loadMasterVisits;status.append(retry);
   }
   frame.onload=()=>{
     let attempts=0;
     const open=()=>{
       try{
         const win=frame.contentWindow,doc=frame.contentDocument;
         if(!win||!doc||!win.__w6ready||!win.w6CanManageMap||typeof win.showView!=='function'){
           if(++attempts>100)fail();return;
         }
         clearInterval(timer);
         let style=doc.getElementById('w6-visited-embed-style');
         if(!style){
           style=doc.createElement('style');style.id='w6-visited-embed-style';
           style.textContent='html,body{height:auto!important;min-height:100%;overflow:auto!important}#age-gate{display:none!important}#app.on{display:block!important;height:auto!important;max-height:none!important;overflow:visible!important}#app > :not(#view-visited):not(.modal){display:none!important}#view-visited{display:block!important;visibility:visible!important;width:100%!important;max-width:none!important;overflow:visible!important;margin:0!important;box-sizing:border-box!important}';
           doc.head.append(style);
         }
         win.showView('visited');try{win.renderVisited?.()}catch{}
         frame.hidden=false;status.hidden=true;
         setTimeout(()=>{try{win.renderVisited?.()}catch{}},800);
       }catch{fail()}
     };
     clearInterval(timer);timer=setInterval(open,250);open();
   };
   frame.onerror=fail;frame.src='../index.html?w6open=1&embedded=visited';
   timer=setInterval(()=>{if(++loadAttempts>120)fail()},250);
   let loadAttempts=0;
 }
 function trendLine(id,series,key){
   const host=document.getElementById(id);if(!host)return;
   host.replaceChildren();const points=series.slice(-7),ns='http://www.w3.org/2000/svg';
   if(!points.length){host.textContent='No activity recorded yet.';return}
   const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 350 140');svg.setAttribute('role','img');svg.setAttribute('aria-label','Recorded actions over the last seven days');svg.classList.add('master-line-chart');
   const make=(tag,attrs)=>{const node=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);return node};
   for(let y=15;y<=115;y+=25)svg.append(make('line',{x1:8,x2:342,y1:y,y2:y,stroke:'#29382f','stroke-width':1}));
   const max=Math.max(1,...points.map(p=>Number(p[key])||0)),coords=points.map((p,j)=>[10+j*330/Math.max(1,points.length-1),115-(Number(p[key])||0)/max*95]);
   const line=coords.map(([x,y],j)=>(j?'L':'M')+x+','+y).join(' ');
   svg.append(make('path',{d:line+' L'+coords.at(-1)[0]+',115 L'+coords[0][0]+',115 Z',fill:'#22c55e','fill-opacity':'.13'}));
   svg.append(make('path',{d:line,fill:'none',stroke:'#4ade80','stroke-width':3,'stroke-linecap':'round','stroke-linejoin':'round'}));
   coords.forEach(([x,y],j)=>{const dot=make('circle',{cx:x,cy:y,r:3,fill:'#4ade80'});const title=make('title',{});title.textContent=points[j].date+': '+(Number(points[j][key])||0);dot.append(title);svg.append(dot)});
   const dates=el('div','master-line-dates');points.forEach(p=>dates.append(el('span','',String(p.date).slice(5))));host.append(svg,dates);
 }

 function bars(id,series,key){
   const host=document.getElementById(id);host.replaceChildren();
   const max=Math.max(1,...series.map(d=>Number(d[key])||0)),chart=el('div','master-bars'),dates=el('div','master-dates');
   for(const d of series){
     const n=Number(d[key])||0,col=el('div','master-bar-col'),bar=el('div','master-bar');
     col.title=d.date+': '+n;bar.style.height=(n/max*80)+'%';col.append(el('span','master-bar-value',n.toLocaleString()),bar);chart.append(col);
     dates.append(el('span','master-bar-date',d.date.slice(5)));
   }
   host.append(chart,dates);
 }
 function breakdown(counts){
   const host=document.getElementById('breakdown');host.replaceChildren();const entries=[['pin_open','Pin opens'],['directions','Directions'],['website','Website clicks'],['phone','Phone taps']];
   const max=Math.max(1,...entries.map(([k])=>Number(counts[k])||0)),box=el('div','master-break');
   for(const [key,label] of entries){const n=Number(counts[key])||0,row=el('div','master-break-row'),track=el('div','master-track'),fill=el('div','master-fill');fill.style.width=n/max*100+'%';track.append(fill);row.append(el('span','',label),track,el('strong','',n.toLocaleString()));box.append(row)}host.append(box);
 }
 let busy=false;
 async function refresh(){
   if(busy)return;busy=true;
   const status=document.getElementById('master-status'),grid=document.getElementById('master-grid');
   try{
     const data=await W6Auth.request('/api/admin/site-analytics');grid.replaceChildren();const secondary=document.getElementById('master-secondary');secondary.replaceChildren();
     for(const [key,label] of labels){const tile=el('article','master-tile'),icon=el('i','master-tile-icon',({active:'◉',members:'♙',subscribers:'◇',new24h:'↗',saved:'★',visits:'⌖',pin_open:'◎',directions:'➜',website:'↗',phone:'☎'})[key]||'◉');icon.setAttribute('aria-hidden','true');tile.dataset.metric=key;tile.append(icon,el('span','',label),el('strong','',Number(data[key]??data.counts?.[key]??0).toLocaleString()));(grid.children.length<4?grid:secondary).append(tile)}
     const linkTile=el('article','master-tile');linkTile.append(el('span','','B-Leaf link clicks'),el('strong','','—'));secondary.append(linkTile);
     W6Auth.request('/api/analytics/summary?storeId=999999999').then(result=>{
       linkTile.lastElementChild.textContent=Number(result.counts?.website||0).toLocaleString();
     }).catch(()=>{});
     if(Array.isArray(data.series)){trendLine('overview-activity',data.series,'actions');bars('actions-chart',data.series,'actions');bars('members-chart',data.series,'registrations')}
     drawMix(data.counts||{});breakdown(data.counts||{});status.textContent='Live · Updated '+new Date(data.updatedAt).toLocaleTimeString();
   }catch(e){status.textContent=e.status===401?'Session expired. Sign in again.':'Analytics unavailable. Retrying…'}
   finally{busy=false}
 }
 refresh();setInterval(refresh,15000);
}};
