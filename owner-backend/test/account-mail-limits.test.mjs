import test from 'node:test';
import assert from 'node:assert/strict';
import { registerAccountFlows } from '../account-flows.mjs';

test('repeated reset requests are limited before email delivery', async () => {
  const previous = Object.fromEntries(['BIRD_API_KEY','AUTH_EMAIL_FROM','DATABASE_URL'].map(k=>[k,process.env[k]]));
  const originalFetch = globalThis.fetch;
  Object.assign(process.env,{BIRD_API_KEY:'bk_us1_testkey',AUTH_EMAIL_FROM:'sender@example.com',DATABASE_URL:'test'});
  let sends=0, middleware, forgot;
  globalThis.fetch=async()=>{sends++;return {ok:true}};
  const app={use:(_,fn)=>{middleware=fn},post:(path,fn)=>{if(path==='/api/account/forgot')forgot=fn}};
  const db={users:[{id:'u1',email:'user@example.com',role:'user'}],sessions:{}};
  const response=()=>({code:200,set(){return this},status(c){this.code=c;return this},json(v){this.body=v;return this}});
  try {
    registerAccountFlows(app,db,()=>{},{});
    for(let i=0;i<4;i++){
      const req={method:'POST',ip:'127.0.0.1',originalUrl:'/api/account/forgot',body:{email:'USER@example.com'}};
      const res=response();let next=false;
      middleware(req,res,()=>{next=true});
      if(next)await forgot(req,res);
      assert.equal(res.code,i===3?429:200);
    }
    assert.equal(sends,3);
  } finally {
    globalThis.fetch=originalFetch;
    for(const [k,v] of Object.entries(previous))if(v===undefined)delete process.env[k];else process.env[k]=v;
  }
});
