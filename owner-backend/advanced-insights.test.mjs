import test from 'node:test';
import assert from 'node:assert/strict';
import {createAdvancedInsights,deviceClass,resolveReportRange} from './advanced-insights.mjs';

test('validates custom ranges and classifies devices without raw identifiers',()=>{
  const now=Date.parse('2026-12-22T12:00:00Z');
  const r=resolveReportRange('2026-12-16','2026-12-22',now);
  assert.equal(r.days.length,7);assert.equal(r.previous[0],'2026-12-09');assert.equal(r.comparisonComplete,true);
  assert.throws(()=>resolveReportRange('2026-02-31','2026-03-01',now));
  assert.throws(()=>resolveReportRange('2026-12-22','2026-12-23',now));
  assert.equal(deviceClass('Mozilla iPhone'), 'iPhone');assert.equal(deviceClass('Android'), 'Android');
});

test('records funnel, device families, placements, billing and alert transitions',()=>{
  const db={users:[],insightMetrics:{days:{}}};let saves=0;
  const a=createAdvancedInsights(db,()=>saves++);
  const u={id:'u',role:'user',createdAt:new Date(Date.now()+1000).toISOString(),emailVerified:true};
  db.users.push(u);
  for(const step of ['checkout','paid','map'])assert.equal(a.milestone(u,step),true);
  assert.equal(a.milestone(u,'paid'),false);
  assert.equal(a.device('u','iPhone'),true);assert.equal(a.device('u','iPhone'),false);
  a.placement('map');a.billing('evt_1','activated');assert.equal(a.billing('evt_1','activated'),false);
  a.sampleBilling();for(let i=0;i<10;i++)a.auth(401);
  const ops={cpuPercent:null,memoryPercent:null,requests60m:0,baseline5m:0,uptimeSeconds:20};
  a.evaluate(ops);
  const day=new Date(Date.now()+7200000).toISOString().slice(0,10);
  const x=a.snapshot([day],new Map());
  assert.deepEqual(x.funnel,{registered:1,verified:1,checkout:1,paid:1,map:1});
  assert.equal(x.devices[0].name,'iPhone');assert.equal(x.placements[0].clicks,1);
  assert.equal(x.billing.activated,1);assert.equal(x.alerts.open[0].key,'Login pressure');
  assert.ok(saves>0);
});
