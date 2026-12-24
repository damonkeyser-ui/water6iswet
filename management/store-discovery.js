/* Master-only discovery control. The server authorizes every request. */
(function(){
  let dialog,host,status,providers,results,run,province,category,timer,previous,activeJob;
  const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
  const button=(text,fn,cls)=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;return b};
  const request=(path,options)=>window.W6Auth.request(path,options);
  function setup(){
    if(dialog)return;
    const style=el('style');style.textContent=
      '.w6-discovery-dialog{box-sizing:border-box;width:min(680px,calc(100% - 24px));max-height:calc(100dvh - 24px);overflow:auto;margin:auto;padding:18px;border:1px solid #30483a;border-radius:16px;background:#0d1612;color:#e8f0e9;font:14px/1.5 system-ui;overscroll-behavior:contain}'+
      '.w6-discovery-dialog::backdrop{background:#050a08bb}.w6-discovery-dialog h2,.w6-discovery-dialog p{margin:0}.w6-discovery-dialog .wd-head,.w6-discovery-dialog .wd-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}'+
      '.w6-discovery-dialog .wd-body,.w6-discovery-dialog .wd-results{display:grid;gap:12px}.w6-discovery-dialog .wd-body{margin-top:12px}.w6-discovery-dialog .wd-muted{color:#a4bbaa;font-size:13px}'+
      '.w6-discovery-dialog .wd-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.w6-discovery-dialog label{display:grid;gap:4px;min-width:0}'+
      '.w6-discovery-dialog button,.w6-discovery-dialog select,.w6-discovery-dialog a{font:600 14px/1.4 system-ui;box-sizing:border-box;border-radius:9px;padding:9px 12px}'+
      '.w6-discovery-dialog button,.w6-discovery-dialog select{background:#17291e;color:#d9eddf;border:1px solid #30483a;cursor:pointer}.w6-discovery-dialog button:disabled{opacity:.5;cursor:default}'+
      '.w6-discovery-dialog .wd-primary{background:#22c55e;color:#052e16;border:0}.w6-discovery-dialog .wd-provider{padding:5px 9px;background:#17291e;border-radius:20px;font-size:12px}.w6-discovery-dialog .wd-bad{color:#ffb59d}'+
      '.w6-discovery-dialog .wd-lead{display:grid;gap:6px;border:1px solid #30483a;border-radius:11px;padding:12px;overflow-wrap:anywhere}.w6-discovery-dialog a{color:#86efac;padding:3px 0;text-decoration:underline}'+
      '@media(max-width:420px){.w6-discovery-dialog .wd-fields{grid-template-columns:1fr}}';
    document.head.append(style);
    dialog=el('dialog',null,'w6-discovery-dialog');dialog.setAttribute('aria-label','Search new stores');
    const head=el('header',null,'wd-head');head.append(el('h2','🔎 Search new stores'),button('Close',()=>dialog.close()));
    host=el('div',null,'wd-body');
    host.append(el('p','Search public sources for South African business leads. Review each source and physical address before adding a listing.','wd-muted'));
    const fields=el('div',null,'wd-fields'),p=el('label','Province'),c=el('label','Shop type');
    province=el('select');category=el('select');p.append(province);c.append(category);fields.append(p,c);
    providers=el('div',null,'wd-row');status=el('p','Checking providers…','wd-muted');status.setAttribute('role','status');
    run=button('Search providers',start,'wd-primary');run.disabled=true;
    results=el('div',null,'wd-results');host.append(fields,providers,el('p','Each search can use paid API credits. Searches run only when you press the button.','wd-muted'),run,status,results);
    dialog.append(head,host);document.body.append(dialog);
    dialog.addEventListener('close',()=>{clearTimeout(timer);previous?.focus({preventScroll:true})});
  }
  function options(select,values){
    if(select.options.length)return;
    for(const value of values){const o=el('option',value);o.value=value;select.append(o)}
  }
  function showJob(job){
    activeJob=job;results.replaceChildren();
    if(!job)return;
    for(const lead of job.leads||[]){
      const card=el('article',null,'wd-lead');card.append(el('strong',lead.name),el('p',lead.summary||'Open the source to check the details.','wd-muted'),
        el('small',lead.providers.join(' · ')+(lead.possibleExisting?' · Possible existing listing':''),lead.possibleExisting?'wd-bad':'wd-muted'));
      const link=el('a','Open source ↗');link.href=lead.url;link.target='_blank';link.rel='noopener noreferrer external';card.append(link);results.append(card);
    }
    const failures=Object.entries(job.providers||{}).filter(([,v])=>v.state==='failed'||v.state==='interrupted').map(([k,v])=>k+': '+(v.error||v.state));
    status.textContent=(job.state==='running'?'Search running…':job.state==='interrupted'?'Search interrupted.':'Search finished.')+
      ' '+(job.leads||[]).length+' source leads. '+failures.join(' ');
  }
  async function refresh(){
    try{
      const data=await request('/api/master/discovery');
      options(province,data.provinces);options(category,data.categories);
      providers.replaceChildren();
      for(const [name,configured] of Object.entries(data.configured)){
        const state=data.latest?.state==='running'?data.latest.providers[name]?.state:configured?'configured':'not configured';
        providers.append(el('span',name+' · '+state,'wd-provider'+(!configured?' wd-bad':'')));
      }
      const ready=Object.values(data.configured).some(Boolean);
      run.disabled=!ready||data.latest?.state==='running'||data.used>=data.dailyLimit;
      if(data.latest)showJob(data.latest);
      else status.textContent=ready?'Ready to search.':'Add TAVILY_API_KEY, EXA_API_KEY or OPENAI_API_KEY to the Render service environment first.';
      status.textContent+=' · '+data.used+' / '+data.dailyLimit+' searches in the last 24h.';
      if(data.latest?.state==='running'&&dialog.open)timer=setTimeout(refresh,2500);
    }catch(e){status.textContent=e.status===404?'Search is awaiting the secure backend setup. Ask the master administrator to finish deployment.':(e.message||'Search status unavailable.');run.disabled=true}
  }
  async function start(){
    run.disabled=true;status.textContent='Starting search…';results.replaceChildren();
    try{
      await request('/api/master/discovery',{method:'POST',body:{province:province.value,category:category.value}});
      await refresh();
    }catch(e){status.textContent=e.message||'Search could not start.';run.disabled=false}
  }
  function open(){
    setup();previous=document.activeElement;activeJob=null;status.textContent='Checking providers…';run.disabled=true;
    if(!dialog.open)dialog.showModal();refresh();
  }
  document.addEventListener('click',e=>{if(e.target.closest?.('[data-w6-discovery]'))open()});
  window.W6StoreDiscovery={open};
})();