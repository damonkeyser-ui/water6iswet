import test from 'node:test';
import assert from 'node:assert/strict';
import { applyReviewed, applyEvents, validateSource } from './places.mjs';
import { searchWeb } from './discovery.mjs';

const html = '<script id="w6-stores" type="application/json">[{"id":1,"name":"Existing","city":"Cape Town","slug":"existing"}]</script><script>const NEW_STORE_IDS = []; const EVENTS = [];</script>';
const review = { reviewed:true, independentSource:true, status:'OPERATIONAL', sourceUrls:['https://example.org/contact'],
  store:{name:'Example',city:'Cape Town',country:'South Africa',address:'1 Example Street',lat:-33.9,lng:18.4,type:'Grow Shop'} };

test('adds and updates reviewed stores, rejects duplicates and closed records', () => {
  const result = applyReviewed(html,[review]);
  assert.deepEqual(result.added,[2]);
  assert.match(result.output,/const NEW_STORE_IDS = \[2\]/);
  assert.deepEqual(applyReviewed(html,[{...review,id:1}]).updated,[1]);
  for (const patch of [{status:'CLOSED_PERMANENTLY'},{reviewed:false},{sourceUrls:['https://maps.google.com/x']},
    {store:{...review.store,name:'Existing'}}]) assert.throws(()=>applyReviewed(html,[{...review,...patch}]));
  assert.equal(validateSource('https://example.org/contact'),true);
});

test('events require a future valid date and independent sources', () => {
  const event={title:'Policy meeting',day:'23',month:'Apr',year:2027,city:'Cape Town',loc:'City Hall',country:'South Africa',lat:-33.9,lng:18.4};
  const item={reviewed:true,status:'SCHEDULED',sourceUrls:['https://example.org/event'],event};
  assert.deepEqual(applyEvents(html,[item],'2026-12-21').added,[1]);
  assert.throws(()=>applyEvents(html,[item],'2028-01-01'));
  assert.throws(()=>applyEvents(html,[item,item],'2026-12-21'));
  assert.throws(()=>applyEvents(html,[{...item,event:{...event,day:'31'}}],'2026-12-21'));
});

test('search obeys limits and stops on quota errors', async () => {
  let calls=0;
  const result=await searchWeb(['one','two'],{key:'test',limit:1,pause:async()=>{},
    fetcher:async()=>{calls++;return {ok:true,json:async()=>({results:[]})};}});
  assert.equal(calls,1);
  assert.equal(result.remainingQueries,1);
  await assert.rejects(searchWeb(['one'],{key:'test',fetcher:async()=>({status:429})}),/quota/);
  const brave=await searchWeb(['one'],{key:'test',provider:'brave',fetcher:async()=>({ok:true,json:async()=>({web:{results:[{title:'A',url:'https://example.org'}]}})})});
  assert.equal(brave.results[0].leads[0].title,'A');
});

test('Exa uses its search endpoint and returns highlights', async () => {
  const result=await searchWeb(['test'],{key:'test',provider:'exa',fetcher:async (url,options)=>{
    assert.equal(url,'https://api.exa.ai/search');
    assert.equal(options.headers['x-api-key'],'test');
    assert.equal(JSON.parse(options.body).query,'test');
    return {ok:true,json:async()=>({results:[{title:'Example',url:'https://example.org',highlights:['Lead']}]})};
  }});
  assert.equal(result.results[0].leads[0].snippet,'Lead');
});
