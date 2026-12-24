window.W6MasterDashboard={mount(){
 const lifecycle=new AbortController();window.addEventListener('w6-dashboard-dispose',()=>lifecycle.abort(),{once:true,signal:lifecycle.signal});
 const root=document.getElementById('w6-dashboard-mount')||document.body;document.body.classList.add('w6-master-view');root.classList.add('w6-master-view');
 root.innerHTML="<main class=\"master-shell\"><header class=\"master-header\"><a class=\"master-brand map-wordmark\" href=\"../index.html?w6open=1&amp;mode=master\">water<span class=\"map-brand-six\">6</span>iswet</a><div><a href=\"../index.html?w6open=1&amp;mode=master\">Open map</a><a href=\"dashboard.html?view=profile&mode=member\">👤 Profile</a><a href=\"dashboard.html?view=home&mode=member\">👤 Switch to user</a><button id=\"master-logout\">Sign out</button></div></header><section class=\"master-heading\"><span>MANAGEMENT</span><h1>Dashboard</h1></section><div class=\"master-status\" role=\"status\" id=\"master-status\">Loading analytics…</div><nav class=\"master-tabs\" aria-label=\"Analytics sections\"><button data-master-tab=\"overview\" aria-pressed=\"true\">Overview</button><button data-master-tab=\"trends\" aria-pressed=\"false\">Trends</button><button data-master-tab=\"breakdown\" aria-pressed=\"false\">Breakdown</button><button data-master-tab=\"platform\" aria-pressed=\"false\">Analytics studio</button><button data-master-tab=\"reports\" aria-pressed=\"false\">Site reports</button></nav><section class=\"master-grid\" id=\"master-grid\" data-master-panel=\"overview\" aria-label=\"Site overview\"></section><section class=\"master-charts\" data-master-panel=\"overview\"><article class=\"master-chart\"><h2>Activity over 7 days</h2><p>Recorded map actions</p><div id=\"overview-activity\"></div></article><article class=\"master-chart\"><h2>Activity mix</h2><p>Recorded action types</p><div class=\"master-mix\" id=\"overview-mix\"></div></article></section><section class=\"master-grid master-secondary\" id=\"master-secondary\" data-master-panel=\"overview\" aria-label=\"More site activity\"></section><section class=\"master-charts master-extra-charts\" data-master-panel=\"overview\"><article class=\"master-chart\"><h2>Member growth</h2><p>New registered members · last 7 days</p><div id=\"overview-members\"></div></article><article class=\"master-chart\"><h2>Interaction breakdown</h2><p>All recorded map actions by type</p><div id=\"overview-breakdown\"></div></article></section><section class=\"master-charts master-extra-charts\" data-master-panel=\"overview\"><article class=\"master-chart\"><h2>Member engagement</h2><p>Recorded collections across accounts</p><div id=\"engagement-ratios\"></div></article><article class=\"master-chart\"><h2>B-Leaf referrals</h2><p>Tracked clicks to B-Leaf online</p><div id=\"bleaf-analytics\">Loading…</div></article></section><section class=\"master-charts master-extra-charts\" data-master-panel=\"overview\"><article class=\"master-chart\"><h2>B-Leaf clicks · 30 days</h2><p>Daily tracked referral clicks</p><div id=\"bleaf-daily\">Loading…</div></article></section><section class=\"master-charts\" data-master-panel=\"trends\" hidden><article class=\"master-chart\"><h2>Map activity</h2><p>Recorded actions · last 7 days</p><div id=\"actions-chart\"></div></article><article class=\"master-chart\"><h2>New members</h2><p>Registrations · last 7 days</p><div id=\"members-chart\"></div></article><article class=\"master-chart\"><h2>Map interactions · 30 days</h2><p>Daily pin opens</p><div id=\"trend-pins\">Loading…</div></article><article class=\"master-chart\"><h2>B-Leaf referrals · 30 days</h2><p>Daily website clicks</p><div id=\"trend-bleaf\">Loading…</div></article></section><section data-master-panel=\"breakdown\" hidden><article class=\"master-chart\"><h2>Activity breakdown</h2><p>All recorded map actions</p><div id=\"breakdown\"></div></article><div class=\"master-charts\"><article class=\"master-chart\"><h2>Directions · 30 days</h2><div id=\"break-directions\">Loading…</div></article><article class=\"master-chart\"><h2>Website clicks · 30 days</h2><div id=\"break-websites\">Loading…</div></article></div></section><section data-master-panel=\"platform\" hidden><div id=\"server-overview\"></div></section><section data-master-panel=\"reports\" hidden><article class=\"master-chart\"><h2>Site reports inbox</h2><p>Private messages submitted through water6iswet.</p><div class=\"master-tabs\"><button id=\"refresh-reports\">Refresh inbox</button></div><div id=\"report-list\" role=\"status\">Open this tab to load reports.</div></article></section><p class=\"master-note\">Active members are signed-in map visitors seen in the last 5 minutes. Charts use retained records. Dates use South African time.</p></main>";
 const style=document.createElement('style');style.textContent=`
 .master-shell{overflow-anchor:none;max-width:1100px;margin:auto;padding:clamp(16px,4vw,44px);color:#e8f0e9}
 .master-header,.master-header>div{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
 .master-header{padding-bottom:18px;border-bottom:1px solid #243028}.master-brand{font-size:18px;font-weight:750}
 .master-brand .map-brand-six{color:#338653}
 .master-header button,.master-header>div a{padding:9px 14px;border:1px solid #243028;background:#121a14;color:#e8f0e9;border-radius:10px;font-family:inherit;font-size:14px;font-weight:600}
 .master-heading{margin:30px 0 16px}.master-heading span{font-size:11px;letter-spacing:.12em;color:#338653;font-weight:700}
 .master-heading h1{font-size:clamp(28px,5vw,42px);letter-spacing:-.04em;margin:6px 0}
 .master-heading p,.master-status,.master-note,.master-tile span,.master-chart p{color:#8fa894}
 .master-status,.master-note{font-size:13px;margin:12px 0}.master-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr));gap:12px}
 .master-tile,.master-chart{background:#0d1612;border:1px solid #243028;border-radius:14px;padding:18px}
 .master-tile{display:grid;gap:8px}.master-tile strong{font-size:30px;letter-spacing:-.035em;color:#e8f0e9}.master-tile span{font-size:14px}
 .master-charts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:18px}
 .master-chart h2{font-size:19px;letter-spacing:-.02em;margin:0 0 4px}.master-chart p{font-size:13px;margin:0 0 16px}
 .master-bars{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;align-items:end;height:160px;border-bottom:1px solid #243028}
 .master-bar-col{height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;min-width:0;gap:4px}
 .master-bar{width:70%;max-width:32px;min-height:0;background:#338653;border-radius:5px 5px 0 0}
 .master-bar-value,.master-bar-date{font-size:11px;color:#8fa894}.master-dates{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;text-align:center;margin-top:7px}
 .master-break{display:grid;gap:10px}.master-break-row{display:grid;grid-template-columns:minmax(85px,1fr) 2fr auto;align-items:center;gap:8px;font-size:13px;color:#e8f0e9}
 .master-track{height:8px;background:#121a14;border:1px solid #243028;border-radius:9px;overflow:hidden}.master-fill{height:100%;background:#338653;border-radius:9px}
 .master-shell{max-width:1200px;padding:clamp(12px,2.5vw,26px)}
 .master-header{padding-bottom:10px}.master-heading{margin:14px 0 2px}.master-heading h1{font-size:clamp(25px,3vw,34px);margin:2px 0}
 .master-status{margin:4px 0 10px}.master-grid{grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
 .master-tile,.master-chart{padding:12px;border-radius:11px}.master-tile{gap:3px}
 .master-tile strong{font-size:24px}.master-tile span{font-size:12px}
 .master-tabs{display:flex;gap:6px;margin:10px 0 12px;flex-wrap:wrap}
 .master-tabs button{display:inline-flex;align-items:center;gap:7px;min-height:38px;justify-content:center;border:1px solid #243028;background:#121a14;color:#8fa894;border-radius:9px;padding:7px 12px;font-family:inherit;font-size:13px;font-weight:650;cursor:pointer}
 .master-tabs button[aria-pressed=true]{color:#338653;border-color:#365640;background:#14291c}
 .master-shortcuts{display:flex;flex-wrap:wrap;gap:7px;margin:8px 0 12px}
 .master-explore,.master-tabs button{font-family:inherit;color:#66dc91;background:#0b100d;border:1px solid #24442e;border-radius:10px;cursor:pointer}
 .master-explore{min-height:42px;padding:9px 14px;font-size:14px;font-weight:650}
 .master-explore:hover,.master-tabs button:hover,.master-explore[aria-pressed=true],.master-tabs button[aria-pressed=true]{color:#abcab3;background:#101b13;border-color:#338653;box-shadow:inset 0 -2px 0 #338653,0 0 10px #33865325}
 .master-explore:focus-visible,.master-tabs button:focus-visible{outline:2px solid #abcab3;outline-offset:3px}
 .master-tabs button span{display:inline-grid;place-items:center;width:20px;height:22px;line-height:1;font-size:16px}
 @media(max-width:560px){.master-tabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.master-tabs button{padding:8px;min-width:0}}
 .master-charts{margin-top:0;gap:8px}.master-chart p{margin-bottom:8px}.master-bars{height:120px}
 .master-shell [hidden]{display:none!important}
 @media(max-width:760px){.master-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.master-charts{grid-template-columns:1fr}.master-tile{padding:9px}.master-note{margin:8px 0}}

 /* Keep navigation in place while each dashboard section scrolls independently. */
 .master-shell{box-sizing:border-box;position:fixed;inset:0;height:100vh;height:100dvh;display:flex;flex-direction:column;overflow:hidden;padding:clamp(14px,2.5vw,28px);padding-bottom:max(12px,env(safe-area-inset-bottom));background:#0b120e}
 .master-header,.master-heading,.master-status,.master-navigation{flex:none}
 .master-heading{margin:20px 0 2px;display:flex;align-items:center;justify-content:space-between;gap:12px;position:relative;z-index:6}
 .master-heading h1{font-size:clamp(30px,4vw,42px)}
 .master-heading .master-menu-toggle span{font-family:inherit;font-size:14px;letter-spacing:normal;color:inherit}
 .master-heading .master-menu-toggle .master-menu-icon{width:17px}
 .master-navigation{position:relative;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0 14px;border-bottom:1px solid #243028;margin-bottom:16px;z-index:5}
 .master-navigation .master-tabs{display:flex;gap:6px;margin:0;flex-wrap:wrap}
 .master-shell .master-tabs button,.master-shell .master-menu-toggle,.master-shell .master-menu-link{background:#111914;color:#c4d4c8;border:0;box-shadow:none;min-height:42px;border-radius:11px;padding:9px 14px;font-family:inherit;font-size:14px;font-weight:650;cursor:pointer}
 .master-shell .master-tabs button:hover,.master-shell .master-menu-toggle:hover,.master-shell .master-menu-link:hover{background:#1a2a1e;color:#e8f0e9;box-shadow:none}
 .master-shell .master-tabs button[aria-pressed=true],.master-shell .master-menu-toggle[aria-expanded=true],.master-shell .master-menu-link[aria-current=page]{background:#338653;color:#052e16;border:0;box-shadow:none}
 .master-shell button:focus-visible{outline:2px solid #abcab3;outline-offset:3px}
 .master-menu-wrap{position:relative;flex:none}
 .master-shell .master-menu-toggle{display:inline-flex;align-items:center;gap:9px}
 .master-menu-icon{display:inline-flex;flex-direction:column;gap:4px;width:17px}
 .master-menu-icon i{height:2px;background:currentColor;border-radius:2px;width:100%}
 .master-menu-pop{position:absolute;right:0;top:calc(100% + 8px);width:min(580px,calc(100vw - 28px));max-height:min(65dvh,560px);overflow:auto;background:#101813;border:1px solid #2a3a2e;border-radius:16px;padding:16px;box-shadow:0 16px 40px #0009;z-index:10}
 .master-menu-pop[hidden]{display:none!important}
 .master-menu-pop h2{font-size:18px;margin:0 0 4px;color:#e8f0e9}
 .master-menu-pop p{font-size:12px;color:#91a998;margin:0 0 10px}
 .master-menu-search{display:block;width:100%;box-sizing:border-box;background:#0a100c;color:#e8f0e9;border:1px solid #2a3a2e;border-radius:10px;padding:10px 12px;font:inherit;margin:10px 0 16px}
 .master-menu-groups{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 14px}
 .master-menu-group h3{color:#91a998;font-size:11px;letter-spacing:.08em;text-transform:uppercase;margin:0 0 6px}
 .master-menu-links{display:grid;gap:4px}
 .master-shell .master-menu-link{text-align:left;display:flex;align-items:center;gap:8px;min-height:36px;padding:7px 9px;font-size:13px}
 .master-menu-group[hidden],.master-menu-link[hidden],.master-menu-empty[hidden]{display:none!important}
 .master-content{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;overflow-anchor:none;scrollbar-gutter:stable;padding:0 4px 20px 0}
 .master-shell .master-grid,.master-shell .master-charts{gap:14px}
 .master-shell .master-tile,.master-shell .master-chart{padding:16px;border-radius:14px}
 .master-shell .master-status{margin:5px 0 0}
 .master-shell #insight-studio .is-nav-menu{display:none!important}
 .master-shell #insight-studio .is-workspace{grid-template-columns:minmax(0,1fr)}
 @media(max-width:760px){
   .master-shell{padding:12px;padding-top:max(12px,env(safe-area-inset-top));padding-bottom:max(8px,env(safe-area-inset-bottom))}
   .master-header{padding-bottom:8px}.master-heading{margin:12px 0 2px}
   .master-navigation{gap:6px;padding:8px 0 10px;margin-bottom:10px;align-items:flex-start}
   .master-navigation .master-tabs{gap:4px;flex:1;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;min-width:0}
   .master-navigation .master-tabs button{flex:none}
   .master-shell .master-tabs button,.master-shell .master-menu-toggle{min-height:36px;padding:7px 9px;font-size:12px;gap:4px}
   .master-heading .master-menu-toggle .master-menu-text{display:inline}
   .master-menu-pop{max-height:60dvh}
   .master-content{scrollbar-gutter:auto;padding-right:0}
   .master-shell .master-tile,.master-shell .master-chart{padding:12px}
 }
 @media(max-width:400px){.master-menu-groups{grid-template-columns:1fr}.master-shell .master-tabs button span{display:none}}

 /* Use the page's natural scroll and let cards expand on smaller screens. */
 html:has(body.w6-master-view){height:auto!important;overflow:auto!important}
 body.w6-master-view{height:auto!important;min-height:100dvh;overflow:auto!important}
 .master-shell{position:fixed;inset:0;height:100%;min-height:0;display:flex;flex-direction:column;overflow:hidden;max-width:1240px;margin:0 auto;padding:clamp(16px,3vw,36px)}
 html:has(body.w6-master-view),body.w6-master-view{overflow:hidden!important;overscroll-behavior:none}
 .master-shell > :not(.master-content){flex-shrink:0}
 .master-shell .master-content{flex:1;min-height:0;overflow-anchor:none}
 .master-shell .master-tabs button,.master-shell .master-menu-toggle,.master-shell .master-menu-link{display:inline-flex;align-items:center;justify-content:center;gap:7px;line-height:1.25;vertical-align:middle;text-align:center}
 .master-shell .master-menu-link{justify-content:flex-start;text-align:left}
 .master-shell .master-tabs button span{display:inline-flex;align-items:center;line-height:1;flex:none}
 .master-shell #insight-studio .is-issue.critical,.master-shell #insight-studio .is-issue.warning{border-color:#b91c1c!important;background:#291315!important;color:#ffb4b4!important}
 .master-shell #insight-studio .is-issue strong,.master-shell #insight-studio .is-warn{color:#ff5555!important}
 .master-shell .master-heading{margin-top:12px}
 @media(max-width:760px){.master-shell .master-header{padding:0}.master-shell .master-heading{margin:10px 0 4px}.master-shell .master-navigation{margin-bottom:8px;padding:6px 0}.master-shell .master-status{margin:4px 0}.master-shell .master-tabs button{min-height:36px;padding:6px 9px}}
 .master-header,.master-heading,.master-status,.master-navigation,.master-content{min-width:0}
 .master-heading{margin:24px 0 8px}.master-heading h1{font-size:clamp(32px,4vw,46px)}
 .master-navigation{padding:12px 0 16px;margin:0 0 20px;scroll-margin-top:8px}
 .master-navigation .master-tabs{display:flex;flex-wrap:wrap;gap:8px;overflow:visible}
 .master-shell .master-tabs button{min-height:44px;padding:10px 14px;white-space:normal;line-height:1.25;gap:7px}
 .master-content{display:block;overflow:auto;min-height:0;padding:0 2px 20px;scrollbar-gutter:stable;overflow-anchor:none;overscroll-behavior:contain}
 .master-content>[data-master-panel]{margin:0 0 20px;min-width:0}
 .master-shell .master-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
 .master-shell .master-secondary{grid-template-columns:repeat(auto-fit,minmax(min(185px,100%),1fr))}
 .master-shell .master-charts{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
 .master-shell .master-tile,.master-shell .master-chart{min-width:0;padding:18px;overflow-wrap:anywhere}
 .master-shell .master-tile{align-content:start;gap:8px}
 .master-shell .master-chart p{margin-bottom:12px}
 .master-shell .master-menu-pop{box-sizing:border-box}
 .master-shell #insight-studio,.master-shell #server-overview{min-width:0;overflow-wrap:anywhere}
 .master-shell :is(.is-workspace,.ph-layout)>*{min-width:0}
 @media(max-width:900px){
   .master-shell .master-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
 }
 @media(max-width:760px){
   .master-shell{padding:14px max(14px,env(safe-area-inset-right)) max(18px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left))}
   .master-heading{margin:18px 0 8px}
   .master-navigation .master-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;width:100%;overflow:visible}
   .master-shell .master-tabs button{font-size:13px;min-width:0;padding:8px 5px;min-height:42px}
   .master-shell .master-tabs button span{display:inline-grid;width:auto;height:auto}
   .master-shell .master-charts{grid-template-columns:minmax(0,1fr)}
   .master-shell .master-tile,.master-shell .master-chart{padding:14px}
 }
 @media(max-width:420px){
   .master-shell .master-tabs button{font-size:12px;gap:3px}
   .master-shell .master-tabs button span{font-size:14px}
   .master-shell .master-grid{gap:9px}
 }

 .master-brand.map-wordmark{display:inline-flex;align-items:center;gap:0;text-decoration:none;color:#fff;font-size:18px;font-weight:800;letter-spacing:-.025em;white-space:nowrap}
 .master-brand .map-brand-six{display:inline;color:#338653}
 @media(max-width:760px){
   .master-shell .master-header{display:grid;grid-template-columns:minmax(0,1fr);align-items:center;gap:12px;padding-bottom:14px}
   .master-shell .master-header>div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;width:100%;justify-content:stretch}
   .master-shell .master-header>div a,.master-shell .master-header>div button{box-sizing:border-box;display:flex;align-items:center;justify-content:center;min-width:0;min-height:46px;padding:9px 10px;white-space:normal;text-align:center;line-height:1.25;overflow-wrap:anywhere}
 }



 .master-shell .master-header{padding-bottom:8px;gap:6px}
 .master-shell .master-header>div{display:flex;align-items:center;gap:5px;flex-wrap:wrap;width:auto;justify-content:flex-start}
 .master-shell .master-header>div :is(a,button){display:inline-flex;align-items:center;justify-content:center;min-height:32px;min-width:0;padding:5px 9px;font-size:13px;line-height:1.25;white-space:nowrap;border-radius:8px}
 .master-shell .master-heading{margin:12px 0 4px}
 .master-shell .master-heading h1{font-size:clamp(26px,4vw,36px)}
 @media(max-width:760px){
   .master-shell{padding:10px 12px;padding-top:max(8px,env(safe-area-inset-top))}
   .master-shell .master-header{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding-bottom:8px}
   .master-shell .master-brand{font-size:16px}
   .master-shell .master-header>div{gap:4px}
   .master-shell .master-header>div :is(a,button){min-height:32px;padding:5px 7px;font-size:12px;overflow-wrap:normal}
   .master-shell .master-heading{margin:10px 0 3px}
   .master-shell .master-navigation{padding:5px 0 7px;margin:0 0 8px;gap:5px}
   .master-shell .master-navigation .master-tabs{display:flex;flex-wrap:nowrap;overflow-x:auto;gap:4px;width:auto;scrollbar-width:none}
   .master-shell .master-navigation .master-tabs button{flex:none;min-height:34px;padding:6px 8px;font-size:12px;gap:4px;white-space:nowrap}
   .master-shell .master-navigation .master-tabs button span{display:inline-grid;font-size:13px}
   .master-shell .master-menu-toggle{min-height:34px;padding:6px 8px;font-size:12px}
 }
 .master-shell .master-header>div,.master-shell .master-header>nav{align-items:center}
 .master-shell .master-heading,.master-shell .master-status{line-height:1.25}
 .master-shell .master-tabs button{align-items:center;justify-content:center;white-space:nowrap}
 @media(max-width:760px){
   .master-shell .master-navigation .master-tabs{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;min-width:0}
   .master-shell .master-navigation .master-tabs button{flex:none;white-space:nowrap}
   .master-shell .master-content{overscroll-behavior:contain}
 }
 `;if(!document.getElementById('w6-master-inline-style')){style.id='w6-master-inline-style';document.head.append(style)}
 root.querySelectorAll('a[href]').forEach(a=>{a.href=new URL(a.getAttribute('href'),location.href).href});
 
 document.getElementById('master-logout').onclick=async()=>{await W6Auth.logout();window.W6SoftNav?W6SoftNav.go(new URL('index.html',location.href).href,{replace:true}):location.replace('index.html')};
 const platformScript=document.createElement('script');platformScript.src=new URL('../management/server-overview.js?v=25',location.href).href;document.head.append(platformScript);
 const commandTab=document.createElement('button');commandTab.type='button';commandTab.dataset.masterTab='command';commandTab.setAttribute('aria-pressed','false');commandTab.textContent='Command center';root.querySelector('.master-tabs').append(commandTab);
 const commandPanel=document.createElement('section');commandPanel.dataset.masterPanel='command';commandPanel.hidden=true;commandPanel.id='w6-command-panel';root.querySelector('.master-shell').append(commandPanel);
 const exportTab=document.createElement('button');exportTab.type='button';exportTab.dataset.masterTab='exports';exportTab.setAttribute('aria-pressed','false');exportTab.textContent='Reports & export';root.querySelector('.master-tabs').append(exportTab);
 const exportPanel=document.createElement('section');exportPanel.dataset.masterPanel='exports';exportPanel.hidden=true;exportPanel.id='w6-export-panel';root.querySelector('.master-shell').append(exportPanel);
 const navIcons={exports:'📥',command:'🧭',overview:'🏠',trends:'📈',breakdown:'📊',platform:'🧭',reports:'🛠️'};
 const tabs=[...root.querySelectorAll('[data-master-tab]')];
 for(const b of tabs){const icon=document.createElement('span');icon.textContent=navIcons[b.dataset.masterTab]||'•';icon.setAttribute('aria-hidden','true');b.prepend(icon)}
 const panels=[...root.querySelectorAll('[data-master-panel]')];
 const shell=root.querySelector('.master-shell'), nav=root.querySelector('.master-tabs');
 const navigation=document.createElement('div');navigation.className='master-navigation';
 nav.before(navigation);navigation.append(nav);
 const content=document.createElement('div');content.className='master-content';content.setAttribute('role','region');content.setAttribute('aria-label','Dashboard content');content.tabIndex=0;
 const briefing=document.createElement('section');briefing.dataset.masterPanel='overview';briefing.textContent='Loading daily briefing…';panels.unshift(briefing);
 const shortcuts=document.createElement('section');shortcuts.dataset.masterPanel='overview';shortcuts.id='w6-command-shortcuts';panels.unshift(shortcuts);
 shell.append(content);panels.forEach(p=>content.append(p));const note=shell.querySelector('.master-note');if(note)content.append(note);
 let insightView='overview',activePanel='overview';
 const heading=root.querySelector('.master-heading'),titleBlock=document.createElement('div');
 while(heading.firstChild)titleBlock.append(heading.firstChild);heading.append(titleBlock);
 const menuWrap=document.createElement('div');menuWrap.className='master-menu-wrap';heading.append(menuWrap);
 const toggle=document.createElement('button');toggle.type='button';toggle.className='master-menu-toggle';toggle.setAttribute('aria-label','Dashboard menu');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls','master-menu-pop');
 toggle.innerHTML='<span class="master-menu-icon" aria-hidden="true"><i></i><i></i><i></i></span><span class="master-menu-text">Menu</span>';menuWrap.append(toggle);
 const pop=document.createElement('nav');pop.id='master-menu-pop';pop.className='master-menu-pop';pop.hidden=true;pop.setAttribute('aria-label','Dashboard menu');
 pop.innerHTML='<h2>Dashboard menu</h2><p>Find a section or jump directly to a tool.</p><input class="master-menu-search" type="search" placeholder="Search sections…" aria-label="Search dashboard sections"><div class="master-menu-groups"></div><p class="master-menu-empty" hidden>No matching sections.</p>';
 menuWrap.append(pop);
 const search=pop.querySelector('input'),groupsHost=pop.querySelector('.master-menu-groups'),empty=pop.querySelector('.master-menu-empty');
 const menuGroups=[
   ['Dashboard',[['📥','Reports & export','exports'],['🧭','Command center','command'],['🏠','Overview','overview'],['📈','Trends','trends'],['📊','Breakdown','breakdown'],['🛠️','Site reports','reports']]],
   ['Analytics studio',[['🧭','Site intelligence','platform','overview'],['📊','Period comparisons','platform','compare'],['🗂️','Daily data explorer','platform','explorer']]],
   ['People',[['👥','Audience','platform','audience'],['🔄','Conversion','platform','funnel'],['📱','Devices','platform','devices']]],
   ['Map',[['🗺️','Map activity','platform','map'],['🔎','Discovery','platform','discovery'],['⭐','Engagement','platform','engagement'],['🌍','Heatmap','platform','geography']]],
   ['Business',[['🌿','B-Leaf','platform','business'],['💳','Revenue','platform','revenue']]],
   ['Operations',[['🖥️','Platform health','platform','platform'],['⚙️','Operations','platform','operations'],['🛡️','Reliability','platform','reliability'],['🔐','Security','platform','security'],['📡','Live feed','platform','live']]],
   ['Management',[['💬','Support','platform','support'],['📋','Data quality','platform','quality'],['📑','Analytics reports','platform','reports']]]
 ];
 function closeMenu(restore=false){pop.hidden=true;toggle.setAttribute('aria-expanded','false');if(restore)toggle.focus({preventScroll:true})}
 function filterMenu(){
   const q=search.value.trim().toLowerCase();let count=0;
   for(const group of groupsHost.children){let matches=0;
     for(const link of group.querySelectorAll('.master-menu-link')){const visible=!q||link.dataset.search.includes(q);link.hidden=!visible;if(visible){matches++;count++}}
     group.hidden=!matches
   }
   empty.hidden=count>0
 }
 function updateMenu(){
   tabs.forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.masterTab===activePanel)));
   for(const link of groupsHost.querySelectorAll('.master-menu-link')){
     const selected=link.dataset.panel===activePanel&&(activePanel!=='platform'||link.dataset.view===insightView);
     if(selected)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')
   }
 }
 function revealNavigation(){ /* Section changes preserve the current scroll position. */ }
 function showPanel(name){
   const changed=activePanel!==name;activePanel=name;
   const scroller=root.querySelector('.master-content'),top=scroller?.scrollTop,left=scroller?.scrollLeft;
   panels.forEach(panel=>panel.hidden=panel.dataset.masterPanel!==name);
   if(scroller){scroller.scrollTop=top;scroller.scrollLeft=left}
   updateMenu();if(changed){revealNavigation();window.dispatchEvent(new CustomEvent('w6-command-view',{detail:name}))}
 }
 function openInsight(view){
   const changed=activePanel!=='platform'||insightView!==view;insightView=view;showPanel('platform');
   if(window.w6SelectInsight){window.w6SelectInsight(view);delete window.__w6InsightView}
   else window.__w6InsightView=view;
   if(changed)revealNavigation();updateMenu()
 }
 function goTo(panel,view){
   if(panel==='platform')openInsight(view||'overview');
   else {showPanel(panel);if(panel==='reports'&&!reportLoaded)loadReports()}
   if(!pop.hidden)closeMenu(false)
 }
 function renderMenuGroups(){
 groupsHost.replaceChildren();
 let pins=[];try{pins=JSON.parse(localStorage.getItem('w6_insight_pins')||'[]');if(!Array.isArray(pins))pins=[]}catch{}
 const allItems=menuGroups.flatMap(([,items])=>items);
 const pinned=pins.map(id=>allItems.find(item=>item[3]===id)).filter(Boolean);
 const visibleGroups=pinned.length?[['Pinned',pinned],...menuGroups]:menuGroups;
 for(const [groupName,items] of visibleGroups){
   const group=document.createElement('section');group.className='master-menu-group';
   const heading=document.createElement('h3');heading.textContent=groupName;group.append(heading);
   const list=document.createElement('div');list.className='master-menu-links';group.append(list);
   for(const [icon,label,panel,view] of items){
     const link=document.createElement('button');link.type='button';link.className='master-menu-link';
     link.dataset.panel=panel;link.dataset.view=view||'';link.dataset.search=(groupName+' '+label).toLowerCase();
     const mark=document.createElement('span');mark.textContent=icon;mark.setAttribute('aria-hidden','true');link.append(mark,document.createTextNode(label));
     link.onclick=()=>goTo(panel,view);list.append(link)
   }
   groupsHost.append(group)
 }
 }
 toggle.onclick=()=>{if(!pop.hidden){closeMenu();return}search.value='';renderMenuGroups();filterMenu();pop.hidden=false;pop.scrollTop=0;toggle.setAttribute('aria-expanded','true')};
 search.addEventListener('input',filterMenu);
 document.addEventListener('pointerdown',e=>{if(!pop.hidden&&!menuWrap.contains(e.target))closeMenu()},{signal:lifecycle.signal});
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&!pop.hidden){e.preventDefault();closeMenu(true)}
   else if(e.key==='/'&&pop.hidden&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'')&&!document.activeElement?.isContentEditable){
     e.preventDefault();toggle.click();search.focus({preventScroll:true})
   }
 },{signal:lifecycle.signal});
 document.addEventListener('w6-insight-view',e=>{insightView=e.detail;updateMenu()},{signal:lifecycle.signal});
 updateMenu();
 const exportScript=document.createElement('script');exportScript.src=new URL('../management/report-export.js?v=3',location.href).href;
 exportScript.onload=()=>!lifecycle.signal.aborted&&window.W6ReportExport?.mount(exportPanel);
 exportScript.onerror=()=>{exportPanel.textContent='Report export could not be loaded. Refresh to retry.'};if(window.W6ReportExport)exportScript.onload();else document.head.append(exportScript);
 const commandScript=document.createElement('script');commandScript.src=new URL('../management/command-center.js?v=2',location.href).href;
 commandScript.onload=()=>!lifecycle.signal.aborted&&window.W6CommandCenter?.mount({host:commandPanel,quick:shortcuts,navigate:goTo});
 commandScript.onerror=()=>{commandPanel.textContent='Command center could not be loaded. Refresh to retry.'};if(window.W6CommandCenter)commandScript.onload();else document.head.append(commandScript);
 const briefingScript=document.createElement('script');briefingScript.src=new URL('../management/daily-briefing.js?v=2',location.href).href;
 briefingScript.onload=()=>!lifecycle.signal.aborted&&window.W6DailyBriefing?.mount(briefing,view=>openInsight(view));
 briefingScript.onerror=()=>{briefing.textContent='Daily briefing could not be loaded. Refresh the dashboard to retry.'};
 if(window.W6DailyBriefing)briefingScript.onload();else document.head.append(briefingScript);
 let reportLoaded=false,reportBusy=false;
 async function loadReports(){
   if(reportBusy)return;reportBusy=true;
   const host=document.getElementById('report-list');host.textContent='Loading inbox…';
   try{
     const result=await W6Auth.request('/api/admin/site-reports');host.replaceChildren();
     const rows=result.reports||[];
     if(!rows.length)host.textContent='No reports yet.';
     for(const row of rows){
       const item=el('article','report-item');item.append(el('strong','',row.title),el('small','',row.category+' · '+new Date(row.createdAt).toLocaleString()+' · '+row.status),el('p','',row.details));
       const button=el('button','',row.status==='resolved'?'Reopen':'Mark resolved');button.onclick=async()=>{
         button.disabled=true;try{await W6Auth.request('/api/admin/site-reports/'+encodeURIComponent(row.id),{method:'PATCH',body:{status:row.status==='resolved'?'open':'resolved'}});loadReports()}catch(err){button.disabled=false;button.textContent=err.message}
       };item.append(button);host.append(item);
     }
     reportLoaded=true;
   }catch{host.textContent='Private inbox is unavailable until the backend update is enabled.'}
   finally{reportBusy=false}
 }
 document.getElementById('refresh-reports').onclick=loadReports;
 tabs.forEach(tab=>tab.addEventListener('click',()=>{
   if(tab.dataset.masterTab==='platform')openInsight('overview');
   else showPanel(tab.dataset.masterTab);
   if(tab.dataset.masterTab==='reports'&&!reportLoaded)loadReports();

 }));
 const labels=[['active','Active now'],['members','Registered members'],['subscribers','Active subscribers'],['new24h','New members · 24h'],['saved','Saved places'],['pin_open','Pin opens'],['directions','Directions'],['website','Website clicks'],['phone','Phone taps']];
 const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};



let extendedInsights=false;
function dailyChart(id,rows,key){
 const host=document.getElementById(id);if(!host)return;host.replaceChildren();
 if(!Array.isArray(rows)||!rows.length){host.textContent='No daily records available.';return}
 const max=Math.max(1,...rows.map(x=>Number(x[key])||0)),chart=el('div','insight-bars');chart.setAttribute('role','img');chart.setAttribute('aria-label','Daily '+key+' counts for the last 30 days');
 for(const row of rows){const n=Number(row[key])||0,bar=el('i','insight-bar');bar.style.height=(n/max*100)+'%';bar.title=row.date+': '+n;chart.append(bar)}
 const dates=el('div','insight-dates');dates.append(el('span','',rows[0].date.slice(5)),el('span','',rows.at(-1).date.slice(5)));host.append(chart,dates);
}
function renderRecentBleaf(rows){
 const daily=Array.from({length:30},(_,i)=>({date:new Date(Date.now()+7200000-(29-i)*86400000).toISOString().slice(0,10),bleaf:0}));
 const buckets=new Map(daily.map(row=>[row.date,row]));
 for(const row of rows){const time=Date.parse(row.at);if(!Number.isFinite(time)||row.event!=='website')continue;const bucket=buckets.get(new Date(time+7200000).toISOString().slice(0,10));if(bucket)bucket.bleaf++}
 for(const id of ['bleaf-daily','trend-bleaf']){dailyChart(id,daily,'bleaf');document.getElementById(id).previousElementSibling.textContent='Latest 30 tracked clicks · last 30 days'}
}
function renderInsights(data){
 for(const id of ['bleaf-daily','trend-bleaf'])document.getElementById(id).previousElementSibling.textContent='Daily tracked referral clicks';
 for(const [id,key] of [['bleaf-daily','bleaf'],['trend-pins','pin_open'],['trend-bleaf','bleaf'],['break-directions','directions'],['break-websites','website']])dailyChart(id,data.daily,key);
}
 async function loadInsights(){
   try{const data=await W6Auth.request('/api/admin/insights');if(lifecycle.signal.aborted)return;extendedInsights=true;renderInsights(data)}
   catch{if(lifecycle.signal.aborted)return;for(const id of ['trend-pins','break-directions','break-websites'])document.getElementById(id).textContent='Available after the backend insights update is enabled.'}
 }
 const colors=['#338653','#38bdf8','#a78bfa','#f5b942'];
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


 function trendLine(id,series,key){
   const host=document.getElementById(id);if(!host)return;
   host.replaceChildren();const points=series.slice(-7),ns='http://www.w3.org/2000/svg';
   if(!points.length){host.textContent='No activity recorded yet.';return}
   const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 350 140');svg.setAttribute('role','img');svg.setAttribute('aria-label',(key==='registrations'?'New members':'Recorded actions')+' over the last seven days');svg.classList.add('master-line-chart');
   const make=(tag,attrs)=>{const node=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);return node};
   for(let y=15;y<=115;y+=25)svg.append(make('line',{x1:8,x2:342,y1:y,y2:y,stroke:'#29382f','stroke-width':1}));
   const max=Math.max(1,...points.map(p=>Number(p[key])||0)),coords=points.map((p,j)=>[10+j*330/Math.max(1,points.length-1),115-(Number(p[key])||0)/max*95]);
   const line=coords.map(([x,y],j)=>(j?'L':'M')+x+','+y).join(' ');
   svg.append(make('path',{d:line+' L'+coords.at(-1)[0]+',115 L'+coords[0][0]+',115 Z',fill:'#338653','fill-opacity':'.13'}));
   svg.append(make('path',{d:line,fill:'none',stroke:'#abcab3','stroke-width':3,'stroke-linecap':'round','stroke-linejoin':'round'}));
   coords.forEach(([x,y],j)=>{const dot=make('circle',{cx:x,cy:y,r:3,fill:'#abcab3'});const title=make('title',{});title.textContent=points[j].date+': '+(Number(points[j][key])||0);dot.append(title);svg.append(dot)});
   const dates=el('div','master-line-dates');points.forEach(p=>dates.append(el('span','',String(p.date).slice(5))));host.append(svg,dates);
 }


function metricIcon(key){
 const ns='http://www.w3.org/2000/svg',wrap=el('span','master-tile-icon'),svg=document.createElementNS(ns,'svg');
 const paths={
  active:['M3 12h4l3-7 4 14 3-7h4'],
  bleaf:['M20 4C10 4 5 8 5 15a5 5 0 0 0 5 5c7 0 10-7 10-16Z','M3 22c3-7 7-11 14-15'],
  members:['M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2','M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8','M20 21v-2a4 4 0 0 0-3-3.9','M16 3.1a4 4 0 0 1 0 7.8'],
  subscribers:['M12 3l8 4v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V7l8-4z','M9 12l2 2 4-4'],
  new24h:['M4 17l6-6 4 4 6-9','M15 6h5v5'],
  saved:['M12 21l-8-9a5 5 0 0 1 8-6 5 5 0 0 1 8 6l-8 9z'],
  visits:['M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0z','M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6'],
  pin_open:['M12 3v4m0 10v4M3 12h4m10 0h4','M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8'],
  directions:['M4 12l16-8-7 16-2-7-7-1z'],
  website:['M14 4h6v6','M20 4l-9 9','M11 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5'],
  phone:['M5 3l4 1 1 5-3 2c2 4 4 6 8 8l2-3 4 1v4C10 22 2 14 3 5l2-2z']
 };
 for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.8','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v);
 for(const d of paths[key]||paths.active){const p=document.createElementNS(ns,'path');p.setAttribute('d',d);svg.append(p)}
 wrap.setAttribute('aria-hidden','true');wrap.append(svg);return wrap;
}
function renderRatios(data){
 const host=document.getElementById('engagement-ratios');host.replaceChildren();
 const entries=[['Saved places',Number(data.saved)||0],['Site interactions',Object.values(data.counts||{}).reduce((a,b)=>a+Number(b||0),0)]],max=Math.max(1,...entries.map(x=>x[1]));
 for(const [label,n] of entries){const row=el('div','master-ratio'),head=el('div','master-ratio-head'),track=el('div','master-track'),fill=el('div','master-fill');head.append(el('span','',label),el('strong','',n.toLocaleString()));fill.style.width=n/max*100+'%';track.append(fill);row.append(head,track);host.append(row)}
}
function renderBleaf(n,total){
 const host=document.getElementById('bleaf-analytics');host.replaceChildren();
 const value=el('strong','bleaf-referral-value',n.toLocaleString()),caption=el('p','',total?'B-Leaf accounts for '+(n/total*100).toFixed(1)+'% of tracked website clicks.':'No website clicks recorded yet.');
 host.append(value,caption);
 if(total){const track=el('div','master-track'),fill=el('div','master-fill');fill.style.width=Math.min(100,n/total*100)+'%';track.append(fill);host.append(track)}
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
 function breakdown(counts,hostId='breakdown'){
   const host=document.getElementById(hostId);host.replaceChildren();const entries=[['pin_open','Pin opens'],['directions','Directions'],['website','Website clicks'],['phone','Phone taps']];
   const max=Math.max(1,...entries.map(([k])=>Number(counts[k])||0)),box=el('div','master-break');
   for(const [key,label] of entries){const n=Number(counts[key])||0,row=el('div','master-break-row'),track=el('div','master-track'),fill=el('div','master-fill');fill.style.width=n/max*100+'%';track.append(fill);row.append(el('span','',label),track,el('strong','',n.toLocaleString()));box.append(row)}host.append(box);
 }
 let busy=false;
 async function refresh(){
   if(busy)return;busy=true;
   const status=document.getElementById('master-status'),grid=document.getElementById('master-grid');
   try{
     const data=await W6Auth.request('/api/admin/site-analytics');if(lifecycle.signal.aborted)return;grid.replaceChildren();const secondary=document.getElementById('master-secondary');secondary.replaceChildren();
     for(const [key,label] of labels){const tile=el('article','master-tile'),icon=metricIcon(key);tile.dataset.metric=key;tile.append(icon,el('span','',label),el('strong','',Number(data[key]??data.counts?.[key]??0).toLocaleString()));(grid.children.length<4?grid:secondary).append(tile)}
     const linkTile=el('article','master-tile');linkTile.dataset.metric='bleaf';linkTile.append(metricIcon('bleaf'),el('span','','B-Leaf link clicks'),el('strong','','—'));secondary.append(linkTile);
     W6Auth.request('/api/analytics/summary?storeId=999999999').then(result=>{
       if(lifecycle.signal.aborted)return;const n=Number(result.counts?.website||0);linkTile.lastElementChild.textContent=n.toLocaleString();renderBleaf(n,Number(data.counts?.website||0));if(!extendedInsights)renderRecentBleaf(result.recent||[]);
     }).catch(()=>{document.getElementById('bleaf-analytics').textContent='Referral data unavailable.'});
     if(Array.isArray(data.series)){trendLine('overview-activity',data.series,'actions');trendLine('overview-members',data.series,'registrations');bars('actions-chart',data.series,'actions');bars('members-chart',data.series,'registrations')}
     drawMix(data.counts||{});breakdown(data.counts||{});breakdown(data.counts||{},'overview-breakdown');renderRatios(data);status.textContent='Live · Updated '+new Date(data.updatedAt).toLocaleTimeString();
   }catch(e){status.textContent=e.status===401?'Session expired. Sign in again.':'Analytics unavailable. Retrying…'}
   finally{busy=false}
 }
 refresh();loadInsights();const refreshTimer=setInterval(refresh,15000),insightTimer=setInterval(loadInsights,60000);
 window.addEventListener('w6-dashboard-dispose',()=>{clearInterval(refreshTimer);clearInterval(insightTimer)},{once:true});
}};
