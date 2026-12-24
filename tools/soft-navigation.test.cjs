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
    await page.evaluate(() => {window.__navigationTestMarker = 'same-document';});
    const historyLength = await page.evaluate(() => history.length);
    const documentRequests = [];
    page.on('request', req => {if(req.isNavigationRequest() && req.resourceType()==='document')documentRequests.push(req.url());});
    await page.locator('#w6-profile-btn').tap();
    await page.locator('.master-shell').waitFor({state:'visible'});
    await page.locator('.master-shell').getByText('Switch to user').tap();
    await page.locator('#w6-dashboard-mount:not([data-w6-loading]) .hub-shell').waitFor({state:'visible'});
    console.log('USER NAV STATE',await page.evaluate(()=>({
      path:location.pathname,view:new URL(location.href).searchParams.get('view'),
      mode:new URL(location.href).searchParams.get('mode'),
      bottom:document.querySelectorAll('.bottom-nav').length,
      pages:[...document.querySelectorAll('[data-page]')].map(x=>x.dataset.page).slice(0,12)
    })));
    await page.locator('[data-page="visits"]:visible').first().tap();
    await page.locator('[data-page="profile"]:visible').first().tap();
    await page.locator('.hub-shell').getByText('Switch to master').filter({visible:true}).first().tap();
    await page.locator('.master-shell').waitFor({state:'visible'});
    await page.locator('.master-shell').getByText('Open map').tap();
    await page.locator('#w6-profile-btn').waitFor({state:'visible'});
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
    assert.equal(await directPage.evaluate(() => window.__navigationTestMarker),'direct-document');
    assert.deepEqual(directRequests,[]);
    assert.equal(await directPage.evaluate(() => history.length),directHistoryLength);
    await direct.close();
  } finally {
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
  assert.match(nav,/data-w6-loading/);
  assert.match(nav,/w6-dashboard-ready/);
});
