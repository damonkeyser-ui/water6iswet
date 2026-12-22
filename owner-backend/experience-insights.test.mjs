import test from 'node:test';
import assert from 'node:assert/strict';
import {createExperienceInsights} from './experience-insights.mjs';

test('search summaries reject raw queries and aggregate buckets without identities',()=>{
  const db={userData:{}},insights=createExperienceInsights(db,()=>{});
  assert.equal(insights.search('private search text','zero'),false);
  assert.equal(insights.search('All','invalid'),false);
  assert.equal(insights.search('Grow Shop','zero'),true);
  assert.equal(insights.search('All','many'),true);
  const today=new Date(Date.now()+7200000).toISOString().slice(0,10);
  const result=insights.snapshot([today],new Map());
  assert.equal(result.totals.zero,1);assert.equal(result.totals.many,1);
  assert.equal(result.byCategory['Grow Shop'].zero,1);
  assert.equal(JSON.stringify(result).includes('private search text'),false);
});
test('collection changes are idempotent and quality checks do not alter listings',()=>{
  const db={userData:{member:{saved:[{storeId:1}],visited:[{id:'2'}]}}};
  const insights=createExperienceInsights(db,()=>{});
  insights.collection({saved:[{id:1}],visited:[]},{saved:[{id:1}],visited:[{id:2}]});
  insights.collection({saved:[{id:1}],visited:[{id:2}]},{saved:[{id:1}],visited:[{id:2}]});
  const today=new Date(Date.now()+7200000).toISOString().slice(0,10);
  const listings=new Map([['1',{id:1,name:'Test',city:'Town'}],['2',{id:2,name:'Test',city:'Town',address:'Street',lat:0,lng:0,phone:'123'}]]);
  const result=insights.snapshot([today],listings);
  assert.equal(result.totals.visitedAdded,1);assert.equal(result.totals.savedAdded,0);
  assert.equal(result.totals.currentSaved,1);assert.equal(result.quality.duplicateNames,2);
  assert.equal(result.quality.missingCoordinates,1);assert.equal(result.quality.missingContact,1);
  assert.equal(listings.size,2);
});
