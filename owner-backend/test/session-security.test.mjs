import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveSessionUser} from '../session-security.mjs';
const request=token=>({headers:{authorization:'Bearer '+token}});
test('active sessions resolve only their own account',()=>{
 const db={users:[{id:'a'},{id:'b'}],sessions:{abc:{userId:'a',expiresAt:200}}};
 assert.equal(resolveSessionUser(request('abc'),db,100).id,'a');
 assert.equal(resolveSessionUser(request('unknown'),db,100),null);
 assert.equal(resolveSessionUser(request('constructor'),db,100),null);
});
test('expired and malformed sessions are rejected and removed',()=>{
 const db={users:[{id:'a'}],sessions:{old:{userId:'a',expiresAt:100},bad:{userId:'a'}}};
 assert.equal(resolveSessionUser(request('old'),db,100),null);
 assert.equal(resolveSessionUser(request('bad'),db,100),null);
 assert.deepEqual(db.sessions,{});
});
test('revoked sessions and deleted accounts cannot authenticate',()=>{
 const db={users:[{id:'a'}],sessions:{abc:{userId:'a',expiresAt:200}}};
 delete db.sessions.abc;
 assert.equal(resolveSessionUser(request('abc'),db,100),null);
 db.sessions.abc={userId:'missing',expiresAt:200};
 assert.equal(resolveSessionUser(request('abc'),db,100),null);
});
test('legacy session header is supported',()=>{
 const db={users:[{id:'a'}],sessions:{abc:{userId:'a',expiresAt:200}}};
 assert.equal(resolveSessionUser({headers:{'x-session-token':'abc'}},db,100).id,'a');
});
