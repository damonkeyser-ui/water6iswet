import test from 'node:test';
import assert from 'node:assert/strict';
import { billingReady, entitled, registerBilling } from './billing.mjs';

test('access requires a verified account and a valid future expiry', () => {
  const member={role:'user',emailVerified:true,plan:'member',subscriptionStatus:'active',subscriptionEndsAt:new Date(Date.now()+60000).toISOString()};
  assert.equal(entitled({role:'master'}),true);
  assert.equal(entitled(member),true);
  assert.equal(entitled(member,'owner'),false);
  assert.equal(entitled({...member,emailVerified:false}),false);
  assert.equal(entitled({...member,subscriptionEndsAt:'invalid'}),false);
  assert.equal(entitled({...member,subscriptionEndsAt:new Date(0).toISOString()}),false);
});
test('billing endpoints remain unavailable while Stitch is on hold', () => {
  assert.equal(billingReady(),false);
  const routes=new Map(),app={get:(p,f)=>routes.set('GET '+p,f),post:(p,f)=>routes.set('POST '+p,f)};
  registerBilling(app,{},()=>{},()=>({id:'test',role:'user'}));
  for(const path of ['checkout','portal','cancel-session']){
    let status=200,body;
    const res={status(n){status=n;return this},json(d){body=d;return this}};
    routes.get('POST /api/billing/'+path)({},res);
    assert.equal(status,503);assert.match(body.error,/on hold/);
  }
});
