import test from 'node:test';
import assert from 'node:assert/strict';
import { installSecurity } from '../security.mjs';

test('security middleware rejects foreign origins and sets API headers', () => {
  const stack=[];
  installSecurity({use:(...args)=>stack.push(args)},()=>()=>{});
  const middleware=stack[0][0];
  const response=()=>({headers:{},code:200,setHeader(k,v){this.headers[k]=v},status(c){this.code=c;return this},json(v){this.body=v;return this}});
  let next=false, res=response();
  middleware({path:'/api/auth/login',headers:{origin:'https://untrusted.invalid'}},res,()=>{next=true});
  assert.equal(res.code,403);assert.equal(next,false);
  res=response();
  middleware({path:'/api/auth/login',headers:{origin:'https://water6iswet.pages.dev'}},res,()=>{next=true});
  assert.equal(next,true);
  assert.equal(res.headers['Cache-Control'],'no-store');
  assert.equal(res.headers['X-Content-Type-Options'],'nosniff');
  assert.match(res.headers['Content-Security-Policy'],/frame-ancestors 'none'/);
});

test('authentication rate limit rejects repeated attempts', () => {
  const stack=[];
  installSecurity({use:(...args)=>stack.push(args)},()=>()=>{});
  const limit=stack[2][1];
  for(let i=0;i<21;i++){
    const res={code:200,headers:{},setHeader(k,v){this.headers[k]=v},status(c){this.code=c;return this},json(v){return this}};
    let next=false;
    limit({path:'/auth/login',method:'POST',ip:'192.0.2.1'},res,()=>{next=true});
    assert.equal(next,i<20);
    if(i===20){assert.equal(res.code,429);assert.ok(res.headers['Retry-After']);}
  }
});
