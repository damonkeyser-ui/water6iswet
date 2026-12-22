import test from 'node:test';
import assert from 'node:assert/strict';
import { validateState } from '../validate-state.mjs';

test('snapshot validation checks account and session references without returning secrets', () => {
  const state={users:[{id:'u1',email:'a@example.com',passwordHash:'private'}],sessions:{token:{userId:'u1'}},claims:[],userData:{}};
  assert.deepEqual(validateState(state),{users:1,sessions:1,claims:0,userData:0});
  assert.throws(()=>validateState({...state,users:[...state.users,{id:'u2',email:'A@example.com'}]}));
  assert.throws(()=>validateState({...state,sessions:{token:{userId:'missing'}}}));
  assert.throws(()=>validateState({}));
});
