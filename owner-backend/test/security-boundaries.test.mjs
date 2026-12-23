import test from 'node:test';
import assert from 'node:assert/strict';
import {installSecurity} from '../security.mjs';

function setup(){
  const middleware=[];
  const app={use:(...args)=>middleware.push(args)};
  installSecurity(app,()=>()=>{});
  return {headers:middleware[0][0],limit:middleware[2][1]};
}
function response(){
  return {code:200,headers:{},setHeader(k,v){this.headers[k]=v},
    status(code){this.code=code;return this},json(body){this.body=body;return this}};
}
test('API rejects foreign origins and prevents response caching',()=>{
  const {headers}=setup(),res=response();let next=false;
  headers({path:'/api/user/data',headers:{origin:'https://untrusted.invalid'}},res,()=>next=true);
  assert.equal(res.code,403);assert.equal(next,false);
  assert.equal(res.headers['Cache-Control'],'no-store');
  assert.equal(res.headers['X-Frame-Options'],'DENY');
  assert.equal(res.headers['X-Content-Type-Options'],'nosniff');
  assert.match(res.headers['Content-Security-Policy'],/frame-ancestors 'none'/);
});
test('allowed browser origin reaches the next middleware',()=>{
  const {headers}=setup(),res=response();let next=false;
  headers({path:'/api/user/data',headers:{origin:'https://water6iswet.pages.dev'}},res,()=>next=true);
  assert.equal(next,true);assert.equal(res.code,200);
});
test('authentication throttling is per IP and returns retry guidance',()=>{
  const {limit}=setup();let accepted=0;
  for(let i=0;i<21;i++){
    const res=response();
    limit({path:'/auth/login',method:'POST',ip:'test-rate-a'},res,()=>accepted++);
    if(i===20){assert.equal(res.code,429);assert.ok(res.headers['Retry-After']>0)}
  }
  assert.equal(accepted,20);
  let other=false;
  limit({path:'/auth/login',method:'POST',ip:'test-rate-b'},response(),()=>other=true);
  assert.equal(other,true);
});
test('billing webhook bypasses browser-origin and generic rate checks',()=>{
  const {headers,limit}=setup();let origin=false,rate=false;
  headers({path:'/api/billing/webhook',headers:{origin:'https://provider.invalid'}},response(),()=>origin=true);
  limit({path:'/billing/webhook',method:'POST',ip:'test-webhook'},response(),()=>rate=true);
  assert.equal(origin,true);assert.equal(rate,true);
  // Webhook signature validation is handled by the billing route.
});
