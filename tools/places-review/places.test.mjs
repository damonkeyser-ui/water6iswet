import test from 'node:test';
import assert from 'node:assert/strict';
import { applyReviewed, searchPlaces, validateSource } from './places.mjs';

const html = '<script id="w6-stores" type="application/json">[{"id":1,"name":"Existing","city":"Cape Town","slug":"existing"}]</script><script>const NEW_STORE_IDS = [];</script>';
const review = {
  reviewed: true, independentSource: true, status: 'OPERATIONAL',
  sourceUrls: ['https://example.org/contact'],
  store: { name: 'Example', city: 'Cape Town', province: 'Western Cape', country: 'South Africa',
    address: '1 Example Street', lat: -33.9, lng: 18.4, type: 'Grow Shop' }
};

test('adds reviewed records and preserves the map shell', () => {
  const result = applyReviewed(html, [review]);
  assert.deepEqual(result.added, [2]);
  assert.match(result.output, /const NEW_STORE_IDS = \[2\]/);
  assert.match(result.output, /"name":"Existing"/);
});
test('rejects closed, unreviewed, duplicate and Google-only records', () => {
  for (const patch of [
    { status: 'CLOSED_PERMANENTLY' }, { reviewed: false },
    { sourceUrls: ['https://maps.google.com/example'] },
    { store: { ...review.store, name: 'Existing' } }
  ]) assert.throws(() => applyReviewed(html, [{ ...review, ...patch }]));
  assert.equal(validateSource('https://example.org/contact'), true);
});
test('updates by ID without creating a duplicate', () => {
  const result = applyReviewed(html, [{ ...review, id: 1, store: { ...review.store, name: 'Existing' } }]);
  assert.deepEqual(result.updated, [1]);
  assert.deepEqual(result.added, []);
});
test('search respects request budget and stops on quota errors', async () => {
  let calls = 0;
  const result = await searchPlaces(['one', 'two'], { key: 'test', limit: 1, pause: async () => {},
    fetcher: async () => { calls++; return { ok: true, status: 200, json: async () => ({ places: [] }) }; } });
  assert.equal(calls, 1);
  assert.equal(result.remainingQueries, 1);
  await assert.rejects(searchPlaces(['one'], { key: 'test', fetcher: async () => ({ status: 429 }) }), /quota/);
});
