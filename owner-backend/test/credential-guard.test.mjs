import test from 'node:test';
import assert from 'node:assert/strict';
import { containsCredential } from '../../tools/check-secrets.mjs';

test('credential guard detects recognizable secrets without printing them', () => {
  assert.equal(containsCredential('bk_eu1_'+'a'.repeat(24)),true);
  assert.equal(containsCredential('postgres'+'ql://user:password@example.test/db'),true);
  assert.equal(containsCredential('window.W6_OWNER_API = "https://example.test"'),false);
});
