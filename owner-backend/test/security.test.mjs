import test from 'node:test';
import assert from 'node:assert/strict';
import { installSecurity } from '../security.mjs';
import { registerPrivacy } from '../privacy.mjs';

function fakeApp(){
 const middleware=[],routes=new Map();
 return {middleware,routes,use:(...a)=>middleware.push(a),post:(p,h)=>routes.set('POST '+p,h),get:(p,h)=>routes.set('GET '+p,h),patch:(p,h)=>routes.set('PATCH '+p,h)};
}
function response(){
 return {code:200,headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},json(v){this.body=v;return this}};
}
test('rejects untrusted browser origins and sets security headers',()=>{
 const app=fakeApp();installSecurity(app,()=>()=>{});
 const res=response();let next=false;
 app.middleware[0][0]({path:'/api/auth/me',headers:{origin:'https://evil.example'}},res,()=>next=true);
 assert.equal(res.code,403);assert.equal(next,false);assert.equal(res.headers['X-Content-Type-Options'],'nosniff');
 const good=response();app.middleware[0][0]({path:'/api/auth/me',headers:{origin:'https://water6iswet.pages.dev'}},good,()=>next=true);assert.equal(next,true);
});
test('limits repeated authentication attempts',()=>{
 const app=fakeApp();installSecurity(app,()=>()=>{});const limit=app.middleware[2][1];let allowed=0;
 for(let i=0;i<21;i++){const res=response();limit({path:'/auth/login',method:'POST',ip:'test'},res,()=>allowed++);if(i===20)assert.equal(res.code,429);}
 assert.equal(allowed,20);
});
test('privacy requests require durable storage and master access for review',()=>{
 const app=fakeApp(),db={};let user=null;
 const auth=(req,res)=>{if(!user){res.status(401).json({error:'Login required'});return null;}return user};
 registerPrivacy(app,db,()=>{},auth,{kind:'postgres'});
 const post=app.routes.get('POST /api/privacy/requests'),get=app.routes.get('GET /api/admin/privacy-requests');
 let res=response();post({body:{email:'person@example.com',type:'access',message:'Please send my data'}},res);
 assert.equal(res.code,201);assert.equal(db.privacyRequests.length,1);
 res=response();get({},res);assert.equal(res.code,401);
 user={role:'user'};res=response();get({},res);assert.equal(res.code,403);
 user={role:'master'};res=response();get({},res);assert.equal(res.body.requests.length,1);
 const patch=app.routes.get('PATCH /api/admin/privacy-requests/:id');res=response();patch({params:{id:db.privacyRequests[0].id},body:{status:'closed'}},res);assert.equal(db.privacyRequests[0].status,'closed');
 const offline=fakeApp();registerPrivacy(offline,{},()=>{},auth,{kind:'file'});res=response();offline.routes.get('POST /api/privacy/requests')({body:{}},res);assert.equal(res.code,503);
});
