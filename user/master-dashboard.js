window.W6MasterDashboard={mount(){
 const root=document.body;
 root.innerHTML='<main class="master-shell"><header class="master-header"><a class="master-brand" href="../index.html?w6open=1"><span>W6</span> water6iswet</a><div><a href="../index.html?w6open=1">Open map</a><button id="master-logout">Sign out</button></div></header><section class="master-heading"><span>MANAGEMENT</span><h1>Site analytics</h1><p>Live activity across your water6iswet map.</p></section><div class="master-status" role="status" id="master-status">Loading analytics…</div><div class="master-grid" id="master-grid"></div><p class="master-note">Active members are signed-in map visitors seen in the last 5 minutes. Counts are aggregated.</p></main>';
 const style=document.createElement('style');style.textContent=`
 .master-shell{position:relative;isolation:isolate;max-width:1100px;margin:auto;padding:clamp(16px,4vw,44px);color:#e8f0e9}
 .master-header,.master-header>div{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
 .master-header{padding-bottom:18px;border-bottom:1px solid #243028}.master-brand{font-size:18px;font-weight:750}
 .master-brand span{display:inline-grid;place-items:center;background:#22c55e;color:#052e16;width:34px;height:34px;border-radius:9px;font-size:13px}
 .master-header button,.master-header>div a{padding:9px 14px;border:1px solid #243028;background:#121a14;color:#e8f0e9;border-radius:10px;font:600 14px system-ui}
 .master-heading{margin:30px 0 16px}.master-heading span{font-size:11px;letter-spacing:.12em;color:#22c55e;font-weight:700}
 .master-heading h1{font-size:clamp(28px,5vw,42px);letter-spacing:-.04em;margin:6px 0}
 .master-heading p,.master-status,.master-note,.master-tile span{color:#8fa894}
 .master-status,.master-note{font-size:13px;margin:12px 0}.master-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr));gap:12px}
 .master-tile{background:#0d1612;border:1px solid #243028;border-radius:14px;padding:18px;display:grid;gap:8px}
 .master-shell:before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(ellipse at 82% 0%,rgba(34,197,94,.13),transparent 40%),linear-gradient(rgba(34,197,94,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(34,197,94,.035) 1px,transparent 1px);background-size:auto,36px 36px,36px 36px}
 .master-heading{padding:24px;border:1px solid #254431;border-radius:16px;background:linear-gradient(120deg,#101e16,#0b0f0c);position:relative;overflow:hidden}
 .master-heading:after{content:"";position:absolute;right:0;top:0;width:35%;height:2px;background:linear-gradient(90deg,transparent,#22c55e)}
 .master-status{display:flex;align-items:center;gap:8px;font-family:system-ui,sans-serif}
 .master-status:before{content:"";width:8px;height:8px;border-radius:50%;background:#22c55e;box-shadow:0 0 12px #22c55e;animation:master-pulse 2s infinite}
 @keyframes master-pulse{50%{opacity:.5}}
 .master-tile{position:relative;overflow:hidden;background:linear-gradient(145deg,#102018,#0d1612);border-color:#284331;box-shadow:0 8px 24px #0002}
 .master-tile:before{content:"";position:absolute;top:0;left:18px;width:32px;height:2px;background:#22c55e;box-shadow:0 0 10px #22c55e}
 .master-tile strong{font-size:30px;letter-spacing:-.035em;color:#e8f0e9}.master-tile span{font-size:14px}
 @media(prefers-reduced-motion:reduce){.master-status:before{animation:none}}
 `;document.head.append(style);
 document.getElementById('master-logout').onclick=async()=>{await W6Auth.logout();location.replace('index.html')};
 const labels=[['active','Active now'],['members','Registered members'],['subscribers','Active subscribers'],['new24h','New members · 24h'],['saved','Saved places'],['visits','Recorded visits'],['pin_open','Pin opens'],['directions','Directions'],['website','Website clicks'],['phone','Phone taps']];
 let busy=false;
 async function refresh(){
   if(busy)return;busy=true;
   const status=document.getElementById('master-status'),grid=document.getElementById('master-grid');
   try{
     const data=await W6Auth.request('/api/admin/site-analytics');
     grid.replaceChildren();
     for(const [key,label] of labels){const tile=document.createElement('article');tile.className='master-tile';const name=document.createElement('span'),value=document.createElement('strong');name.textContent=label;value.textContent=Number(data[key]??data.counts?.[key]??0).toLocaleString();tile.append(name,value);grid.append(tile)}
     status.textContent='Live · Updated '+new Date(data.updatedAt).toLocaleTimeString();
   }catch(e){status.textContent=e.status===401?'Session expired. Sign in again.':'Analytics unavailable. Retrying…'}
   finally{busy=false}
 }
 refresh();setInterval(refresh,15000);
}};
