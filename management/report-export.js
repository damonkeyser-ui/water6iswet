(function(){
'use strict';
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const number=n=>typeof n==='number'&&Number.isFinite(n)?n.toLocaleString('en-ZA'):'Unavailable';
const safe=v=>String(v??'').replace(/[\r\n|]/g,' ').replace(/([\\\x60*_{}\[\]<>])/g,'\\$1').trim();
function markdown(d,ops,services,days){
 const lines=['# water6iswet management report','', 'Generated: '+new Date().toLocaleString('en-ZA',{timeZone:'Africa/Johannesburg',dateStyle:'medium',timeStyle:'short'})+' SAST','Period: last '+days+' days (SAST)','Tracking since: '+safe(d.trackingSince||'Unknown'),'',
 '## Activity','', '- New registrations: '+number(d.totals?.registrations),'- Active accounts in period: '+number(d.activeAccounts),'- Map actions: '+number(d.totals?.actions),'- Pin opens: '+number(d.totals?.pin_open),'- Directions: '+number(d.totals?.directions),'- Website clicks: '+number(d.totals?.website),'- Phone taps: '+number(d.totals?.phone),'- B-Leaf clicks: '+number(d.totals?.bleaf),'',
 '## Daily totals','','| Date | Registrations | Active accounts | Actions | B-Leaf clicks |','| --- | ---: | ---: | ---: | ---: |'];
 for(const r of d.series||[])lines.push('| '+safe(r.date)+' | '+number(r.registrations)+' | '+number(r.active)+' | '+number(r.actions)+' | '+number(r.bleaf)+' |');
 lines.push('','## Popular places','');
 if(!d.topStores?.length)lines.push('No ranked places available.');
 for(const p of d.topStores||[])lines.push('- '+safe(p.name)+' · '+safe(p.city)+' — '+number(p.actions)+' actions, '+number(p.opens)+' pin opens');
 lines.push('','## Platform snapshot','');
 if(ops)lines.push('- Storage: '+safe(ops.storage),'- Requests in last hour: '+number(ops.requests60m),'- Errors in last hour: '+number(ops.errors60m),'- p95 latency (ms): '+number(ops.p95Ms),'- Memory usage (%): '+number(ops.memoryPercent),'- CPU usage (%): '+number(ops.cpuPercent));
 else lines.push('Platform measurements unavailable.');
 if(services?.services){lines.push('','## Connected services','');for(const v of services.services)lines.push('- '+safe(v.name)+': '+safe(v.state))}
 lines.push('','Aggregate report. Activity coverage may be incomplete before tracking began. API measurements cover the current process. No emails, passwords or account identifiers are included.');
 return lines.join('\n');
}
function csv(d){
 const rows=[['Date','Registrations','Active accounts','Actions','B-Leaf clicks'],...(d.series||[]).map(r=>[r.date,r.registrations,r.active,r.actions,r.bleaf])];
 return rows.map(row=>row.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\r\n');
}
function mount(host){
 const style=el('style');style.textContent=
 '.w6-export{display:grid;gap:14px}.w6-export h2,.w6-export p{margin:0}.w6-export p{line-height:1.5;color:#9ab09f;font-size:14px}'+
 '.w6-export-card{border:1px solid #243028;background:#0d1612;border-radius:15px;padding:clamp(14px,2.5vw,22px);display:grid;gap:14px;min-width:0}'+
 '.w6-export-actions{display:flex;flex-wrap:wrap;gap:9px;align-items:center}.w6-export button,.w6-export select{font:600 14px system-ui;border:0;border-radius:10px;padding:10px 13px;min-height:42px;background:#18271d;color:#e8f0e9}'+
 '.w6-export button{cursor:pointer}.w6-export button:disabled{opacity:.5;cursor:default}.w6-export button:focus-visible,.w6-export textarea:focus-visible{outline:2px solid #abcab3;outline-offset:2px}'+
 '.w6-export textarea{box-sizing:border-box;width:100%;min-height:270px;resize:vertical;background:#0b120e;color:#e8f0e9;border:1px solid #304437;border-radius:10px;padding:12px;font:13px/1.5 monospace}';
 document.head.append(style);host.classList.add('w6-export');
 const card=el('div',undefined,'w6-export-card');host.append(card);
 card.append(el('h2','📥 Reports & export'),el('p','Create an aggregate report from your signed-in management data. Share it to chat or download it for a private GitHub repository.'));
 const actions=el('div',undefined,'w6-export-actions'),period=el('select');period.setAttribute('aria-label','Report period');
 for(const days of [7,30,90]){const o=el('option',days+' days');o.value=String(days);period.append(o)}period.value='30';
 const button=(name,fn)=>{const b=el('button',name);b.type='button';b.onclick=fn;return b};
 const refresh=button('↻ Generate report',load);actions.append(period,refresh);card.append(actions);
 const status=el('p','Open this section to generate a report.');status.setAttribute('role','status');card.append(status);
 const preview=el('textarea');preview.readOnly=true;preview.setAttribute('aria-label','Report preview');card.append(preview);
 const tools=el('div',undefined,'w6-export-actions');card.append(tools);
 let report='',daily='',loaded=false,serial=0;
 function download(content,ext,type){
   if(!content)return;
   const url=URL.createObjectURL(new Blob([content],{type})),a=el('a');a.href=url;a.download='water6iswet-report-'+new Date().toISOString().slice(0,10)+'.'+ext;
   document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
 }
 const md=button('Download Markdown',()=>download(report,'md','text/markdown')),csvBtn=button('Download CSV',()=>download(daily,'csv','text/csv'));
 const copy=button('Copy for chat',async()=>{
   try{await navigator.clipboard.writeText(report);status.textContent='Copied. Paste the report into your chat.'}
   catch{preview.focus();preview.select();status.textContent='Report selected. Copy it using your device’s copy command.'}
 });
 const share=button('Share report',async()=>{
   if(!navigator.share){status.textContent='Sharing is unavailable here. Use Copy for chat or Download Markdown.';return}
   try{await navigator.share({title:'water6iswet management report',text:report})}
   catch(e){if(e.name!=='AbortError')status.textContent='Sharing failed. Use Copy for chat or Download Markdown.'}
 });
 const send=button('🔒 Send daily snapshot to private GitHub',async()=>{
   send.disabled=true;status.textContent='Starting private snapshot…';
   try{await W6Auth.request('/api/reports/send-private',{method:'POST'});status.textContent='Snapshot requested. Check the private repository Actions tab for completion.'}
   catch(e){status.textContent=e.message||'Could not start the private snapshot.'}
   finally{send.disabled=false}
 });
 tools.append(copy,share,md,csvBtn,send);
 function enabled(on){for(const b of [copy,share,md,csvBtn])b.disabled=!on}
 enabled(false);
 async function load(){
   const id=++serial;loaded=true;report='';daily='';preview.value='';enabled(false);refresh.disabled=true;status.textContent='Loading authenticated measurements…';
   const days=Number(period.value);
   const result=await Promise.allSettled(['/api/ops/insights?days='+days,'/api/ops/overview','/api/ops/services'].map(p=>W6Auth.request(p)));
   if(id!==serial)return;
   refresh.disabled=false;
   if(result[0].status!=='fulfilled'){status.textContent='Report unavailable. Check your session and try again.';return}
   const d=result[0].value,ops=result[1].status==='fulfilled'?result[1].value:null,services=result[2].status==='fulfilled'?result[2].value:null;
   report=markdown(d,ops,services,days);daily=csv(d);preview.value=report;enabled(true);
   status.textContent='Report ready · '+days+' days · '+new Date().toLocaleTimeString('en-ZA',{timeZone:'Africa/Johannesburg'})+' SAST'+(!ops||!services?' · Some platform data unavailable.':'');
 }
 period.onchange=load;
 window.addEventListener('w6-command-view',e=>{if(e.detail==='exports'&&!loaded)load()});
 if(!host.hidden)load();
}
window.W6ReportExport={mount};
})();