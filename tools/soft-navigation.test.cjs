const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const engine = process.env.W6_BROWSER === 'chromium' ? 'chromium' : 'webkit';
const device = engine === 'chromium' ? 'Pixel 7' : 'iPhone 13';


test('map and account inline scripts compile', async () => {
  for (const name of ['index.html','user/dashboard.html','user/index.html','user/auth-actions.html','user/plans.html']) {
    const html = await fs.readFile(path.join(root,name),'utf8');
    for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      if (/\bsrc=|application\/(?:json|ld\+json)/i.test(match[1])) continue;
      assert.doesNotThrow(() => new vm.Script(match[2]), name);
    }
  }
});

test('map and account navigation stays in one document in mobile '+engine, async () => {
  const {webkit, chromium, devices} = require('playwright');
  const assets = new Map([
    ['leaflet.min.js',require.resolve('leaflet/dist/leaflet.js')],
    ['leaflet.min.css',require.resolve('leaflet/dist/leaflet.css')],
    ['leaflet.markercluster.min.js',require.resolve('leaflet.markercluster/dist/leaflet.markercluster.js')],
    ['MarkerCluster.min.css',require.resolve('leaflet.markercluster/dist/MarkerCluster.css')],
    ['MarkerCluster.Default.min.css',require.resolve('leaflet.markercluster/dist/MarkerCluster.Default.css')]
  ]);
  const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
  const user = {id:1, name:'Test Master', email:'test@example.com', role:'master', plan:'free'};
  let holdAccountData=true, authChecks=0, holdStyles=true, releaseStyles, notifyStyle;
  const styleRequested=new Promise(resolve=>{notifyStyle=resolve});
  const styleGate=new Promise(resolve=>{releaseStyles=()=>{holdStyles=false;resolve()}});

  const waiting=[];
  const release=()=>{holdAccountData=false;waiting.splice(0).forEach(resolve=>resolve())};
  const server = http.createServer(async (req,res) => {
    try {
      const url = new URL(req.url,'http://localhost');
      if (url.pathname.startsWith('/api/')) {
        if(url.pathname==='/api/auth/me')authChecks++;
        if(holdAccountData && (url.pathname==='/api/user/data' || (url.pathname==='/api/billing/access'&&!url.searchParams.has('source'))))
          await new Promise(resolve=>waiting.push(resolve));
        const identity = req.headers.authorization === 'Bearer test-member'
          ? {id:2,name:'Test Member',email:'member@example.com',role:'member',plan:'free'} : user;
        const data = url.pathname === '/api/auth/me' ? {user:identity} :
          url.pathname === '/api/user/data' ? {saved:[],visited:[]} :
          url.pathname === '/api/billing/access' ? {access:true,plan:'free',status:'active',endsAt:null} :
          {counts:{},series:[],recent:[],services:{},alerts:[],updatedAt:new Date().toISOString()};
        res.writeHead(200,{'content-type':'application/json'});res.end(JSON.stringify(data));return;
      }
      if(holdStyles && url.pathname==='/user/dashboard-theme.css'){
        notifyStyle();await styleGate;
      }
      let pathname = decodeURIComponent(url.pathname);
      if (pathname.endsWith('/')) pathname += 'index.html';
      const file = path.resolve(root,'.'+pathname);
      if (!file.startsWith(root+path.sep)) {res.writeHead(403);res.end();return;}
      const body = await fs.readFile(file);
      res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream'});res.end(body);
    } catch {res.writeHead(404);res.end();}
  });
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  let browser;
  try {
    browser = await (engine === 'chromium' ? chromium : webkit).launch();
    const base = 'http://127.0.0.1:'+server.address().port;
    const context = await browser.newContext({...devices[device],serviceWorkers:'block'});
    await context.addInitScript(() => {
      localStorage.setItem('w6_auth_token','test-token');
      localStorage.setItem('w6_auth_user',JSON.stringify({id:1,name:'Test Master',role:'master',plan:'free'}));
    });
    await context.route(/^https:\/\//, async route => {
      const url = new URL(route.request().url());
      const file = url.hostname === 'cdnjs.cloudflare.com' ? assets.get(url.pathname.split('/').pop()) : null;
      if (!file) {await route.abort();return;}
      await route.fulfill({path:file,contentType:types[path.extname(file)]||'text/plain'});
    });
    const page = await context.newPage();
    await page.goto(base+'/?w6open=1');
    await page.locator('#w6-profile-btn').waitFor({state:'visible'});
    async function assertMapVisible(p){
      await p.waitForFunction(()=>{
        const map=document.querySelector('#map'),app=document.querySelector('#app');
        const rect=map?.getBoundingClientRect();
        return !!(window.map && app?.classList.contains('on') && rect?.width>0 && rect?.height>0 &&
          map.querySelector('.leaflet-map-pane') && !document.querySelector('#w6-dashboard-mount') &&
          getComputedStyle(map).visibility!=='hidden');
      },null,{timeout:20000});
    }
    await assertMapVisible(page);
    await page.locator('.bleaf-link').tap();
    const browserPrompt=page.locator('#w6-bleaf-dialog');
    await browserPrompt.waitFor({state:'visible'});
    assert.equal(await browserPrompt.getByRole('link',{name:/Open B-Leaf SA/}).getAttribute('href'),'https://b-leaf.co.za/');
    const box=await browserPrompt.boundingBox(),viewport=page.viewportSize();
    assert.ok(Math.abs(box.x+box.width/2-viewport.width/2)<3 && Math.abs(box.y+box.height/2-viewport.height/2)<3,'browser prompt is centered');
    assert.equal(await browserPrompt.locator('.w6-bleaf-open').evaluate(el=>getComputedStyle(el).borderTopWidth),'0px');
    assert.equal(await browserPrompt.evaluate(el=>document.activeElement===el),true,'dialog receives initial focus');
    assert.equal(await browserPrompt.locator('.w6-bleaf-open').evaluate(el=>getComputedStyle(el).outlineStyle),'none','no double focus ring');
    await browserPrompt.getByRole('button',{name:'Copy link'}).tap();
    await browserPrompt.getByRole('status').waitFor({state:'visible'});
    await browserPrompt.getByRole('button',{name:'Cancel'}).tap();
    await browserPrompt.waitFor({state:'detached'});
    const zoom=await page.evaluate(()=>({zoom:window.map.getZoom(),animated:window.map.options.zoomAnimation,threshold:window.map.options.zoomAnimationThreshold}));
    assert.equal(zoom.animated,true,'map zoom animation is enabled');
    assert.equal(zoom.threshold,6);
    await page.evaluate(()=>{
      window.__zoomTrace=[];
      for(const id of ['zoom-in','zoom-out'])document.getElementById(id).addEventListener('click',()=>window.__zoomTrace.push([id,window.map.getZoom(),Date.now()]),true);
      window.map.on('zoomstart zoomend',e=>window.__zoomTrace.push([e.type,window.map.getZoom(),Date.now()]));
    });
    await page.locator('#zoom-in').tap();
    await page.waitForFunction(z=>window.map.getZoom()>z && !window.map.getContainer().querySelector('.leaflet-zoom-anim') && !window.map._animatingZoom,zoom.zoom);
    await page.locator('#zoom-out').tap();
    try {
      await page.waitForFunction(z=>window.map.getZoom()===z && !window.map.getContainer().classList.contains('leaflet-zoom-anim'),zoom.zoom,{timeout:5000});
    } catch(error) {
      console.log('ZOOM TRACE',JSON.stringify(await page.evaluate(()=>({trace:window.__zoomTrace,zoom:window.map.getZoom(),classes:window.map.getContainer().className,animating:window.map._animatingZoom}))));
      throw error;
    }
    await page.evaluate(() => {window.__navigationTestMarker = 'same-document';});
    const historyLength = await page.evaluate(() => history.length);
    const documentRequests = [];
    page.on('request', req => {if(req.isNavigationRequest() && req.resourceType()==='document')documentRequests.push(req.url());});
    await page.locator('#w6-profile-btn').tap();
    await Promise.race([styleRequested,new Promise((_,reject)=>setTimeout(()=>reject(Error('Styles not requested')),10000))]);
    assert.equal(await page.locator('.hub-shell:visible').count(),0,'unstyled account UI must not appear while styles load');
    await assertMapVisible(page);
    releaseStyles();
    await page.locator('.master-shell').waitFor({state:'visible'});
    await page.locator('.master-shell').getByText('Switch to user').tap();
    await page.locator('#w6-dashboard-mount:not([data-w6-loading]) .hub-shell').waitFor({state:'visible'});
    assert.deepEqual(await page.evaluate(()=>{
      const s=getComputedStyle(document.documentElement),icon=document.querySelector('.hub-shell .hub-icon');
      return [s.getPropertyValue('--w6-hub-css-ready').trim(),s.getPropertyValue('--w6-theme-css-ready').trim(),
        s.getPropertyValue('--w6-master-css-ready').trim(),icon?getComputedStyle(icon).width:null];
    }),['1','1','1','20px'],'dashboard is styled before it becomes visible');
    console.log('USER NAV STATE',await page.evaluate(()=>({
      path:location.pathname,view:new URL(location.href).searchParams.get('view'),
      mode:new URL(location.href).searchParams.get('mode'),
      bottom:document.querySelectorAll('.bottom-nav').length,
      pages:[...document.querySelectorAll('[data-page]')].map(x=>x.dataset.page).slice(0,12)
    })));
    assert.ok(holdAccountData,'account API remains deliberately pending');
    assert.equal(await page.locator('.master-shell').count(),0,'master dashboard is absent in user view');
    assert.equal(await page.locator('#report-inbox').count(),0,'private admin inbox action is absent from user view');
    await page.locator('.hero a').tap();
    await assertMapVisible(page);
    await page.waitForFunction(()=>window.w6MapViewMode==='member'&&!window.w6CanManageMap);
    assert.deepEqual(await page.evaluate(()=>{
      const list=getFiltered(), shop=list.find(s=>s.phone&&s.instagram)||list[0];
      openModal(shop);
      const card=document.querySelector('#modal-box');
      const result={
        saOnly:list.every(s=>W6VisitRegions.isSouthAfrica(s)),
        noFacilities:list.every(s=>!['facility','processing','testing','farm'].includes(storeCategory(s))),
        saEvents:liveEvents().every(s=>W6VisitRegions.isSouthAfrica(s)),
        admin:!!card.querySelector('.edit-section,[data-act="route"],[data-act="hide"],[data-act="closed"]'),
        actions:['fav','profile-visit','directions'].every(a=>!!card.querySelector('[data-act="'+a+'"]')),
        google:!!card.querySelector('a[href*="google.com/search"]')
      };
      closeModal();return result;
    }),{saOnly:true,noFacilities:true,saEvents:true,admin:false,actions:true,google:true},'user map has only public features');
    await page.locator('#w6-profile-btn').tap();
    await page.locator('.hub-shell').waitFor({state:'visible'});
    await page.locator('.hub-shell [data-bleaf-browser]').tap();
    await browserPrompt.waitFor({state:'visible'});
    assert.match(await browserPrompt.locator('#w6-bleaf-affiliate-tip').textContent(),/scroll down.*affiliate|affiliate.*scroll down/i);
    await browserPrompt.getByRole('button',{name:'Cancel'}).tap();
    await browserPrompt.waitFor({state:'detached'});
    const checksBefore=authChecks;
    await page.locator('[data-page="visits"]:visible').first().tap();
    await page.locator('[data-page="profile"]:visible').first().tap();
    const danger=page.locator('#account-deletion');
    await danger.waitFor({state:'visible'});
    assert.equal(await danger.evaluate(el=>getComputedStyle(el).borderTopColor),'rgb(239, 68, 68)');
    await danger.locator('summary').tap();
    assert.equal(await danger.locator('.danger-submit').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(220, 38, 38)');
    await danger.locator('#cancel-delete').tap();
    const reportNav=page.locator('.bottom-nav button[data-page="report"]');
    await reportNav.hover();
    assert.equal(await reportNav.locator('span').last().evaluate(el=>getComputedStyle(el).color),'rgb(232, 240, 233)','hover label remains light');
    assert.equal(await reportNav.evaluate(el=>getComputedStyle(el,'::before').content),'none','no second navigation border');
    await page.locator('.hub-shell').getByText('Switch to master').filter({visible:true}).first().tap();
    await page.locator('.master-shell').waitFor({state:'visible'});
    assert.equal(authChecks,checksBefore,'switching reuses the verified session');
    await page.locator('.master-shell').getByText('Switch to user').tap();
    await page.locator('.hub-shell').waitFor({state:'visible'});
    await page.locator('.hub-shell').getByText('Switch to master').filter({visible:true}).first().tap();
    await page.locator('.master-shell').waitFor({state:'visible'});
    assert.equal(authChecks,checksBefore,'repeated switching does not recheck the session');
    release();
    await page.locator('.master-shell').getByText('Open map').tap();
    await page.locator('#w6-profile-btn').waitFor({state:'visible'});
    await assertMapVisible(page);
    await page.waitForFunction(()=>window.w6CanManageMap===true);
    assert.equal(await page.evaluate(() => window.__navigationTestMarker),'same-document');
    assert.deepEqual(documentRequests,[]);
    assert.equal(await page.evaluate(() => history.length),historyLength,'internal screens must not add history entries');
    await context.close();

    const direct = await browser.newContext({...devices[device],serviceWorkers:'block'});
    await direct.addInitScript(() => {
      localStorage.setItem('w6_auth_token','test-token');
      localStorage.setItem('w6_auth_user',JSON.stringify({id:1,name:'Test Master',role:'master',plan:'free'}));
    });
    await direct.route(/^https:\/\//, async route => {
      const u = new URL(route.request().url());
      const file = u.hostname === 'cdnjs.cloudflare.com' ? assets.get(u.pathname.split('/').pop()) : null;
      if (!file) {await route.abort();return;}
      await route.fulfill({path:file,contentType:types[path.extname(file)]||'text/plain'});
    });
    const directPage = await direct.newPage();
    await directPage.goto(base+'/user/dashboard.html?view=home&mode=member');
    await directPage.locator('.hub-shell').waitFor({state:'visible'});
    await directPage.evaluate(() => {window.__navigationTestMarker = 'direct-document';});
    const directHistoryLength = await directPage.evaluate(() => history.length);
    const directRequests = [];
    directPage.on('request',req=>{if(req.isNavigationRequest() && req.resourceType()==='document')directRequests.push(req.url());});
    await directPage.locator('.hero').getByText('Explore map').tap();
    await directPage.locator('#w6-profile-btn').waitFor({state:'visible'});
    await assertMapVisible(directPage);
    assert.ok(directRequests.length>=1,'standalone dashboard loads the real map document');
    await direct.close();
    const member = await browser.newContext({...devices[device],serviceWorkers:'block'});
    await member.addInitScript(()=>{
      localStorage.setItem('w6_auth_token','test-member');
      localStorage.setItem('w6_auth_user',JSON.stringify({id:2,role:'member'}));
    });
    await member.route(/^https:\/\//,async route=>{
      const u=new URL(route.request().url());
      const file=u.hostname==='cdnjs.cloudflare.com'?assets.get(u.pathname.split('/').pop()):null;
      if(!file){await route.abort();return}
      await route.fulfill({path:file,contentType:types[path.extname(file)]||'text/plain'});
    });
    const memberPage=await member.newPage();
    await memberPage.goto(base+'/?w6open=1&mode=master');
    await assertMapVisible(memberPage);
    await memberPage.waitForFunction(()=>window.w6MapViewMode==='member');
    assert.equal(await memberPage.evaluate(()=>window.w6CanManageMap),false,'a member cannot select master mode by URL');
    await memberPage.locator('#w6-profile-btn').tap();
    await memberPage.locator('.hub-shell').waitFor({state:'visible'});
    assert.equal(await memberPage.locator('[data-master-switch]:visible').count(),0,'members cannot switch to master');
    await member.close();
  } finally {
    releaseStyles(); release();
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});


test('internal navigation does not create browser history entries or use browser Back', async () => {
  const nav=await fs.readFile(path.join(root,'user/soft-navigation.js'),'utf8');
  const hub=await fs.readFile(path.join(root,'user/account-hub.js'),'utf8');
  const back=await fs.readFile(path.join(root,'user/back-navigation.js'),'utf8');
  for(const source of [nav,hub,back]) {
    assert.doesNotMatch(source,/history\.(?:pushState|back|forward|go)\s*\(/);
  }
  assert.doesNotMatch(nav,/document\.(?:open|write|close)\s*\(/);
  assert.doesNotMatch(nav,/window\.(?:setTimeout|setInterval|requestAnimationFrame)\s*=/);
  assert.match(nav,/setDashboardStyles\(false\)/);
  assert.match(hub,/W6Auth\.me\(true,true\)/);
});
