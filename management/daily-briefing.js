(function(){
  'use strict';
  const fmt=n=>typeof n==='number'&&Number.isFinite(n)?n.toLocaleString('en-ZA'):'—';
  const num=n=>typeof n==='number'&&Number.isFinite(n);
  function assess(ops,insights,services){
    const alerts=[];
    const add=(level,title,detail,action='platform')=>alerts.push({level,title,detail,action});
    if(!ops){add('warning','Platform diagnostics unavailable','The API health snapshot could not be loaded. Retry and check the backend.');}
    else {
      const history=(ops.resourceHistory||[]).filter(x=>num(x.cpuPercent)).slice(-3);
      const sustained=history.length===3&&history[1].at-history[0].at===300000&&history[2].at-history[1].at===300000&&history.every(x=>x.cpuPercent>=70);
      if(sustained)add(history.every(x=>x.cpuPercent>=90)?'critical':'warning','Sustained CPU pressure','CPU has been at least 70% across three five-minute buckets. Review traffic and bottlenecks, then consider the next Render compute plan.');
      if(num(ops.memoryPercent)&&ops.memoryPercent>=80)add(ops.memoryPercent>=95?'critical':'warning','High memory usage','The API process is using '+ops.memoryPercent+'% of its configured memory allocation. Inspect memory and consider more capacity.');
      if(ops.requests60m>=30&&ops.errors60m/ops.requests60m>=.02)add(ops.errors60m/ops.requests60m>=.05?'critical':'warning','Elevated API errors',fmt(ops.errors60m)+' server errors in '+fmt(ops.requests60m)+' requests over the last hour. Inspect failing endpoints.');
      if(ops.requests60m>=30&&num(ops.p95Ms)&&ops.p95Ms>750)add('warning','Slow API responses','Approximate p95 latency is '+fmt(ops.p95Ms)+' ms. Review endpoint and database performance.');
      if(ops.storage==='file')add('warning','File-based storage','The backend reports file storage. Verify durable storage and backups before relying on account data in production.');
      if(!ops.plan)add('info','Compute plan not configured','Set W6_SERVER_PLAN to compare process usage against the actual Render allocation.');
      if(ops.uptimeSeconds<900)add('info','Capacity baseline warming up','This process has been running for less than 15 minutes. Wait for more measurements before deciding on an upgrade.');
    }
    if(insights){
      const today=insights.totals?.registrations,prior=insights.previous?.registrations;
      if(num(today)&&num(prior)&&today>=20&&today>=Math.max(1,prior)*2)
        add('info','Signups are growing',fmt(today)+' accounts have signed up today versus '+fmt(prior)+' yesterday. Review capacity alongside CPU, memory and errors.','trends');
      if((insights.totals?.loginLimited||0)>=10)add('warning','Login rate limits triggered',fmt(insights.totals.loginLimited)+' rate-limited login attempts today. Review authentication traffic for abuse or login problems.','security');
    } else add('warning','Daily activity unavailable','The daily account and activity figures could not be loaded.','trends');
    if(services?.services)for(const svc of services.services){
      if(svc.state==='unavailable')add('warning',svc.name+' check unavailable','The provider check failed. Review its connection and permissions.');
    }
    const order={critical:0,warning:1,info:2};
    return alerts.sort((a,b)=>order[a.level]-order[b.level]);
  }
  function mount(host,navigate){
    const style=document.createElement('style');
    style.textContent=
      '.w6-brief{border:1px solid #26362b;background:#101813;border-radius:16px;padding:clamp(14px,2.5vw,22px);margin:0 0 20px;color:#e8f0e9;display:grid;gap:15px}'+
      '.w6-brief *{box-sizing:border-box}.w6-brief-head,.w6-brief-actions{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}'+
      '.w6-brief h2,.w6-brief h3,.w6-brief p{margin:0}.w6-brief h2{font-size:clamp(21px,3vw,28px);letter-spacing:-.04em}.w6-brief h3{font-size:16px}'+
      '.w6-brief-kicker{font-size:11px;font-weight:700;letter-spacing:.12em;color:#abcab3}.w6-brief-muted{font-size:13px;color:#9ab09f;line-height:1.5}'+
      '.w6-brief-summary{font-size:15px;line-height:1.55}.w6-brief-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}'+
      '.w6-brief-stat,.w6-brief-alert{background:#0b120e;border-radius:11px;padding:12px;min-width:0}.w6-brief-stat strong{display:block;font-size:24px;overflow-wrap:anywhere}'+
      '.w6-brief-alerts{display:grid;gap:8px}.w6-brief-alert{display:grid;gap:4px;border-left:3px solid #607366}.w6-brief-alert[data-level=critical]{border-color:#ef4444}.w6-brief-alert[data-level=warning]{border-color:#eab308}.w6-brief-alert[data-level=info]{border-color:#38bdf8}'+
      '.w6-brief button{border:0;background:#19251d;color:#cfe0d2;border-radius:9px;padding:8px 12px;font:inherit;font-size:13px;font-weight:650;cursor:pointer}'+
      '.w6-brief button:hover{background:#223528}.w6-brief button:focus-visible{outline:2px solid #e8f0e9;outline-offset:2px}'+
      '@media(max-width:480px){.w6-brief-stats{grid-template-columns:1fr;gap:6px}.w6-brief-stat{display:flex;align-items:center;justify-content:space-between}}';
    document.head.append(style);host.classList.add('w6-brief');
    host.innerHTML='<div class="w6-brief-head"><div><p class="w6-brief-kicker">DAILY BRIEFING</p><h2>📋 Today’s diagnostics</h2><p class="w6-brief-muted" id="brief-updated">Loading live measurements…</p></div><button type="button" id="brief-refresh">↻ Refresh</button></div>'+
      '<p class="w6-brief-summary" id="brief-summary" role="status">Preparing today’s summary…</p><div class="w6-brief-stats" id="brief-stats"></div>'+
      '<div class="w6-brief-head"><h3>⚠️ Alerts &amp; recommendations</h3><span class="w6-brief-muted" id="brief-count"></span></div><div class="w6-brief-alerts" id="brief-alerts"></div>'+
      '<div class="w6-brief-actions"><p class="w6-brief-muted">Daily activity uses SAST. Server metrics cover the current API process.</p><button type="button" id="brief-health">Open platform health →</button></div>';
    const $=id=>host.querySelector('#brief-'+id),refresh=$('refresh');let busy=false;
    $('health').onclick=()=>navigate('platform');
    function stat(label,value){
      const box=document.createElement('div');box.className='w6-brief-stat';
      const n=document.createElement('strong');n.textContent=fmt(value);
      const l=document.createElement('span');l.className='w6-brief-muted';l.textContent=label;box.append(l,n);return box;
    }
    async function load(){
      if(busy)return;busy=true;refresh.disabled=true;
      const results=await Promise.allSettled(['/api/ops/overview','/api/ops/insights?days=1','/api/ops/services'].map(p=>W6Auth.request(p)));
      const [ops,insights,services]=results.map(r=>r.status==='fulfilled'?r.value:null);
      const t=insights?.totals;
      $('updated').textContent='Updated '+new Date().toLocaleString('en-ZA',{timeZone:'Africa/Johannesburg',dateStyle:'medium',timeStyle:'short'})+' SAST';
      $('summary').textContent=t
        ? 'Today, '+fmt(t.registrations)+' new accounts were registered, '+fmt(insights.activeAccounts)+' signed-in accounts were active and '+fmt(t.loginSuccess)+' successful login events were recorded.'+(ops?' The API handled '+fmt(ops.requests60m)+' requests in the last hour.':' Server diagnostics are currently unavailable.')
        : 'Today’s account activity could not be loaded. Refresh to try again.';
      $('stats').replaceChildren(stat('New accounts today',t?.registrations),stat('Active accounts today',insights?.activeAccounts),stat('API requests · 1h',ops?.requests60m));
      const alerts=assess(ops,insights,services),hostAlerts=$('alerts');hostAlerts.replaceChildren();
      $('count').textContent=alerts.length+' notice'+(alerts.length===1?'':'s');
      if(!alerts.length){const p=document.createElement('p');p.className='w6-brief-muted';p.textContent='🟢 No threshold warnings detected in the available measurements.';hostAlerts.append(p)}
      for(const a of alerts){
        const row=document.createElement('article');row.className='w6-brief-alert';row.dataset.level=a.level;
        const title=document.createElement('h3');title.textContent=(a.level==='critical'?'🔴 ':a.level==='warning'?'🟠 ':'🔵 ')+a.title;
        const detail=document.createElement('p');detail.className='w6-brief-muted';detail.textContent=a.detail;
        const button=document.createElement('button');button.type='button';button.textContent=a.action==='trends'?'View trends →':a.action==='security'?'View security →':'Review platform health →';button.onclick=()=>navigate(a.action);
        row.append(title,detail,button);hostAlerts.append(row);
      }
      busy=false;refresh.disabled=false;
    }
    refresh.onclick=load;load();
    const timer=setInterval(()=>{if(!host.isConnected){clearInterval(timer);style.remove();return}if(!document.hidden)load()},60000);
  }
  window.W6DailyBriefing={mount,assess};
})();