(function(){
  const root=document.getElementById('server-overview');if(!root)return;
  const style=document.createElement('style');
  style.textContent=`
  #server-overview{margin:0 0 22px;color:var(--text,#e4efe7)}
  #server-overview .so-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px}
  #server-overview h2,#server-overview h3{margin:0;color:inherit}
  #server-overview .so-muted{color:var(--muted,#99ad9e);font-size:.82rem;line-height:1.5}
  #server-overview .so-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}
  #server-overview .so-card,#server-overview .so-panel{background:var(--card,#142019);border:1px solid var(--line,#304437);border-radius:14px;padding:15px;min-width:0}
  #server-overview .so-value{font-size:1.65rem;font-weight:750;letter-spacing:-.04em;margin:5px 0;overflow-wrap:anywhere}
  #server-overview .so-panel{margin-top:12px}
  #server-overview .so-meter{height:7px;background:#26382c;border-radius:8px;overflow:hidden;margin:9px 0}
  #server-overview .so-meter i{display:block;height:100%;background:#25c76a;border-radius:8px}
  #server-overview .so-chart{height:90px;display:flex;align-items:end;gap:3px;margin:12px 0}
  #server-overview .so-chart i{flex:1;min-width:0;background:#28c56b;border-radius:3px 3px 0 0}
  #server-overview button{background:transparent;color:inherit;border:1px solid #41614b;border-radius:9px;padding:8px 12px;cursor:pointer}
  #server-overview .so-advice{border-left:3px solid #32c772;padding-left:12px}
  `;
  document.head.append(style);
  root.innerHTML='<div class="so-head"><div><h2>Server &amp; platform health</h2><div class="so-muted" id="so-updated">Loading live metrics...</div></div><button type="button" id="so-refresh">Refresh</button></div><div class="so-grid" id="so-cards"></div><div class="so-panel"><h3>API traffic · 24 hours</h3><div class="so-chart" id="so-chart" role="img" aria-label="Hourly API requests"></div><div class="so-muted">Hourly requests handled by this API process.</div></div><div class="so-panel"><h3>Compute resources</h3><div id="so-resources"></div></div><div class="so-panel"><h3>Upgrade guidance</h3><div id="so-advice" class="so-advice so-muted"></div></div>';
  const el=id=>document.getElementById(id), fmt=n=>Number(n).toLocaleString();
  function card(label,value,detail){const a=document.createElement('div');a.className='so-card';const l=document.createElement('div');l.className='so-muted';l.textContent=label;const v=document.createElement('div');v.className='so-value';v.textContent=value;const d=document.createElement('div');d.className='so-muted';d.textContent=detail;a.append(l,v,d);return a}
  function meter(label,value,percent){const a=document.createElement('div');const l=document.createElement('div');l.className='so-muted';l.textContent=label+' · '+value;a.append(l);if(percent!==null){const m=document.createElement('div');m.className='so-meter';const bar=document.createElement('i');bar.style.width=Math.max(0,Math.min(100,percent))+'%';m.append(bar);a.append(m)}return a}
  function render(d){
    el('so-updated').textContent='Updated '+new Date(d.measuredAt).toLocaleTimeString()+' · '+d.scope;
    el('so-cards').replaceChildren(card('Registered users',fmt(d.totalUsers),fmt(d.verifiedUsers)+' email verified'),card('Active accounts · 24h',fmt(d.activeUsers24h),'Authenticated API activity'),card('New accounts · 7d',fmt(d.registrations7d),'Registered accounts'),card('API requests · 60m',fmt(d.requests60m),fmt(d.requests24h)+' in 24h'),card('API latency · p95',d.p95Ms===null?'—':d.p95Ms+' ms','Approximate, last 60m'),card('Server errors · 60m',fmt(d.errors60m),'HTTP 5xx responses'));
    const chart=el('so-chart'),max=Math.max(1,...d.hourly.map(x=>x.requests));chart.replaceChildren();
    d.hourly.forEach(x=>{const b=document.createElement('i');b.style.height=Math.max(2,x.requests/max*100)+'%';b.title=new Date(x.hour).toLocaleString()+': '+fmt(x.requests)+' requests';chart.append(b)});
    const resources=el('so-resources');resources.replaceChildren(
      meter('Configured compute',d.plan||'Not configured',null),
      meter('Process CPU',d.cpuCores===null?'Sampling':d.cpuCores.toFixed(2)+' cores'+(d.cpuPercent===null?'':' ('+d.cpuPercent+'%)'),d.cpuPercent),
      meter('Process memory',d.rssMb+' MB'+(d.memoryPercent===null?'':' ('+d.memoryPercent+'%)'),d.memoryPercent),
      meter('Storage',d.storage,null),meter('Process uptime',Math.floor(d.uptimeSeconds/3600)+'h '+Math.floor(d.uptimeSeconds%3600/60)+'m',null));
    const advice=el('so-advice');advice.replaceChildren();const p=document.createElement('p');p.textContent=d.advice;advice.append(p);
    (d.reasons||[]).forEach(reason=>{const p=document.createElement('p');p.textContent='• '+reason;advice.append(p)});
    if(d.nextPlan){const p=document.createElement('p');p.textContent='Next compute option: '+d.nextPlan+' (review pricing before changing).';advice.append(p)}
  }
  let busy=false;
  async function refresh(){if(busy)return;const token=localStorage.getItem('w6_auth_token')||localStorage.getItem('w6_owner_token');if(!token){el('so-updated').textContent='Master sign-in required.';return}
    busy=true;try{const api=(window.W6_OWNER_API||location.origin).replace(/\/$/,'');const r=await fetch(api+'/api/ops/overview',{headers:{Authorization:'Bearer '+token}});if(!r.ok)throw Error(r.status===403?'Master access required.':'Server metrics unavailable.');render(await r.json())}catch(e){el('so-updated').textContent=e.message+' Check the backend deployment.'}finally{busy=false}}
  el('so-refresh').onclick=refresh;refresh();setInterval(()=>{if(!document.hidden)refresh()},30000);
})();
(function(){
  const root=document.getElementById('server-overview');if(!root)return;
  const panel=document.createElement('div');panel.className='so-panel';panel.innerHTML='<h3>Connected services</h3><p class="so-muted" id="service-status">Loading provider analytics...</p><div class="so-grid" id="service-cards"></div>';root.append(panel);
  async function refresh(){
    const status=document.getElementById('service-status'),cards=document.getElementById('service-cards');
    const token=localStorage.getItem('w6_auth_token')||localStorage.getItem('w6_owner_token');if(!token){status.textContent='Master sign-in required.';return}
    try{
      const api=(window.W6_OWNER_API||location.origin).replace(/\/$/,'');
      const r=await fetch(api+'/api/ops/services',{headers:{Authorization:'Bearer '+token}});if(!r.ok)throw Error();
      const d=await r.json();status.textContent='Provider data refreshed '+new Date(d.updatedAt).toLocaleTimeString()+' · cached for 5 minutes';
      cards.replaceChildren();
      for(const s of d.services){
        const card=document.createElement('div');card.className='so-card';
        const title=document.createElement('strong');title.textContent=s.name;
        const state=document.createElement('p');state.className='so-muted';state.textContent=s.state+' · '+s.detail;
        card.append(title,state);
        for(const [label,value] of Object.entries(s.metrics)){const row=document.createElement('div');row.className='so-muted';row.textContent=label+': '+String(value);card.append(row)}
        cards.append(card);
      }
    }catch{status.textContent='Provider analytics unavailable. Check the backend deployment.'}
  }
  refresh();setInterval(()=>{if(!document.hidden)refresh()},300000);
})();