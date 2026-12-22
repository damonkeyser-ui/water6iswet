import test from 'node:test';
import assert from 'node:assert/strict';
import { registerAccountFlows } from '../account-flows.mjs';

test('reset links are single-use and revoke existing sessions', async () => {
  const keys=['BIRD_API_KEY','AUTH_EMAIL_FROM','DATABASE_URL'];
  const previous=Object.fromEntries(keys.map(k=>[k,process.env[k]]));
  const originalFetch=globalThis.fetch;
  Object.assign(process.env,{BIRD_API_KEY:'bk_us1_testkey',AUTH_EMAIL_FROM:'sender@example.com',DATABASE_URL:'test'});
  let message;
  globalThis.fetch=async(_url,options)=>{message=JSON.parse(options.body);return {ok:true}};
  const routes=new Map(), app={use(){},post:(path,handler)=>routes.set(path,handler)};
  const db={users:[{id:'u1',email:'user@example.com',role:'user',passwordHash:'old'}],sessions:{old:{userId:'u1'}}};
  const response=()=>({code:200,set(){return this},status(c){this.code=c;return this},json(v){this.body=v;return this}});
  try {
    registerAccountFlows(app,db,()=>{},{hashPassword:p=>'hash:'+p,newToken:()=> 'session',publicUser:u=>({id:u.id})});
    const res=response();
    await routes.get('/api/account/forgot')({body:{email:'user@example.com'}},res);
    assert.equal(res.code,200);
    const token=message.html.match(/reset=([a-f0-9]{64})/)[1];
    assert.ok(db.users[0].resetHash);
    const reset=routes.get('/api/account/reset'), done=response();
    reset({body:{token,password:'new-password'}},done);
    assert.equal(done.code,200);
    assert.equal(db.users[0].passwordHash,'hash:new-password');
    assert.deepEqual(db.sessions,{});
    const replay=response();reset({body:{token,password:'another-password'}},replay);
    assert.equal(replay.code,400);
  } finally {
    globalThis.fetch=originalFetch;
    for(const [k,v] of Object.entries(previous))if(v===undefined)delete process.env[k];else process.env[k]=v;
  }
});
