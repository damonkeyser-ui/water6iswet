(function(){
  const root=document.getElementById('server-overview');
  if(!root||root.querySelector('#insight-studio'))return;
  const style=document.createElement('style');
  style.textContent=
  '#insight-studio{--is-line:#243028;--is-bg:#0d1612;--is-muted:#8fa894;--is-green:#22c55e;--is-blue:#58b5ed;color:#e8f0e9;min-width:0;display:grid;gap:12px}'+
  '#insight-studio *{box-sizing:border-box}#insight-studio h2,#insight-studio h3,#insight-studio p{margin:0;color:inherit}'+
  '#insight-studio .is-muted{font-size:12px;line-height:1.5;color:var(--is-muted)}'+
  '#insight-studio .is-panel{background:var(--is-bg);border:1px solid var(--is-line);border-radius:15px;padding:16px;min-width:0}'+
  '#insight-studio .is-head,#insight-studio .is-row{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}'+
  '#insight-studio .is-head h2{font-size:22px;letter-spacing:-.04em}#insight-studio h3{font-size:17px;letter-spacing:-.025em}'+
  '#insight-studio .is-kicker{color:var(--is-green);font-size:10px;letter-spacing:.14em;font-weight:750;margin-bottom:4px}'+
  '#insight-studio .is-controls{display:flex;flex-wrap:wrap;gap:5px}'+
  '#insight-studio button{font-family:inherit;font-size:12px;font-weight:650;color:#c9dbce;background:#121a14;border:1px solid var(--is-line);border-radius:9px;padding:8px 11px;cursor:pointer}'+
  '#insight-studio button[aria-pressed=true],#insight-studio button[aria-selected=true],#insight-studio button:hover{color:#22c55e;background:#14291c;border-color:#365640}'+
  '#insight-studio button:focus-visible,#insight-studio input:focus-visible{outline:2px solid #7ee6a4;outline-offset:2px}'+
  '#insight-studio .is-tabs{border-bottom:1px solid var(--is-line);padding-bottom:10px}'+
  '#insight-studio .is-layout{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(220px,1fr);gap:12px}'+
  '#insight-studio .is-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(140px,100%),1fr));gap:9px}'+
  '#insight-studio .is-tile{border:1px solid var(--is-line);background:linear-gradient(145deg,#121a14,#0d1612);border-radius:12px;padding:12px;min-width:0}'+
  '#insight-studio .is-value{font-size:clamp(23px,4vw,32px);font-weight:750;letter-spacing:-.045em;overflow-wrap:anywhere}'+
  '#insight-studio .is-change{font-size:12px;color:#83e8a7}#insight-studio .is-warn{color:#ff5656}'+
  '#insight-studio .is-chart{margin-top:14px;position:relative}#insight-studio .is-chart svg{width:100%;height:190px;display:block;overflow:visible}'+
  '#insight-studio .is-axis{display:flex;justify-content:space-between;font-size:10px;color:var(--is-muted)}'+
  '#insight-studio input[type=range]{width:100%;accent-color:var(--is-green);margin:7px 0}'+
  '#insight-studio .is-read{color:#22c55e;font-size:12px;min-height:20px}'+
  '#insight-studio .is-list{display:grid;gap:9px;margin-top:12px}#insight-studio .is-listrow{border-bottom:1px solid var(--is-line);padding-bottom:8px}'+
  '#insight-studio .is-track{height:7px;background:#243028;border-radius:8px;overflow:hidden;margin-top:5px}#insight-studio .is-track i{display:block;height:100%;background:var(--is-green);border-radius:8px}'+
  '#insight-studio .is-feed{max-height:330px;overflow:auto;display:grid;gap:0}#insight-studio .is-feedrow{display:flex;align-items:center;gap:9px;border-bottom:1px solid var(--is-line);padding:9px 0}'+
  '#insight-studio .is-badge{display:grid;place-items:center;background:#14291c;color:#22c55e;border-radius:9px;width:29px;height:29px;flex:none;font-size:13px;font-weight:700}'+
  '#insight-studio .is-alert{border-left:3px solid var(--is-green)}#insight-studio .is-alert.warn{border-left-color:#ef4444}'+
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
    '#insight-studio .is-sub-nav button[aria-pressed=true]{background:#14291c;border-color:#365640}'+
    '#insight-studio button.is-tile{display:flex;flex-direction:column;align-items:flex-start;text-align:left;gap:5px;padding:14px;background:linear-gradient(145deg,#121a14,#0d1612);border:1px solid var(--is-line);border-radius:13px;color:#e8f0e9;min-width:0;line-height:1.35}'+
    '#insight-studio button.is-tile:hover,#insight-studio .is-rank-button:hover,#insight-studio .is-queue-row:hover{border-color:#365640;background:#14291c}'+
    '#insight-studio .is-tile-label{font-size:13px;font-weight:650;color:#c9dbce}#insight-studio .is-value{display:block}'+
    '#insight-studio .is-tile-hint{font-size:11px;color:#22c55e;font-weight:600;margin-top:2px}'+
    '#insight-studio .is-panel{display:grid;align-content:start;gap:8px}#insight-studio .is-layout{align-items:start}'+
    '#insight-studio button.is-action-row,#insight-studio button.is-rank-button,#insight-studio button.is-queue-row{width:100%;display:grid;text-align:left;gap:6px;background:#121a14;border:1px solid var(--is-line);padding:10px 12px;min-width:0}'+
    '#insight-studio button.is-action-row{grid-template-columns:1fr auto;align-items:center}'+
    '#insight-studio .is-rank-button .is-track{display:block}#insight-studio .is-list{gap:6px}'+
    '#insight-studio .is-queue-controls input,#insight-studio .is-queue-controls select{font:inherit;color:#e8f0e9;background:#121a14;border:1px solid var(--is-line);border-radius:8px;padding:9px;min-width:0;max-width:100%}'+
    '#insight-studio .is-queue-controls input{flex:1 1 170px}#insight-studio .is-queue-list{display:grid;gap:6px}'+
    '#insight-studio button.is-queue-row{grid-template-columns:minmax(0,1fr) auto;align-items:center}'+
    '#insight-studio .is-queue-row>span:first-child{display:grid;gap:3px;overflow-wrap:anywhere}'+
    '#insight-studio .is-tags{display:flex;flex-wrap:wrap;gap:4px;justify-content:flex-end}#insight-studio .is-tag{background:#14291c;border-radius:12px;padding:3px 7px;font-size:10px;color:#22c55e}'+
    '#insight-studio .is-queue-pager{justify-content:space-between}#insight-studio button:disabled{opacity:.45;cursor:default}'+
    '#insight-studio .is-detail{position:fixed;inset:0;margin:auto;width:min(560px,calc(100% - 24px));max-height:calc(100dvh - 24px);overflow:auto;background:#0d1612;color:#e8f0e9;border:1px solid #365640;border-radius:16px;padding:18px;font-family:inherit;box-shadow:0 18px 70px #0008}'+
    '#insight-studio .is-detail::backdrop{background:#060d09bb}#insight-studio .is-detail-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}'+
    '#insight-studio .is-detail-controls{flex-wrap:nowrap}#insight-studio .is-detail-controls input{flex:1;min-width:30px}'+
    '#insight-studio .is-detail .is-chart svg{height:150px}'+
    '@media(max-width:850px){#insight-studio .is-main-nav{grid-template-columns:repeat(3,minmax(0,1fr))}}'+
    '@media(max-width:480px){#insight-studio .is-main-nav{grid-template-columns:repeat(2,minmax(0,1fr))}#insight-studio .is-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}#insight-studio button.is-tile{padding:10px}#insight-studio button.is-queue-row{grid-template-columns:1fr}#insight-studio .is-tags{justify-content:flex-start}}';

  style.textContent+='#insight-studio .is-table-wrap{overflow:auto;max-height:440px}#insight-studio .is-data-table{width:100%;border-collapse:collapse;text-align:left;font-size:13px}#insight-studio .is-data-table th,#insight-studio .is-data-table td{padding:9px;border-bottom:1px solid var(--is-line)}#insight-studio .is-data-table th{position:sticky;top:0;background:#121a14;color:var(--is-muted)}';
  style.textContent+="\n  #insight-studio{--is-line:#243028;--is-bg:#0d1612;--is-muted:#8fa894;--is-green:#22c55e;--is-blue:#2563eb;font-family:system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif;color:#e8f0e9;gap:12px}\n  #insight-studio .is-head{gap:12px;align-items:center}\n  #insight-studio .is-workspace{display:grid;grid-template-columns:210px minmax(0,1fr);align-items:start;gap:16px}\n  #insight-studio .is-nav-menu{position:sticky;top:8px;max-height:calc(100dvh - 16px);overflow:auto;background:#0d1612;border:1px solid #243028;border-radius:12px;padding:10px;scrollbar-color:#365640 #0d1612;min-width:0}\n  #insight-studio .is-nav-menu summary{display:none}\n  #insight-studio .is-nav-search{display:grid;gap:4px;color:#8fa894;font-size:11px;padding:3px 3px 9px}\n  #insight-studio .is-nav-search input,#insight-studio .is-compare-body select,#insight-studio .is-panel>select{width:100%;font:inherit;color:#e8f0e9;background:#121a14;border:1px solid #243028;border-radius:8px;padding:8px;min-width:0}\n  #insight-studio .is-tabs{display:grid;gap:10px;border:0;padding:0}\n  #insight-studio .is-nav-group{display:grid;gap:3px;min-width:0}\n  #insight-studio .is-nav-label{font-size:10px;font-weight:750;letter-spacing:.08em;text-transform:uppercase;color:#8fa894;padding:7px 6px 3px}\n  #insight-studio .is-nav-button{display:flex;align-items:center;justify-content:flex-start;gap:8px;text-align:left;width:100%;padding:7px 8px;border:1px solid transparent;background:transparent;color:#8fa894;line-height:1.35;font-size:13px;border-radius:8px}\n  #insight-studio .is-nav-button[aria-current=page]{color:#22c55e;background:rgba(34,197,94,.14);border-color:#365640}\n  #insight-studio .is-nav-button:hover{background:#121a14;color:#e8f0e9}\n  #insight-studio .is-nav-icon{display:grid;place-items:center;width:22px;height:22px;flex:0 0 22px;font-size:16px;line-height:1}\n  #insight-studio .is-main{min-width:0;display:grid;gap:12px;container-type:inline-size}\n  #insight-studio .is-section-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;border-bottom:1px solid #243028;padding:0 0 10px}\n  #insight-studio .is-section-head h3{font-size:clamp(19px,2.6vw,25px);line-height:1.25;color:#e8f0e9;outline:none}\n  #insight-studio #is-content,#insight-studio #is-platform{display:grid;gap:12px;min-width:0}\n  #insight-studio [hidden]{display:none!important}\n  #insight-studio .is-layout{grid-template-columns:minmax(0,1.65fr) minmax(0,1fr);gap:12px}\n  #insight-studio .is-panel,#insight-studio .is-tile,#insight-studio button.is-tile{background:#0d1612;border:1px solid #243028;border-radius:12px;color:#e8f0e9}\n  #insight-studio .is-panel{padding:14px;display:grid;gap:8px}\n  #insight-studio .is-tile-label,#insight-studio .is-muted,#insight-studio .is-axis{color:#8fa894}\n  #insight-studio .is-value{color:#e8f0e9;line-height:1.2;letter-spacing:-.035em}\n  #insight-studio button:not(.is-nav-button){font-family:inherit}\n  #insight-studio button[aria-pressed=true],#insight-studio button[aria-selected=true]{color:#22c55e;background:rgba(34,197,94,.14);border-color:#365640}\n  #insight-studio button.is-tile[aria-pressed=true]{background:#0d1612}\n  #insight-studio .is-read,#insight-studio .is-tile-hint,#insight-studio .is-kicker{color:#22c55e}\n  #insight-studio .is-track{background:#243028}\n  #insight-studio .is-track i{background:#22c55e}\n  #insight-studio .is-compare-body{display:grid;gap:12px}\n  #insight-studio .is-compare-row{display:grid;gap:4px}\n  #insight-studio .is-explore{display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:7px}\n  #insight-studio .is-detail{background:#0d1612;border-color:#365640;color:#e8f0e9}\n  #insight-studio .is-queue-controls input,#insight-studio .is-queue-controls select,#insight-studio .is-data-table th{background:#121a14;color:#e8f0e9;border-color:#243028}\n  @container (max-width:620px){#insight-studio .is-layout{grid-template-columns:1fr}#insight-studio .is-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}}\n  @media(max-width:900px){\n    #insight-studio .is-workspace{grid-template-columns:1fr;gap:10px}\n    #insight-studio .is-nav-menu{position:static;max-height:none;padding:8px 10px}\n    #insight-studio .is-nav-menu summary{display:block;cursor:pointer;color:#e8f0e9;font-size:14px;font-weight:650;padding:3px}\n    #insight-studio .is-nav-menu[open] .is-tabs{max-height:48dvh;overflow:auto}\n    #insight-studio .is-nav-menu[open] .is-nav-search{margin-top:8px}\n    #insight-studio .is-layout{grid-template-columns:1fr}\n  }\n  @media(max-width:480px){\n    #insight-studio .is-tiles{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}\n    #insight-studio button.is-tile{padding:10px;overflow-wrap:anywhere}\n    #insight-studio .is-panel{padding:11px}\n    #insight-studio .is-section-head button{padding:6px 8px}\n  }";
  document.head.append(style);
  const navigationStyle=document.createElement('style');
  navigationStyle.textContent=`
    .master-shell #insight-studio button:not(.is-tile):not(.is-rank-button):not(.is-queue-row):not(.is-action-row){background:#111914;color:#c4d4c8;border:0;box-shadow:none}
    .master-shell #insight-studio button:not(.is-tile):hover{background:#1a2a1e;color:#e8f0e9;box-shadow:none}
    .master-shell #insight-studio button[aria-pressed=true],.master-shell #insight-studio button[aria-current=page],.master-shell #insight-studio button[aria-selected=true]{background:#22c55e;color:#052e16;border:0;box-shadow:none}
    .master-shell #insight-studio button:focus-visible,.master-shell #insight-studio input:focus-visible{outline:2px solid #22c55e;outline-offset:2px}
  `;
  navigationStyle.textContent+=`
    .master-shell #insight-studio #is-section-title:focus,.master-shell #insight-studio #is-content:focus{outline:none!important;box-shadow:none!important}
    .master-shell #insight-studio input[type=range]{accent-color:#22c55e;appearance:none;background:#244832;height:7px;border:0;border-radius:8px}
    .master-shell #insight-studio input[type=range]::-webkit-slider-thumb{appearance:none;width:18px;height:18px;border:0;border-radius:50%;background:#22c55e}
    .master-shell #insight-studio input[type=range]::-moz-range-thumb{width:18px;height:18px;border:0;border-radius:50%;background:#22c55e}
    .master-shell #insight-studio .is-detail button:focus-visible{outline:2px solid #22c55e;outline-offset:2px}
  `;
  navigationStyle.textContent+=`
    .master-shell :is(section,article,div,h1,h2,h3,h4,p,svg):focus{outline:none!important;box-shadow:none!important}
    .master-shell #insight-studio .is-alert{border:1px solid #2a3c31;background:#111b15;border-radius:14px}
    .master-shell #insight-studio .is-alert.warn{border-color:#a52830;background:#281216}
    .master-shell #insight-studio .is-alert.warn .is-attention-title{color:#ff4545}
    .master-shell #insight-studio .is-alert:not(.warn) .is-attention-title{color:#4ade80}
    .master-shell #insight-studio .is-attention-list{display:grid;gap:9px}
    .master-shell #insight-studio .is-issue,.master-shell #insight-studio .is-issue.warning{display:grid;gap:3px;padding:12px;border:1px solid #643438;border-radius:10px;background:#301b1e;color:#ffd4d4;overflow-wrap:anywhere}
    .master-shell #insight-studio .is-issue strong{color:#ff5050}
    .master-shell #insight-studio .is-issue p{font-size:13px;line-height:1.5}
    .master-shell #insight-studio button{touch-action:manipulation;cursor:pointer;min-height:42px}
    .master-shell #insight-studio button:focus-visible,.master-shell #insight-studio input:focus-visible{outline:2px solid #4ade80!important;outline-offset:2px}
    .master-shell #insight-studio svg [tabindex]:focus{outline:none;stroke:#4ade80;stroke-width:2}
    .master-shell #insight-studio .is-tiles>.is-tile{border:1px solid #2a3c31;background:linear-gradient(145deg,#16211a,#101813)}
    .master-shell #insight-studio .is-tiles>.is-tile .is-tile-hint{color:#4ade80}
    .master-shell #insight-studio .is-rank-button{display:grid;gap:7px;width:100%;text-align:left}
    .master-shell #insight-studio .is-attention-link{justify-self:start}
    .master-shell #insight-studio :is(button,select,summary){touch-action:manipulation}
    .master-shell #insight-studio :is(select,summary):focus-visible{outline:2px solid #4ade80;outline-offset:2px}
    .master-shell #insight-studio :is(section,article,div,h1,h2,h3,p,svg):focus-visible{outline:none!important}
    .master-shell #insight-studio .is-tiles>.is-tile:hover{background:#1b2b20}
  `;
  document.head.append(navigationStyle);
  const detailStyle=document.createElement('style');detailStyle.textContent=`
    .w6-insight-dialog{box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(560px,calc(100% - 24px));max-height:calc(100dvh - 24px);overflow:auto;overscroll-behavior:contain;color-scheme:dark!important;background:#0d1612!important;color:#e8f0e9!important;-webkit-text-fill-color:currentColor!important;border:1px solid #365640!important;border-radius:16px;padding:18px;font:14px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif!important;box-shadow:0 18px 70px #0008}
    .w6-insight-dialog :is(h3,p,span,div){font-family:inherit;-webkit-text-fill-color:currentColor}
    .w6-insight-dialog .is-detail-controls{display:flex;align-items:center;gap:8px;margin:10px 0}
    .w6-insight-dialog .is-chart{margin:12px 0}
    .w6-insight-dialog button{color:#b6efbf!important;-webkit-text-fill-color:currentColor!important;background:#142119!important}
    .w6-insight-dialog button:focus-visible{outline:2px solid #4ade80;outline-offset:2px}
    .w6-insight-dialog input[type=range]{accent-color:#22c55e!important;background:transparent;border:0;padding:4px}
    .w6-insight-dialog .is-read{color:#4ade80;font-weight:600}
    .w6-insight-dialog::backdrop{background:#060d09bb}
    .w6-insight-dialog .is-detail-head,.w6-insight-dialog .is-detail-controls,.w6-insight-dialog .is-queue-row{display:flex;align-items:center;justify-content:space-between;gap:10px}
    .w6-insight-dialog h3{font-size:19px;margin:0}.w6-insight-dialog p{margin:8px 0}.w6-insight-dialog .is-muted{color:#9bb0a0;font-size:13px}
    .w6-insight-dialog .is-kicker,.w6-insight-dialog .is-read{color:#4ade80}.w6-insight-dialog .is-kicker{font-size:10px;letter-spacing:.12em;font-weight:700}
    .w6-insight-dialog .is-value{font-size:28px;font-weight:750;margin:8px 0}
    .w6-insight-dialog button,.w6-insight-dialog input{font:inherit;color:inherit;background:#142119;border:1px solid #304237;border-radius:8px;padding:8px 10px}
    .w6-insight-dialog button{cursor:pointer}.w6-insight-dialog button:disabled{opacity:.45;cursor:default}
    .w6-insight-dialog .is-chart svg{width:100%;height:150px}.w6-insight-dialog input[type=range]{flex:1;min-width:0;accent-color:#22c55e}
    .w6-insight-dialog input[type=search]{width:100%;box-sizing:border-box;margin:8px 0}
    .w6-insight-dialog .is-quality-detail-list{display:grid;gap:6px;margin:8px 0}
    .w6-insight-dialog .is-queue-row{text-align:left;width:100%;flex-wrap:wrap}.w6-insight-dialog .is-queue-row span{display:block}
    .w6-insight-dialog .is-tag{font-size:11px;color:#86efac}
  `;document.head.append(detailStyle);
  const host=document.createElement('section');host.id='insight-studio';
  host.innerHTML='<div class="is-head"><div><div class="is-kicker">ANALYTICS STUDIO</div><h2>Site intelligence</h2><p class="is-muted" id="is-status" role="status">Loading insights...</p></div><div class="is-controls" id="is-period" aria-label="Date range"></div></div>'+
  '<div class="is-panel is-alert" id="is-signals" role="region" aria-label="Platform alerts"></div>'+
  '<div class="is-workspace"><details class="is-nav-menu" id="is-nav-menu" open><summary>🧭 Sections <span id="is-nav-current"></span></summary><label class="is-nav-search"><span>Find a section</span><input id="is-nav-search" type="search" placeholder="Search sections"></label><nav class="is-tabs" id="is-tabs" aria-label="Analytics sections"></nav><p id="is-nav-empty" class="is-muted" hidden>No matching sections.</p></details>'+
  '<div class="is-main"><div class="is-section-head"><h3 id="is-section-title"></h3><button type="button" id="is-pin">☆ Pin section</button></div><div id="is-content"></div><div id="is-platform" hidden></div></div></div>'+
  '<div class="is-row"><p class="is-muted">Aggregate reports contain no account identities.</p><button type="button" id="is-export">Download CSV</button></div>';
  const platformHead=root.querySelector('.ph-head');
  platformHead.after(host);
  const refreshButton=platformHead.querySelector('#ph-refresh');
  if(refreshButton){
    const controls=document.createElement('div');controls.className='is-controls';
    host.querySelector('#is-period').before(controls);
    controls.append(host.querySelector('#is-period'),refreshButton);
  }
  platformHead.hidden=true;
  platformHead.style.display='none';
  const platformDetails=root.querySelector('.ph-details');
  if(platformDetails){platformDetails.open=true;document.getElementById('is-platform').append(platformDetails)}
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
    {id:'overview',icon:'🏠',name:'Overview',views:[['overview','Summary'],['compare','Period comparisons'],['explorer','Daily data explorer']]},
    {id:'people',icon:'👥',name:'People',views:[['audience','Audience'],['funnel','Conversion'],['devices','Devices']]},
    {id:'map',icon:'🗺️',name:'Map',views:[['map','Activity'],['discovery','Discovery'],['engagement','Engagement'],['geography','Heatmap']]},
    {id:'business',icon:'💼',name:'Business',views:[['business','B-Leaf'],['revenue','Revenue']]},
    {id:'ops',icon:'🛡️',name:'Operations',views:[['platform','Platform health'],['operations','Operations'],['reliability','Reliability'],['security','Security'],['live','Live feed']]},
    {id:'support',icon:'🛠️',name:'Manage',views:[['support','Support'],['quality','Data quality'],['reports','Reports']]}
  ];
  function groupFor(id){return groups.find(g=>g.views.some(v=>v[0]===id))||groups[0]}
  if(window.__w6InsightView&&groups.some(g=>g.views.some(v=>v[0]===window.__w6InsightView))){tab=window.__w6InsightView;delete window.__w6InsightView}
  const viewIcons={overview:'🏠',compare:'📊',explorer:'🗂️',audience:'👥',funnel:'🔄',devices:'📱',map:'🗺️',discovery:'🔎',engagement:'⭐',geography:'🌍',business:'🌿',revenue:'💳',platform:'🖥️',operations:'⚙️',reliability:'🛡️',security:'🔐',live:'📡',support:'💬',quality:'📋',reports:'📑'};
  let pins=[];try{pins=JSON.parse(localStorage.getItem('w6_insight_pins')||'[]');if(!Array.isArray(pins))pins=[]}catch{}
  style.textContent+='#insight-studio button.is-tile .is-tile-hint,#insight-studio button.is-tile:active .is-tile-hint,#insight-studio button.is-tile:focus .is-tile-hint{color:#4ade80!important}#insight-studio button.is-tile:active,#insight-studio button.is-tile:focus{background:#14291c;color:#e8f0e9}#insight-studio button.is-tile:focus:not(:focus-visible){outline:none}';
  const compact=window.matchMedia('(max-width: 760px)');
  function selectView(id,focus=false){
    tab=id;metric=id==='map'?'actions':id==='security'?'loginRejected':id==='business'?'bleaf':'registrations';
    controls();render();if(compact.matches)$('nav-menu').open=false;
    document.dispatchEvent(new CustomEvent('w6-insight-view',{detail:id}));
    if(focus)document.querySelector('#insight-studio #tabs button[aria-current="page"]')?.focus({preventScroll:true});
  }
  window.w6SelectInsight=id=>{if(groups.some(g=>g.views.some(v=>v[0]===id)))selectView(id,false)};
  $('section-title').tabIndex=-1;
  function setMenu(){ $('nav-menu').open=!compact.matches; }
  setMenu();compact.addEventListener('change',setMenu);
  function navButton(parent,icon,label,selected,fn){
    const b=el('button','is-nav-button');b.type='button';b.setAttribute('aria-pressed',String(selected));
    const i=el('span','is-nav-icon',icon);i.setAttribute('aria-hidden','true');b.append(i,el('span','',label));b.onclick=fn;parent.append(b);
  }
  function controls(){
    $('period').replaceChildren();for(const n of [1,7,30,90])button($('period'),n===1?'Today':n+' days',n===period,()=>{period=n;data=null;controls();render();load()});
    const nav=$('tabs'),group=groupFor(tab);nav.replaceChildren();
    const add=(parent,id,label)=>{const b=el('button','is-nav-button');b.type='button';
      if(id===tab)b.setAttribute('aria-current','page');
      const icon=el('span','is-nav-icon',viewIcons[id]||'•');icon.setAttribute('aria-hidden','true');
      b.dataset.section=label.toLowerCase();b.append(icon,el('span','',label));b.onclick=()=>selectView(id,true);parent.append(b)};
    const valid=pins.filter(id=>groups.some(g=>g.views.some(v=>v[0]===id)));
    if(valid.length){const section=el('div','is-nav-group');section.append(el('p','is-nav-label','Pinned'));
      for(const id of valid){const v=groupFor(id).views.find(v=>v[0]===id);add(section,id,v[1])}nav.append(section)}
    for(const g of groups){const section=el('div','is-nav-group'),label=el('p','is-nav-label',g.icon+' '+g.name);section.append(label);
      for(const [id,name] of g.views)add(section,id,name);nav.append(section)}
    const name=group.views.find(v=>v[0]===tab)?.[1]||'Summary';
    $('nav-current').textContent=' · '+name;$('section-title').textContent=(viewIcons[tab]||'')+' '+name;
    $('pin').textContent=pins.includes(tab)?'★ Pinned':'☆ Pin section';$('pin').setAttribute('aria-pressed',String(pins.includes(tab)));filterNav();
  }
  function filterNav(){
    const q=$('nav-search').value.trim().toLowerCase();let count=0;
    for(const group of $('tabs').children){let matches=0;for(const b of group.querySelectorAll('button')){
      const visible=!q||(group.firstElementChild?.textContent+' '+b.dataset.section).toLowerCase().includes(q);
      b.hidden=!visible;if(visible){matches++;count++}
    }group.hidden=!matches}
    $('nav-empty').hidden=count>0;
  }
  $('nav-search').addEventListener('input',filterNav);
  $('pin').onclick=()=>{pins=pins.includes(tab)?pins.filter(x=>x!==tab):[...pins,tab];try{localStorage.setItem('w6_insight_pins',JSON.stringify(pins))}catch{}controls()};
  function panel(title,sub){const p=el('section','is-panel');p.append(el('h3','',title),el('p','is-muted',sub));return p}
  function layout(){return el('div','is-layout')}
  function tile(label,value,detail){
    const t=el('button','is-tile');t.type='button';t.setAttribute('aria-label','Inspect '+label);
    t.append(el('span','is-tile-label',label),el('span','is-value',value),el('span','is-muted',detail),el('span','is-tile-hint','View details ↗'));
    t.onclick=()=>{
      const filters={'Map listings':'All','Missing address':'Address','Missing coordinates':'Coordinates','No contact':'Contact','Possible duplicates':'Possible duplicate'};
      if(label in filters){showQualityDetail(label,value,filters[label]);return}
      showDetail(label,value,detail)
    };return t;
  }
  function change(current,previous){if(!previous)return current?'No prior activity':'No activity in either period';const pct=(current-previous)/previous*100;return (pct>=0?'+':'')+pct.toFixed(1)+'% vs previous period'}
  function chart(p,keys){
    if(!keys.includes(metric))metric=keys[0];
    const controls=el('div','is-controls');for(const k of keys)button(controls,labels[k],k===metric,()=>{const current=document.activeElement;metric=k;render();if(current?.tagName==='BUTTON'){const next=[...$('content').querySelectorAll('.is-controls button')].find(b=>b.textContent===labels[k]);next?.focus({preventScroll:true})}});p.append(controls);
    const rows=data.series,values=rows.map(r=>Number(r[metric])||0),max=Math.max(1,...values),w=600,h=170,pad=12;
    const x=i=>pad+i*(w-2*pad)/Math.max(1,rows.length-1),y=v=>h-pad-v/max*(h-2*pad);
    const wrap=el('div','is-chart'),s=svg('svg',{viewBox:'0 0 '+w+' '+h,preserveAspectRatio:'none',role:'img','aria-label':labels[metric]+' over selected period'});
    const defs=svg('defs',{}),g=svg('linearGradient',{id:'is-chart-fill',x1:'0',x2:'0',y1:'0',y2:'1'});g.append(svg('stop',{offset:'0%','stop-color':'#22c55e','stop-opacity':'.36'}),svg('stop',{offset:'100%','stop-color':'#22c55e','stop-opacity':'.02'}));defs.append(g);s.append(defs);
    for(let i=0;i<5;i++){const yy=pad+i*(h-2*pad)/4;s.append(svg('line',{x1:pad,x2:w-pad,y1:yy,y2:yy,stroke:'#243028','vector-effect':'non-scaling-stroke'}))}
    const line=values.map((v,i)=>(i?'L':'M')+x(i)+','+y(v)).join(' ');
    if(rows.length>1){s.append(svg('path',{d:line+' L'+x(rows.length-1)+','+(h-pad)+' L'+x(0)+','+(h-pad)+' Z',fill:'url(#is-chart-fill)'}),svg('path',{d:line,fill:'none',stroke:'#22c55e','stroke-width':2.5,'vector-effect':'non-scaling-stroke','stroke-linecap':'round','stroke-linejoin':'round'}))}
    const dot=svg('circle',{r:4,fill:'#22c55e',stroke:'#0d1612','stroke-width':2});s.append(dot);wrap.append(s);p.append(wrap);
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
    const b=data.advanced?.billing;
    const p=panel('Subscription activity','App-recorded subscription transitions');
    if(b){
      const cards=el('div','is-tiles');
      cards.append(tile('Activated',fmt(b.activated),'Observed activations'),tile('Canceled',fmt(b.canceled),'Observed cancellations'),
        tile('Cancellation ratio',b.churnPercent==null?'--':b.churnPercent+'%',b.baseline==null?'No starting sample':fmt(b.baseline)+' active at first daily sample'));
      p.append(cards,el('p','is-muted','The ratio uses the first sampled active count on the starting day and can include newly activated subscriptions.'));
    }else p.append(el('p','is-muted','Subscription activity is unavailable.'));
    content.append(p);
    const provider=panel('Revenue reporting','Stitch integration');
    provider.append(el('p','is-muted','Recurring billing and provider revenue reporting are on hold until Stitch is connected and verified.'));
    content.append(provider);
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
  let provinceMetric='active';
  function provincePanel(){
    const p=panel('🇿🇦 Province insights','Optional profile selections · selected period · signed-in accounts');
    const rows=data?.provinceAnalytics;
    if(!Array.isArray(rows)){p.append(el('p','is-muted','Province analytics are awaiting the backend update.'));return p}
    const controls=el('div','is-controls');
    for(const [key,label] of [['active','Active accounts'],['signups','New signups'],['accounts','All accounts']])
      button(controls,label,provinceMetric===key,()=>{provinceMetric=key;render()});
    p.append(controls);
    const max=Math.max(1,...rows.map(r=>r[provinceMetric]||0));
    for(const r of [...rows].sort((a,b)=>b[provinceMetric]-a[provinceMetric]||a.name.localeCompare(b.name))){
      const row=el('button','is-rank-button');row.type='button';
      const head=el('span','is-row');head.append(el('strong','',r.name),el('span','is-read',fmt(r[provinceMetric])));
      const track=el('span','is-track'),fill=el('i');fill.style.width=(r[provinceMetric]/max*100)+'%';track.append(fill);row.append(head,track);
      row.onclick=()=>showDetail(r.name,fmt(r[provinceMetric]),fmt(r.signups)+' new signups · '+fmt(r.active)+' active accounts · '+fmt(r.accounts)+' total accounts. Based on current optional profile choices.',[]);
      p.append(row);
    }
    p.append(el('p','is-muted','Province is self-reported and may change. Accounts without a selection appear under Not specified. Activity uses signed-in daily check-ins; history is available for up to 90 days.'));
    return p;
  }
  function geography(content){
    content.append(provincePanel());
    const p=panel('Map activity heatmap','Half-degree grid of listing locations with at least 3 actions. No visitor location is collected.');
    const controls=el('div','is-controls');for(const r of ['South Africa','United Kingdom'])button(controls,r,r===heatRegion,()=>{heatRegion=r;render()});p.append(controls);
    const cells=(data.advanced?.heatmap||[]).filter(c=>c.region===heatRegion);
    const bounds=heatRegion==='South Africa'?{lat0:-36,lat1:-21,lng0:16,lng1:33}:{lat0:49,lat1:60,lng0:-9,lng1:2.5};
    const w=600,h=260,pad=22,scaleX=v=>pad+(v-bounds.lng0)/(bounds.lng1-bounds.lng0)*(w-2*pad),scaleY=v=>h-pad-(v-bounds.lat0)/(bounds.lat1-bounds.lat0)*(h-2*pad);
    const chart=svg('svg',{viewBox:'0 0 '+w+' '+h,role:'img','aria-label':heatRegion+' listing activity grid'}),wrap=el('div','is-chart');wrap.append(chart);p.append(wrap);
    for(let i=0;i<=5;i++){
      const x=pad+i*(w-2*pad)/5,y=pad+i*(h-2*pad)/5;
      chart.append(svg('line',{x1:x,x2:x,y1:pad,y2:h-pad,stroke:'#243028'}),svg('line',{x1:pad,x2:w-pad,y1:y,y2:y,stroke:'#243028'}));
    }
    const max=Math.max(1,...cells.map(c=>c.actions)),read=el('p','is-read',cells.length?'Select a cell to inspect activity.':'No cells meet the minimum activity threshold.');
    for(const c of cells){
      const rect=svg('rect',{x:scaleX(c.lng),y:scaleY(c.lat+.5),width:Math.max(1,scaleX(c.lng+.5)-scaleX(c.lng)-1),height:Math.max(1,scaleY(c.lat)-scaleY(c.lat+.5)-1),rx:2,fill:'#22c55e','fill-opacity':.2+.8*c.actions/max,tabindex:0,role:'button'});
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
    const open=el('button','','🖥️ View platform health & services');open.type='button';open.onclick=()=>selectView('platform',true);content.append(open);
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
    const host=$('signals');host.replaceChildren();
    const ops=root.w6PlatformData,services=root.w6ServiceData?.services||[],issues=[],seen=new Set();
    const add=(title,detail,kind='critical')=>{const key=title+'|'+detail;if(!seen.has(key)){seen.add(key);issues.push({title,detail,kind})}};
    for(const reason of ops?.reasons||[])add('Platform health',reason+' Review Platform health for measurements.');
    for(const alert of data?.advanced?.alerts?.open||[])add(alert.key,alert.detail);
    if(data?.totals?.loginLimited>0)add('Sign-in rate limits','Rate-limited sign-ins were recorded in this period. Review security activity.','warning');
    const advice={Cloudflare:'Configure a scoped analytics token and account or zone ID.',Bird:'Verify the sender domain and check the email API key.',Render:'Review deployment and instance health.'};
    for(const service of services){
      if(service.state==='unavailable'||service.state==='not configured')
        add(service.name+' · '+service.state,advice[service.name]||service.detail||'Review provider configuration.',service.state==='unavailable'?'critical':'warning');
    }
    if(ops?.requests60m>=30&&ops?.p95Ms>750)add('Response time','Review slow endpoints and dependencies before considering an upgrade.','warning');
    if(ops?.memoryPercent>=80)add('Memory capacity','Review sustained memory use and the instance limit.','warning');
    const heading=el('div','is-row');heading.append(el('strong','is-attention-title',issues.length?'🚨 Attention needed':ops?'✅ No current alerts':'⏳ Checking platform signals'),
      el('span','is-muted',services.length?services.filter(s=>s.state==='available').length+' / '+services.length+' providers available':'Provider checks pending'));
    host.append(heading);host.classList.toggle('warn',issues.length>0);
    if(issues.length){
      const list=el('div','is-attention-list');
      for(const issue of issues){const row=el('div','is-issue '+issue.kind);row.append(el('strong','',issue.title),el('p','',issue.detail));list.append(row)}
      host.append(list);
    }else if(ops)host.append(el('p','is-muted','No recorded threshold warnings in the latest process measurements.'));
    const next=el('button','is-attention-link','🖥️ Open platform health');next.type='button';next.onclick=()=>selectView('platform');host.append(next);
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
      for(const [k,color] of [['many','#22c55e'],['few','#58b5ed'],['zero','#f3ad70']]){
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
    const q=data.experience?.quality;if(!q){const p=panel('Data quality unavailable','The server did not return listing quality data.');
      const retry=el('button','','Retry');retry.type='button';retry.onclick=load;p.append(retry);content.append(p);return}
    const tiles=el('div','is-tiles');
    tiles.append(tile('Map listings',fmt(q.total),'Current full map'),tile('Missing address',fmt(q.missingAddress),'Needs review'),tile('Missing coordinates',fmt(q.missingCoordinates),'Needs review'),tile('No contact',fmt(q.missingContact),'No phone or website'),tile('Possible duplicates',fmt(q.duplicateNames),'Same name and city'));content.append(tiles);
    const p=panel('Listing review queue','Search, compare and edit listings. Removed listings can be restored.');
    const manage=el('button','','Manage all listings');manage.type='button';manage.onclick=()=>window.W6ListingEditor?.search();p.append(manage);
    const discover=el('button','','🔎 Search new stores');discover.type='button';discover.onclick=()=>window.W6StoreDiscovery?.open();p.append(discover);
    const controls=el('div','is-queue-controls'),search=el('input'),filter=el('select'),sort=el('select');
    search.type='search';search.placeholder='Search name, city or ID';search.value=qualityQuery;search.setAttribute('aria-label','Search review queue');
    filter.setAttribute('aria-label','Filter issue');for(const v of ['All','Address','Coordinates','Contact','Possible duplicate']){const o=el('option','',v);o.value=v;filter.append(o)}filter.value=qualityIssue;
    sort.setAttribute('aria-label','Sort review queue');for(const [v,label] of [['name','Name A–Z'],['city','City A–Z'],['issues','Most issues']]){const o=el('option','',label);o.value=v;sort.append(o)}sort.value=qualitySort;
    controls.append(search,filter,sort);p.append(controls);
    const list=el('div','is-queue-list'),pager=el('div','is-queue-pager'),exportBtn=el('button','','Download filtered queue');exportBtn.type='button';
    let filteredRows=[];p.append(list,pager,exportBtn);content.append(p);
    exportBtn.onclick=()=>{
      const cell=v=>{let text=String(v??'');if(['=','+','-','@',String.fromCharCode(9),String.fromCharCode(13)].includes(text[0]))text="'"+text;return '"'+text.replace(/"/g,'""')+'"'};
      const csv=['id,name,city,issues',...filteredRows.map(r=>[r.id,r.name,r.city,r.issues.join('; ')].map(cell).join(','))].join(String.fromCharCode(10));
      const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=el('a');a.href=url;a.download='water6-listing-review.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    };
    function update(){
      const query=qualityQuery.trim().toLowerCase(),rows=(q.review||[]).filter(r=>
        (!query||[r.name,r.city,r.id].join(' ').toLowerCase().includes(query))&&(qualityIssue==='All'||r.issues.includes(qualityIssue)));
      rows.sort((a,b)=>qualitySort==='issues'?b.issues.length-a.issues.length||String(a.name).localeCompare(String(b.name)):
        String(a[qualitySort]||'').localeCompare(String(b[qualitySort]||'')));
      filteredRows=rows;exportBtn.disabled=!rows.length;
      const pages=Math.max(1,Math.ceil(rows.length/12));qualityPage=Math.max(0,Math.min(qualityPage,pages-1));list.replaceChildren();pager.replaceChildren();
      if(!rows.length)list.append(el('p','is-muted','No matching listings.'));
      for(const r of rows.slice(qualityPage*12,qualityPage*12+12)){
        const b=el('button','is-queue-row');b.type='button';const left=el('span'),tags=el('span','is-tags');
        left.append(el('strong','',r.name||'Unnamed listing'),el('span','is-muted',(r.city||'Unknown city')+' · ID '+r.id));
        for(const issue of r.issues)tags.append(el('span','is-tag',issue));b.append(left,tags);
        b.onclick=()=>window.W6ListingEditor?.open(r.id);list.append(b);
      }
      const prev=el('button','','← Previous'),next=el('button','','Next →');prev.type=next.type='button';prev.disabled=qualityPage===0;next.disabled=qualityPage>=pages-1;
      prev.onclick=()=>{qualityPage--;update()};next.onclick=()=>{qualityPage++;update()};
      pager.append(prev,el('span','is-muted','Page '+(qualityPage+1)+' of '+pages+' · '+fmt(rows.length)+' listings'),next);
    }
    search.oninput=()=>{qualityQuery=search.value;qualityPage=0;update()};
    filter.onchange=()=>{qualityIssue=filter.value;qualityPage=0;update()};
    sort.onchange=()=>{qualitySort=sort.value;qualityPage=0;update()};update();
  }
  function showQualityDetail(label,value,issue){
    const previous=document.activeElement,d=el('dialog','is-detail w6-insight-dialog');d.setAttribute('aria-label',label+' details');
    const head=el('div','is-detail-head'),title=el('div'),close=el('button','','Close ✕');close.type='button';
    title.append(el('div','is-kicker','DATA QUALITY'),el('h3','',label));head.append(title,close);
    d.append(head,el('div','is-value',value));
    window.W6DetailGuide?.render(d,label,'','Data quality');
    const input=el('input');input.type='search';input.placeholder='Search name, city or ID';input.setAttribute('aria-label','Search matching listings');
    const list=el('div','is-quality-detail-list'),pager=el('div','is-detail-controls');
    let page=0;let rows=(data?.experience?.quality?.review||[]).filter(r=>issue==='All'||r.issues.includes(issue));
    if(issue==='All'){
      (async()=>{
        try{
          const response=await fetch(window.W6Auth.sitePath('index.html'),{cache:'no-cache'});
          if(!response.ok)throw Error();
          const page=new DOMParser().parseFromString(await response.text(),'text/html');
          const listings=JSON.parse(page.getElementById('w6-stores')?.textContent||'null');
          if(!Array.isArray(listings))throw Error();
          const overrides=await window.W6Auth.request('/api/map/listing-overrides').then(r=>r.overrides||{}).catch(()=>({}));
          const issues=new Map(rows.map(r=>[String(r.id),r.issues]));
          rows=listings.map(r=>({...r,...overrides[r.id]})).filter(r=>!r.removed).map(r=>({
            id:r.id,name:r.name,city:r.city,issues:issues.get(String(r.id))||[]
          }));
          note.textContent='Full map inventory. Select a listing to inspect, edit or remove it.';renderRows();
        }catch{note.textContent='Full inventory unavailable. Showing flagged listings only.'}
      })();
    }
    const note=el('p','is-muted',issue==='All'?'Loading the full listing inventory…':'Select a listing to compare its details with Google and edit or remove it.');
    function renderRows(){
      const query=input.value.trim().toLowerCase(),matches=rows.filter(r=>!query||[r.name,r.city,r.id].join(' ').toLowerCase().includes(query));
      const pages=Math.max(1,Math.ceil(matches.length/10));page=Math.min(page,pages-1);
      list.replaceChildren();pager.replaceChildren();
      if(!matches.length)list.append(el('p','is-muted','No matching review records.'));
      for(const r of matches.slice(page*10,page*10+10)){
        const b=el('button','is-queue-row');b.type='button';
        const left=el('span');left.append(el('strong','',r.name||'Unnamed listing'),el('span','is-muted',[r.city,'ID '+r.id].filter(Boolean).join(' · ')));
        b.append(left,el('span','is-tag',(r.issues.join(', ')||'No flagged issues')+' ↗'));
        b.onclick=()=>{d.close();window.W6ListingEditor.open(r.id)};list.append(b);
      }
      const prev=el('button','','←'),next=el('button','','→');prev.type=next.type='button';
      prev.disabled=page===0;next.disabled=page>=pages-1;prev.onclick=()=>{page--;renderRows()};next.onclick=()=>{page++;renderRows()};
      pager.append(prev,el('span','is-muted',(page+1)+' / '+pages+' · '+fmt(matches.length)+' records'),next);
    }
    input.oninput=()=>{page=0;renderRows()};d.append(note,input,list,pager);
    const all=el('button','','Manage all listings');all.type='button';all.onclick=()=>{d.close();window.W6ListingEditor.search()};d.append(all);
    close.onclick=()=>d.close();d.addEventListener('close',()=>{d.remove();previous?.focus({preventScroll:true})},{once:true});
    d.classList.add('w6-insight-dialog');document.body.append(d);d.showModal();close.focus({preventScroll:true});renderRows();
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
    if(label==='Favourites saved')return ex.map(r=>({date:r.date,value:r.savedAdded}));
    if(label==='Visits marked')return ex.map(r=>({date:r.date,value:r.visitedAdded}));
    if(label==='Reports received'||label==='Resolved')return (data?.experience?.reportSeries||[]).map(r=>({date:r.date,value:label==='Resolved'?r.resolved:r.opened}));
    return [];
  }
  function showDetail(label,value,detail,customRows){
    const previous=document.activeElement,rows=customRows||dailyFor(label);
    const d=el('dialog','is-detail w6-insight-dialog');d.setAttribute('aria-label',label+' details');
    const top=el('div','is-detail-head'),heading=el('div'),close=el('button','','Close ✕');close.type='button';
    heading.append(el('div','is-kicker','DATA DETAIL'),el('h3','',label));top.append(heading,close);
    d.append(top,el('div','is-value',value),el('p','is-muted',detail));
    window.W6DetailGuide?.render(d,label,detail,tab);
    const related={'Open reports':'support','Current favourites':'engagement','Current visits':'engagement',
      'Day 1 return':'audience','Day 7 return':'audience','Activated':'revenue','Canceled':'revenue',
      'Cancellation ratio':'revenue','API success · 60m':'reliability','Error budget used':'reliability',
      'P95 latency':'reliability','Server errors':'reliability'};
    if(related[label]&&related[label]!==tab){
      const link=el('button','','Open related section ↗');link.type='button';
      link.onclick=()=>{d.close();selectView(related[label])};d.append(link);
    }
    if(rows.length){const sum=rows.reduce((a,r)=>a+(Number(r.value)||0),0);
      d.append(el('p','is-muted',rows.length+' daily samples · '+fmt(sum)+' combined daily counts'));}
    if(rows.length){
      const chart=el('div','is-chart'),w=600,h=150,p=12,max=Math.max(1,...rows.map(r=>r.value));
      const graph=svg('svg',{viewBox:'0 0 '+w+' '+h,role:'img','aria-label':label+' daily values'});
      const x=i=>p+i*(w-2*p)/Math.max(1,rows.length-1),y=v=>h-p-v/max*(h-2*p);
      for(let i=0;i<=4;i++){const yy=p+i*(h-2*p)/4;graph.append(svg('line',{x1:p,x2:w-p,y1:yy,y2:yy,stroke:'#243028'}))}
      if(rows.length>1)graph.append(svg('path',{d:rows.map((r,i)=>(i?'L':'M')+x(i)+','+y(r.value)).join(' '),fill:'none',stroke:'#22c55e','stroke-width':3,'stroke-linejoin':'round'}));
      const dot=svg('circle',{r:5,fill:'#22c55e'});graph.append(dot);chart.append(graph);d.append(chart);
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
    }else d.append(el('p','is-muted','This is a current snapshot. Use the related workspace section for individual records.'));
    close.onclick=()=>d.close();d.addEventListener('close',()=>{d.remove();previous?.focus({preventScroll:true})},{once:true});
    document.body.append(d);d.showModal();close.focus({preventScroll:true});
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
    grid.append(attention);content.append(grid,provincePanel());
    const peak=data.series.reduce((a,b)=>!a||b.actions>a.actions?b:a,null),gaps=ex?.totals,searches=gaps?gaps.zero+gaps.few+gaps.many:0;
    const highlights=panel('Period highlights','Calculated from recorded activity');
    if(peak&&peak.actions)highlights.append(el('p','is-muted','📈 Busiest map day · '+peak.date+' · '+fmt(peak.actions)+' actions'));
    if(searches)highlights.append(el('p','is-muted','🔎 No-result searches · '+(100*gaps.zero/searches).toFixed(1)+'% of '+fmt(searches)));
    if(!peak?.actions&&!searches)highlights.append(el('p','is-muted','More highlights appear as activity is recorded.'));content.append(highlights);
    const comparisons=panel('Period comparison','Inspect changes across the previous equal-length period');
    const compareButton=el('button','','📊 Compare periods');compareButton.type='button';compareButton.onclick=()=>selectView('compare',true);comparisons.append(compareButton);content.append(comparisons);
    const health=panel('Platform snapshot','Latest measurements from the API process');
    const opsData=root.w6PlatformData;
    if(opsData){
      const cards=el('div','is-tiles');
      cards.append(tile('API requests · 60m',fmt(opsData.requests60m),'Current process'),
        tile('Server errors · 60m',fmt(opsData.errors60m),'HTTP 5xx'),
        tile('P95 latency',opsData.p95Ms==null?'—':fmt(opsData.p95Ms)+' ms','Approximate over 60 minutes'));
      health.append(cards);
    }else health.append(el('p','is-muted','Waiting for platform measurements.'));
    const healthLink=el('button','','🖥️ Open platform health');healthLink.type='button';healthLink.onclick=()=>selectView('platform',true);health.append(healthLink);content.append(health);
    const explore=panel('Explore the workspace','Open a dedicated section for more detail'),links=el('div','is-explore');
    for(const g of groups.slice(1))navButton(links,g.icon,g.name,false,()=>selectView(g.views[0][0],true));
    explore.append(links);content.append(explore);
  }
  function compare(content){
    const p=panel('Period comparisons','Selected period against the preceding equal-length period');
    const keys=['registrations','actions','pin_open','directions','website','phone','bleaf','loginRejected'];
    const select=el('select');select.setAttribute('aria-label','Compare metric');
    for(const k of keys){const o=el('option','',labels[k]);o.value=k;select.append(o)}
    const body=el('div','is-compare-body');p.append(select,body);content.append(p);
    function update(){
      const k=select.value,current=Number(data.totals[k])||0,previous=Number(data.previous[k])||0,max=Math.max(1,current,previous);
      body.replaceChildren();
      const tracking=Date.parse(data.trackingSince),first=Date.parse(data.series[0]?.date+'T00:00:00Z');
      const complete=Number.isFinite(tracking)&&first-(period*86400000)>=tracking-86400000;
      const tiles=el('div','is-tiles');tiles.append(tile('Current period',fmt(current),labels[k]),tile('Previous period',fmt(previous),labels[k]),
        tile('Change',complete&&previous?((current-previous)/previous*100).toFixed(1)+'%':'—',complete?'Compared with previous period':'Earlier tracking may be incomplete'));body.append(tiles);
      for(const [label,n] of [['Current',current],['Previous',previous]]){
        const row=el('div','is-compare-row'),head=el('div','is-row'),track=el('div','is-track'),bar=el('i');
        head.append(el('strong','',label),el('span','is-muted',fmt(n)));bar.style.width=n/max*100+'%';track.append(bar);row.append(head,track);body.append(row)
      }
      if(!complete)body.append(el('p','is-muted','The earlier period may include days before tracking began.'));
    }
    select.onchange=update;update();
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
  let pendingRender=false;
  function flushRender(){
    if(pendingRender&&!document.querySelector('dialog[open]')&&!$('content').contains(document.activeElement)){
      pendingRender=false;render();
    }
  }
  $('content').addEventListener('focusout',()=>setTimeout(flushRender,0));
  host.addEventListener('close',()=>setTimeout(flushRender,0),true);
  function render(){
    const scroller=document.querySelector('.master-content'),top=scroller?.scrollTop,left=scroller?.scrollLeft;
    signals();
    const content=$('content');
    content.hidden=tab==='platform';$('platform').hidden=tab!=='platform';
    if(tab==='platform'){if(platformDetails)platformDetails.open=true;return}
    // Build off screen so the scroll container never collapses while updating.
    const staging=el('div');
    if(data)({overview,compare,explorer,business,audience,funnel,map,geography,devices,security,revenue,operations,reports,live,discovery,engagement,reliability,support,quality}[tab])(staging);
    content.replaceChildren(...staging.childNodes);
    if(scroller){scroller.scrollTop=top;scroller.scrollLeft=left}
  }
  async function load(){
    const id=++seq;$('status').textContent='Loading insights...';const token=localStorage.getItem('w6_auth_token')||localStorage.getItem('w6_owner_token');
    if(!token){$('status').textContent='Master sign-in required.';return}
    try{
      const api=(window.W6_OWNER_API||location.origin).replace(/\/$/,'');
      const res=await fetch(api+'/api/ops/insights?days='+period,{headers:{Authorization:'Bearer '+token}});
      if(!res.ok)throw Error(res.status===403?'Master access required.':'Insights unavailable.');
      const next=await res.json();if(id!==seq)return;data=next;pendingRender=true;flushRender();$('status').textContent='Updated '+new Date(data.updatedAt).toLocaleTimeString('en-ZA',{timeZone:'Africa/Johannesburg'})+' SAST - tracking since '+new Date(data.trackingSince).toLocaleDateString('en-ZA',{timeZone:'Africa/Johannesburg'});
    }catch(e){if(id===seq){$('status').textContent=e.message;if(!data)$('content').replaceChildren()}}
  }
  $('export').onclick=()=>{
    if(!data)return;
    const keys=['date','registrations','active','actions','pin_open','directions','website','phone','bleaf','loginSuccess','loginRejected','loginLimited'];
    const csv=[keys.join(','),...data.series.map(row=>keys.map(k=>Number.isFinite(row[k])?String(row[k]):'"'+String(row[k]??'').replace(/"/g,'""')+'"').join(','))].join('\r\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=el('a');a.href=url;a.download='water6-analytics-'+data.period+'d.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  root.addEventListener('w6-services',()=>{signals();if(tab==='revenue')render()});
  root.addEventListener('w6-platform',()=>{signals();if(['security','operations','reliability'].includes(tab)&&data&&!document.querySelector('dialog[open]')&&!$('content').contains(document.activeElement))render()});
  window.addEventListener('w6-listings-changed',load);
  controls();document.dispatchEvent(new CustomEvent('w6-insight-view',{detail:tab}));load();setInterval(()=>{if(!document.hidden&&root.getClientRects().length&&tab!=='reports')load()},60000);
})();