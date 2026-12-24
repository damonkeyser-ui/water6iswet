import test from 'node:test';
import assert from 'node:assert/strict';
import { registerMasterListings } from '../master-listings.mjs';

function fixture() {
  const routes={},db={},app={};
  for(const method of ['get','put','delete'])app[method]=(path,handler)=>{routes[method+' '+path]=handler};
  let saves=0;
  registerMasterListings(app,db,async()=>{saves++},(req,res)=>{
    if(!req.user){res.status(401).json({error:'Sign in'});return null}
    return req.user;
  },async()=>new Map([['1',{id:1,name:'Example',type:'Grow Shop',city:'Montagu'}]]));
  async function call(method,path,body,user={role:'master'},q='1'){
    const result={code:200};
    const res={status(n){result.code=n;return this},json(data){result.data=data;return this},set(){return this}};
    await routes[method+' '+path]({body,user,params:{id:'1'},query:{q}},res);
    return result;
  }
  return {call,db,saves:()=>saves};
}
test('master can edit, review, remove and restore a listing',async()=>{
  const {call,saves}=fixture(),path='/api/master/listings/:id';
  assert.equal((await call('put',path,{phone:'123'})).data.listing.phone,'123');
  assert.equal((await call('put',path,{reviewed:true})).data.listing.reviewed,true);
  assert.equal((await call('put',path,{removed:true})).data.listing.removed,true);
  assert.equal((await call('put',path,{removed:false})).data.listing.removed,false);
  assert.equal((await call('put',path,{name:'Changed'})).data.listing.reviewed,false);
  assert.equal(saves(),5);
});
test('members cannot edit and unsafe values are rejected',async()=>{
  const {call}=fixture(),path='/api/master/listings/:id';
  assert.equal((await call('put',path,{name:'Changed'},{role:'member'})).code,403);
  assert.equal((await call('put',path,{website:'javascript:alert(1)'})).code,400);
  assert.equal((await call('put',path,{lat:100})).code,400);
  assert.equal((await call('put',path,{removed:'yes'})).code,400);
});
