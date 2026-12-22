import test from 'node:test';
import assert from 'node:assert/strict';
import {createAnalyticsInsights} from './analytics-insights.mjs';

test('aggregates actions, logins and signed-in activity without exposing identities',()=>{
  const db={users:[{id:'member',role:'user',createdAt:new Date().toISOString()}],analytics:[]};
  let saves=0;const metrics=createAnalyticsInsights(db,()=>saves++);
  metrics.action('42','pin_open');metrics.action('999999999','website');metrics.auth(401);metrics.auth(429);
  assert.equal(metrics.heartbeat('member'),true);assert.equal(metrics.heartbeat('member'),false);
  metrics.live('pin_open','42');
  const result=metrics.snapshot(7,new Map([['42',{name:'Example',city:'Cape Town',type:'Dispensary'}]]));
  assert.equal(result.totals.actions,2);assert.equal(result.totals.bleaf,1);
  assert.equal(result.totals.loginRejected,1);assert.equal(result.totals.loginLimited,1);
  assert.equal(result.activeAccounts,1);assert.equal(result.topStores[0].name,'Example');
  assert.equal(result.liveFeed[0].place,'Example');assert.equal(JSON.stringify(result).includes('"member"'),false);
  metrics.removeUser('member');assert.equal(db.insightMetrics.memberDays.member,undefined);
  assert.ok(saves>=1);
});

test('imports retained events once and limits date ranges',()=>{
  const db={users:[],analytics:[{storeId:42,event:'directions',at:new Date().toISOString()}]};
  const first=createAnalyticsInsights(db,()=>{});
  assert.equal(first.snapshot(999,new Map()).period,30);
  const second=createAnalyticsInsights(db,()=>{});
  assert.equal(second.snapshot(7,new Map()).totals.directions,1);
});
