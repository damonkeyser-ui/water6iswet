import test from 'node:test';
import assert from 'node:assert/strict';
import {emailConfigured,sendTransactionalEmail} from '../email-delivery.mjs';
import {registerSupportMail} from '../support-mail.mjs';

async function configured(run, overrides={}){
  const keys=['BIRD_API_KEY','AUTH_EMAIL_FROM','SUPPORT_EMAIL_TO'];
  const old=Object.fromEntries(keys.map(k=>[k,process.env[k]]));
  const originalFetch=globalThis.fetch;
  Object.assign(process.env,{BIRD_API_KEY:'bk_us1_testkey',AUTH_EMAIL_FROM:'sender@unit.invalid',SUPPORT_EMAIL_TO:'owner@unit.invalid',...overrides});
  try{return await run()}finally{
    globalThis.fetch=originalFetch;
    for(const k of keys)if(old[k]===undefined)delete process.env[k];else process.env[k]=old[k];
  }
}
function response(){
  return {code:200,set(){return this},status(code){this.code=code;return this},json(body){this.body=body;return this}};
}
function support(storageKind='postgres'){
  let handler;
  const db={supportReports:[]},storage={kind:storageKind,flush:async()=>{}};
  registerSupportMail({post:(_,fn)=>{handler=fn}},{db,storage,saveDb:()=>{}});
  return {db,send:async body=>{const res=response();await handler({body,ip:'127.0.0.1',socket:{}},res);return res}};
}
test('Bird uses the matching region and a transactional payload',()=>configured(async()=>{
  let request;
  globalThis.fetch=async(url,options)=>{request={url,options};return {ok:true}};
  assert.equal(emailConfigured(),true);
  await sendTransactionalEmail({to:'user@unit.invalid',subject:'Confirm',text:'Test'});
  assert.equal(request.url,'https://eu1.platform.bird.com/v1/email/messages');
  assert.equal(request.options.redirect,'error');
  assert.equal(request.options.headers.Authorization,'Bearer bk_eu1_testkey');
  assert.equal(JSON.parse(request.options.body).category,'transactional');
  assert.deepEqual(JSON.parse(request.options.body).to,['user@unit.invalid']);
},{BIRD_API_KEY:'bk_eu1_testkey'}));
test('invalid configuration and provider failures fail closed',()=>configured(async()=>{
  let calls=0;
  globalThis.fetch=async()=>{calls++;return {ok:false}};
  await assert.rejects(sendTransactionalEmail({to:'user@unit.invalid',subject:'Test',text:'Test'}));
  assert.equal(calls,1);
  process.env.BIRD_API_KEY='invalid';
  assert.equal(emailConfigured(),false);
  await assert.rejects(sendTransactionalEmail({to:'user@unit.invalid',subject:'Test',text:'Test'}));
  assert.equal(calls,1);
}));
test('support sends only to the private recipient and saves no reply address',()=>configured(async()=>{
  let payload;
  globalThis.fetch=async(_,options)=>{payload=JSON.parse(options.body);return {ok:true}};
  const svc=support();
  const res=await svc.send({category:'Map',title:'Map issue',details:'The map is blank.',replyEmail:'reply@unit.invalid',to:'attacker@unit.invalid'});
  assert.equal(res.code,202);
  assert.deepEqual(payload.to,['owner@unit.invalid']);
  assert.equal(svc.db.supportReports.length,1);
  assert.equal('replyEmail' in svc.db.supportReports[0],false);
}));
test('support requires durable storage and rate limits requests',()=>configured(async()=>{
  let calls=0;
  globalThis.fetch=async()=>{calls++;return {ok:true}};
  const input={category:'Map',title:'Map issue',details:'The map is blank.'};
  assert.equal((await support('file').send(input)).code,503);
  const svc=support();
  for(let i=0;i<3;i++)assert.equal((await svc.send(input)).code,202);
  assert.equal((await svc.send(input)).code,429);
  assert.equal(calls,3);
}));
