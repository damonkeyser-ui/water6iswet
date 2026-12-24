const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');

test('map and account inline scripts compile', async () => {
  for (const name of ['index.html','user/dashboard.html','user/index.html','user/auth-actions.html','user/plans.html']) {
    const html = await fs.readFile(path.join(root,name),'utf8');
    for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      if (/\bsrc=|application\/(?:json|ld\+json)/i.test(match[1])) continue;
      assert.doesNotThrow(() => new vm.Script(match[2]), name);
    }
  }
});

test('map and account navigation stays in one document in mobile WebKit', async () => {
  const {webkit, devices} = require('playwright');
  const assets = new Map([
    ['leaflet.min.js',require.resolve('leaflet/dist/leaflet.js')],
    ['leaflet.min.css',require.resolve('leaflet/dist/leaflet.css')],
    ['leaflet.markercluster.min.js',require.resolve('leaflet.markercluster/dist/leaflet.markercluster.js')],
    ['MarkerCluster.min.css',require.resolve('leaflet.markercluster/dist/MarkerCluster.css')],
    ['MarkerCluster.Default.min.css',require.resolve('leaflet.markercluster/dist/MarkerCluster.Default.css')]
  ]);
  const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
  const user = {id:1, name:'Test Master', email:'test@example.com', role:'master', plan:'free'};
  const server = http.createServer(async (req,res) => {
    try {
      const url = new URL(req.url,'http://localhost');
      if (url.pathname.startsWith('/api/')) {
        const data = url.pathname === '/api/auth/me' ? {user} :
          url.pathname === '/api/user/data' ? {saved:[],visited:[]} :
          url.pathname === '/api/billing/access' ? {access:true} :
          {counts:{},series:[],recent:[],services:{},alerts:[],updatedAt:new Date().toISOString()};
        res.writeHead(200,{'content-type':'application/json'});res.end(JSON.stringify(data));return;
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
    browser = await webkit.launch();
    const base = 'http://127.0.0.1:'+server.address().port;
    const context = await browser.newContext({...devices['iPhone 13'],serviceWorkers:'block'});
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
    await page.waitForFunction(() => window.map && window.map._loaded);
    const motion = await page.evaluate(() => {
      const m = window.map;
      m.panBy([20,0], {animate:true});
      const panRunning = Boolean(m._panAnim && m._panAnim._inProgress);
      const zoom = m.getZoom();
      m.setZoom(Math.min(19,zoom+1), {animate:true});
      return {
        panRunning, zoomRunning:Boolean(m._animatingZoom),
        zoomChanged:m.getZoom() === Math.min(19,zoom+1),
        inertia:m.options.inertia, zoomAnimation:m.options.zoomAnimation,
        fadeAnimation:m.options.fadeAnimation,
        paneTransition:getComputedStyle(m.getPane('mapPane')).transitionDuration
      };
    });
    assert.deepEqual(motion,{panRunning:false,zoomRunning:false,zoomChanged:true,
      inertia:false,zoomAnimation:false,fadeAnimation:false,paneTransition:'0s'});
    await page.evaluate(() => {window.__navigationTestMarker = 'same-document';});
    const documentRequests = [];
    page.on('request', req => {if(req.isNavigationRequest() && req.resourceType()==='document')documentRequests.push(req.url());});
    await page.locator('#w6-profile-btn').click();
    await page.locator('.master-shell').waitFor({state:'visible'});
    await page.locator('.master-shell').getByText('Switch to user').click();
    await page.locator('.hub-shell').waitFor({state:'visible'});
    await page.locator('.hub-shell').getByText('Switch to master').filter({visible:true}).first().click();
    await page.locator('.master-shell').waitFor({state:'visible'});
    await page.locator('.master-shell').getByText('Open map').click();
    await page.locator('#w6-profile-btn').waitFor({state:'visible'});
    assert.equal(await page.evaluate(() => window.__navigationTestMarker),'same-document');
    assert.deepEqual(documentRequests,[]);
    await context.close();

    const direct = await browser.newContext({...devices['iPhone 13'],serviceWorkers:'block'});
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
    const directRequests = [];
    directPage.on('request',req=>{if(req.isNavigationRequest() && req.resourceType()==='document')directRequests.push(req.url());});
    await directPage.locator('.hero').getByText('Explore map').click();
    await directPage.locator('#w6-profile-btn').waitFor({state:'visible'});
    assert.equal(await directPage.evaluate(() => window.__navigationTestMarker),'direct-document');
    assert.deepEqual(directRequests,[]);
    await direct.close();
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});


test('map source contains no authored motion effects', async () => {
  const html = await fs.readFile(path.join(root,'index.html'),'utf8');
  for (const match of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    assert.doesNotMatch(match[1],/@(?:-webkit-)?keyframes\b/i);
    for (const rule of match[1].matchAll(/(?:^|[;{])\s*(?:-webkit-)?(?:animation|transition)(?:-[\w-]+)?\s*:\s*([^;{}]+)/gim))
      assert.match(rule[1],/^none\s*!important\s*$/i);
  }
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(m => !/\bsrc=|application\/(?:json|ld\+json)/i.test(m[1])).map(m => m[2]).join('\n');
  assert.doesNotMatch(scripts,/\banimate\s*:\s*true\b|\bzoomAnimation\s*:\s*true\b|\binertia\s*:\s*true\b/);
  const controls = await fs.readFile(path.join(root,'smooth-map.js'),'utf8');
  assert.doesNotMatch(controls,/transition\s*:\s*transform|@keyframes/i);
});
