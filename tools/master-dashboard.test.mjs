import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('master dashboard scripts parse',()=>{
  for(const p of ['management/detail-guide.js','management/store-discovery.js','management/insight-studio.js','management/server-overview.js']){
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
test('new store notice keeps clear action and master-only search',()=>{
  const html=read('index.html'),start=html.indexOf('function newStoresHelpHtml'),part=html.slice(start,start+1800);
  assert.ok(part.includes('New stores are updated daily and will show here.'));
  assert.ok(part.includes('<strong style="color:var(--text)">Clear all</strong>'));
  assert.ok(!part.includes('<strong style="color:var(--text)">✕</strong>'));
  assert.ok(part.includes('window.w6CanManageMap?'));
});
