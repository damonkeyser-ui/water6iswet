import test from 'node:test';
import assert from 'node:assert/strict';
import {turnstileConfig,verifyTurnstile,installTurnstile} from '../turnstile.mjs';

const env={TURNSTILE_REQUIRED:'1',TURNSTILE_SITE_KEY:'public',TURNSTILE_SECRET_KEY:'private',TURNSTILE_HOSTNAMES:'water6iswet.pages.dev'};
test('configuration fails closed when enabled but incomplete',()=>{
  assert.equal(turnstileConfig({}).enabled,false);
  assert.throws(()=>turnstileConfig({TURNSTILE_REQUIRED:'1'}));
  assert.equal(turnstileConfig(env).hostnames.has('water6iswet.pages.dev'),true);
});
test('verification checks success, action and hostname',async()=>{
  const cfg=turnstileConfig(env);
  const fetcher=result=>async(url,options)=>{
    assert.equal(url,'https://challenges.cloudflare.com/turnstile/v0/siteverify');
    assert.equal(options.body.get('secret'),'private');
    return {ok:true,json:async()=>result};
  };
  const valid={success:true,action:'login',hostname:'water6iswet.pages.dev'};
  assert.equal(await verifyTurnstile('token','login',cfg,fetcher(valid)),true);
  assert.equal(await verifyTurnstile('token','register',cfg,fetcher(valid)),false);
  assert.equal(await verifyTurnstile('token','login',cfg,fetcher({...valid,hostname:'evil.example'})),false);
  assert.equal(await verifyTurnstile('token','login',cfg,async()=>{throw Error('offline')}),false);
  assert.equal(await verifyTurnstile('','login',cfg,fetcher(valid)),false);
});
test('case and trailing slash cannot bypass required checks',async()=>{
  let middleware;
  installTurnstile({get(){},use(fn){middleware=fn}},env);
  const res={statusCode:200,status(n){this.statusCode=n;return this},json(){return this}};
  let next=false;
  await middleware({method:'POST',originalUrl:'/API/AUTH/LOGIN/',get:()=>''},res,()=>{next=true});
  assert.equal(next,false);assert.equal(res.statusCode,403);
});
