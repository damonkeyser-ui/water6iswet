import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { createLoginGuard } from '../login-guard.mjs';
const salt = '0123456789abcdef0123456789abcdef';
const stored = salt + ':' + crypto.scryptSync('correct password', salt, 32).toString('hex');
test('accepts existing hashes and rejects unknown users', async () => {
  const g = createLoginGuard();
  assert.equal((await g.verify({ip:'1',email:'a',password:'correct password',stored})).valid,true);
  assert.equal((await g.verify({ip:'1',email:'b',password:'correct password'})).valid,false);
});
test('limits repeated failures for the same address and IP', async () => {
  const g = createLoginGuard({maxFailures:2});
  const input = {ip:'1',email:'a',password:'wrong',stored};
  assert.equal((await g.verify(input)).valid,false);
  assert.equal((await g.verify(input)).valid,false);
  assert.equal((await g.verify(input)).limited,true);
  assert.equal((await g.verify({...input,ip:'2',password:'correct password'})).valid,true);
});
test('rejects malformed hashes', async () => {
  assert.equal((await createLoginGuard().verify({ip:'1',email:'a',password:'x',stored:'bad'})).valid,false);
});
