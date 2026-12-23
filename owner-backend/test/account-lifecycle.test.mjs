import test from 'node:test';
import assert from 'node:assert/strict';
import { registerAccountFlows } from '../account-flows.mjs';

test('account confirmation and password reset use private, single-use links', async () => {
  const keys=['BIRD_API_KEY','AUTH_EMAIL_FROM','DATABASE_URL','PUBLIC_SITE_URL'];
  const previous=Object.fromEntries(keys.map(k=>[k,process.env[k]]));
  const originalFetch=globalThis.fetch;
  const messages=[];
  try {
    Object.assign(process.env,{BIRD_API_KEY:'bk_us1_testkey',AUTH_EMAIL_FROM:'sender@example.com',DATABASE_URL:'test-only',PUBLIC_SITE_URL:'https://example.com'});
    globalThis.fetch=async (_url,options)=>{messages.push(JSON.parse(options.body));return {ok:true}};
    const routes=new Map();
    const app={use(){},post(path,fn){routes.set(path,fn)}};
    const db={users:[],sessions:{},userData:{},claims:[]};
    let sessionCount=0;
    registerAccountFlows(app,db,()=>{},{
      hashPassword:p=>'test-hash:'+p,
      checkPassword:(p,h)=>h==='test-hash:'+p,
      newToken:()=>String(++sessionCount),
      publicUser:u=>({id:u.id,email:u.email}),
      requireAuth:()=>null
    });
    async function call(path,body){
      const res={code:200,set(){return this},status(code){this.code=code;return this},json(value){this.body=value;return this}};
      await routes.get(path)({body},res);
      return res;
    }
    const tokenFrom=(message,kind)=>{
      const match=message.html.match(new RegExp('#'+kind+'=([a-f0-9]+)'));
      assert.ok(match);
      return match[1];
    };
    const registered=await call('/api/auth/register',{email:'member@example.com',name:'Test Member',password:'test-password',termsVersion:'2026-12-18-v1',ageConfirmed:true});
    assert.equal(registered.body.pendingVerification,true);
    assert.equal(messages[0].to[0],'member@example.com');
    const verify=tokenFrom(messages[0],'verify');
    const confirmed=await call('/api/account/verify',{token:verify});
    assert.equal(db.users[0].emailVerified,true);
    assert.ok(db.sessions[confirmed.body.token]);
    assert.equal((await call('/api/account/verify',{token:verify})).code,400);
    await call('/api/account/forgot',{email:'member@example.com'});
    const reset=tokenFrom(messages.at(-1),'reset');
    assert.equal((await call('/api/account/reset',{token:reset,password:'new-test-password'})).code,200);
    assert.equal(Object.keys(db.sessions).length,0);
    assert.equal((await call('/api/account/reset',{token:reset,password:'new-test-password'})).code,400);
  } finally {
    globalThis.fetch=originalFetch;
    for(const [k,v] of Object.entries(previous))if(v===undefined)delete process.env[k];else process.env[k]=v;
  }
});
