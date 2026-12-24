const {test} = require('node:test');
const assert = require('node:assert/strict');
const {webkit, devices} = require('playwright');

test('deployed map and account navigation on mobile WebKit', {timeout:180000}, async () => {
  const browser = await webkit.launch();
  const origin = 'https://water6iswet.pages.dev';
  const user = {id:1,name:'Test Master',email:'test@example.com',role:'master',plan:'free'};
  try {
    for (const start of ['/?w6open=1','/user/dashboard.html?view=home&mode=member']) {
      const context = await browser.newContext({...devices['iPhone 13'],serviceWorkers:'allow'});
      await context.addInitScript(({origin,user}) => {
        if(location.origin!==origin)return;
        localStorage.setItem('w6_auth_token','test-token');
        localStorage.setItem('w6_auth_user',JSON.stringify(user));
        const original=window.fetch.bind(window);
        window.fetch=(input,options)=>{
          const u=new URL(typeof input==='string'?input:input.url||String(input),location.href);
          if(!u.pathname.startsWith('/api/'))return original(input,options);
          const path=u.pathname;
          const data=path==='/api/auth/me'?{user}:path==='/api/user/data'?{saved:[],visited:[]}:
            path==='/api/billing/access'?{access:true,plan:'free',status:'Test'}:
            {counts:{},series:[],recent:[],services:{},alerts:[],updatedAt:new Date().toISOString()};
          return Promise.resolve(new Response(JSON.stringify(data),{status:200,headers:{'content-type':'application/json'}}));
        };
      },{origin,user});
      await context.route(/\/api\//,async route => {
        const u=new URL(route.request().url()), path=u.pathname; api.push(u.origin+path);
        const body=path==='/api/auth/me'?{user}:path==='/api/user/data'?{saved:[],visited:[]}:
          path==='/api/billing/access'?{access:true,plan:'free',status:'Test'}:
          {counts:{},series:[],recent:[],services:{},alerts:[],updatedAt:new Date().toISOString()};
        await route.fulfill({status:200,headers:{
          'content-type':'application/json','access-control-allow-origin':origin,
          'access-control-allow-methods':'GET,POST,PUT,DELETE,OPTIONS',
          'access-control-allow-headers':'authorization,content-type'
        },body:JSON.stringify(body)});
      });
      await context.route(/https:\/\/[^/]*(?:tile\.openstreetmap|basemaps\.cartocdn|tile\.basemaps)/,r=>r.abort());
      const page=await context.newPage(), docs=[], errors=[], api=[];
      page.on('request',r=>{if(r.isNavigationRequest()&&r.resourceType()==='document')docs.push(new URL(r.url()).pathname)});
      page.on('pageerror',e=>errors.push(e.message.slice(0,150)));
      try {
        await page.goto(origin+start,{waitUntil:'domcontentloaded',timeout:45000});
        if(start.startsWith('/?'))await page.locator('#w6-profile-btn').waitFor({state:'visible',timeout:30000});
        else await page.locator('.hub-shell').waitFor({state:'visible',timeout:30000});
        console.log('AUTH BEFORE',await page.evaluate(async()=>{try{return {token:!!window.W6Auth?.getToken(),role:(await window.W6Auth?.me(true))?.role}}catch(e){return {token:!!window.W6Auth?.getToken(),error:e.message,status:e.status}}}));
        docs.length=0;
        await page.evaluate(()=>{window.__w6DiagnosticMarker='present'});
        if(start.startsWith('/?')){
          await page.locator('#w6-profile-btn').click();
          await page.locator('.master-shell').waitFor({state:'visible',timeout:20000});
          await page.locator('.master-shell').getByText('Switch to user').click();
          await page.locator('.hub-shell').waitFor({state:'visible',timeout:20000});
          await page.locator('.hub-shell').getByText('Switch to master').filter({visible:true}).first().click();
          await page.locator('.master-shell').waitFor({state:'visible',timeout:20000});
          await page.locator('.master-shell').getByText('Open map').click();
          await page.locator('#w6-profile-btn').waitFor({state:'visible',timeout:20000});
        } else {
          await page.locator('.hero').getByText('Explore map').click();
          await page.locator('#w6-profile-btn').waitFor({state:'visible',timeout:20000});
        }
        assert.equal(await page.evaluate(()=>window.__w6DiagnosticMarker),'present','document was replaced');
        assert.deepEqual(docs,[],'document navigation occurred');
        console.log('PASS',start,'document requests',docs);
      } catch(e) {
        console.log('FAIL',start,'url',page.url(),'document requests',docs,'token after',await page.evaluate(()=>!!window.W6Auth?.getToken()),'page errors',errors,'API requests',api.slice(-15));
        throw e;
      } finally {await context.close()}
    }
  } finally {await browser.close()}
});
