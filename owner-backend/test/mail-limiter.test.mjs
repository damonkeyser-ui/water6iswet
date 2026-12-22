import test from 'node:test';
import assert from 'node:assert/strict';
import { createMailLimiter } from '../mail-limiter.mjs';

test('recipient limits normalize addresses and expire', () => {
  let time = 0;
  const consume = createMailLimiter({ now: () => time, maxPerRecipient: 2, recipientWindowMs: 10_000 });
  assert.equal(consume(' User@example.com ').allowed, true);
  assert.equal(consume('user@example.com').allowed, true);
  assert.deepEqual(consume('USER@example.com'), { allowed: false, retryAfter: 10 });
  assert.equal(consume('other@example.com').allowed, true);
  time = 10_000;
  assert.equal(consume('user@example.com').allowed, true);
});
test('global limits and bounded recipient storage fail closed', () => {
  let time = 0;
  const consume = createMailLimiter({ now: () => time, maxGlobal: 2, globalWindowMs: 20_000, maxRecipients: 1, recipientWindowMs: 10_000 });
  assert.equal(consume('a@example.com').allowed, true);
  assert.equal(consume('b@example.com').allowed, false);
  assert.equal(consume('a@example.com').allowed, true);
  time = 10_000;
  assert.equal(consume('b@example.com').allowed, false);
  time = 20_000;
  assert.equal(consume('b@example.com').allowed, true);
});
test('invalid addresses do not consume global capacity', () => {
  const consume = createMailLimiter({ maxGlobal: 1 });
  consume('invalid');
  assert.equal(consume('a@example.com').allowed, true);
  assert.equal(consume('b@example.com').allowed, false);
});
