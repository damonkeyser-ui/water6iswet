import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('master dashboard scripts parse',()=>{
  for(const p of ['management/detail-guide.js','management/insight-studio.js','management/server-overview.js']){
    assert.doesNotThrow(()=>new vm.Script(read(p),{filename:p}));
  }
});
test('detail guidance covers reliability, quality and activity',()=>{
  const context={window:{}};vm.runInNewContext(read('management/detail-guide.js'),context);
  const guide=context.window.W6DetailGuide;
  for(const label of ['Reliability','API success · 60m','P95 latency','Missing address','Missing coordinates','No contact','Possible duplicates','B-Leaf clicks','Capacity guidance']){
    const sections=guide.get(label);assert.equal(sections.length,4);assert.ok(sections.every(s=>typeof s==='string'&&s.length>15));
  }
});
test('master dashboard loads guidance before the dashboard',()=>{
  const html=read('user/dashboard.html');
  assert.ok(html.indexOf('detail-guide.js')>=0);
  assert.ok(html.indexOf('detail-guide.js')<html.indexOf('master-dashboard.js'));
  assert.ok(read('management/insight-studio.js').includes('W6DetailGuide'));
  assert.ok(read('management/server-overview.js').includes('W6DetailGuide'));
});
test('new store notice retains clear action without search controls',()=>{
  const html=read('index.html'),start=html.indexOf('function newStoresHelpHtml'),part=html.slice(start,start+1800);
  assert.ok(part.includes('New stores are updated daily and will show here.'));
  assert.ok(part.includes('<strong style="color:var(--text)">Clear all</strong>'));
  assert.ok(!part.includes('<strong style="color:var(--text)">✕</strong>'));
  for(const path of ['index.html','user/dashboard.html','management/insight-studio.js']){
    assert.doesNotMatch(read(path),/store-discovery|W6StoreDiscovery|data-w6-discovery|Search new stores/);
  }
});
test('master and details load the forest green theme',()=>{
  assert.match(read('user/dashboard.html'),/master-dark\.css/);
  assert.match(read('management/analytics.html'),/master-dark\.css/);
  const css=read('management/master-dark.css');
  assert.match(css,/dialog\.w6-insight-dialog/);
  assert.match(css,/--master-selected:#19482a/);
});

test('obsolete public assets are excluded from the build',()=>{
  for(const path of ['user/preview-auth.js','shared/auth-client.js','shared/owner-config.js','RESTORE_MAP.txt']){
    assert.equal(existsSync(new URL('../'+path,import.meta.url)),false,path);
  }
  assert.ok(read('tools/build-pages.mjs').includes("const publicDirectories = ['user','management'];"));
});

test('navigation panels do not slide or use page view transitions',()=>{
  const map=read('index.html'),theme=read('user/dashboard-theme.css'),auth=read('user/user.css');
  for(const source of [map,theme])assert.doesNotMatch(source,/@view-transition|startViewTransition|page-navigation-static/);
  assert.doesNotMatch(auth,/\.dash-sidebar\{[^}]*?(?:translateX|transition:)/);
  assert.match(auth,/\.dash-sidebar\.open\{display:flex\}/);
  assert.doesNotMatch(map,/\.sidebar(?:\.open,\s*\.sidebar\.half-open)?\s*\{[^{}]*transition:\s*(?:max-height|min-height)/);
});
