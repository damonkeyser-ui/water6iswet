import test from 'node:test';
import assert from 'node:assert/strict';
import { createWindowLimiter, accountAbuseGuard } from './account-abuse-guard.mjs';

test('window limits expire and memory is bounded', () => {
  let time = 0;
  const consume = createWindowLimiter({ maxEntries: 1, now: () => time });
  assert.equal(consume('a', 2, 1000).allowed, true);
  assert.equal(consume('a', 2, 1000).allowed, true);
  assert.deepEqual(consume('a', 2, 1000), { allowed: false, retryAfter: 1 });
  assert.equal(consume('b', 2, 1000).allowed, false);
  time = 1000;
  assert.equal(consume('b', 2, 1000).allowed, true);
});

test('email requests share a budget across endpoints and case', () => {
  const guard = accountAbuseGuard();
  function request(path, email) {
    let status = 200, passed = false;
    const res = { setHeader() {}, status(n) { status = n; return this; }, json() { return this; } };
    guard({ method: 'POST', path, body: { email }, ip: '127.0.0.1' }, res, () => { passed = true; });
    return { status, passed };
  }
  assert.equal(request('/api/auth/register', ' Person@example.com ').passed, true);
  assert.equal(request('/api/account/forgot', 'person@example.com').passed, true);
  assert.equal(request('/api/account/resend', 'person@example.com').passed, true);
  assert.equal(request('/api/account/forgot', 'person@example.com').status, 429);
  assert.equal(request('/api/account/forgot', 'other@example.com').passed, true);
  assert.equal(request('/api/auth/login', 'person@example.com').passed, true);
});
