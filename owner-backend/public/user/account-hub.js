(async function(){
 const $=id=>document.getElementById(id), panels=[...document.querySelectorAll('[data-panel]')];
 const message=(text)=>{const el=$('hub-message');el.textContent=text;el.hidden=!text};
 const guest=new URLSearchParams(location.search).get('guest')==='1';
 let user=guest?{name:W6Auth.guestData().prefs?.name||'Guest',email:'',role:'guest'}:await W6Auth.me();
 if(!user){location.replace('index.html?next='+encodeURIComponent(W6Auth.sitePath('user/dashboard.html')+location.search));return}
 window.w6HubIdentity=String(user.id||'')+':'+user.role;
 const reveal=()=>document.documentElement.classList.remove('account-pending');
 if(user.role==='master'){window.W6MasterDashboard.mount();reveal();return}
 let data={saved:[],visited:[]},access=null,stores=[],studioLoaded=false;
 const names={home:'Overview',saved:'Favourites',visits:'Visits',membership:'Membership',profile:'Profile'};
 const aliases={visited:'visits',dashboard:'home',admin:'manage',owner:'home'};
 function page(name,push=true){
   name=aliases[name]||name;if(!names[name]||name==='studio'||(name==='manage'&&user.role!=='master'))name='home';
   panels.forEach(p=>p.hidden=p.dataset.panel!==name);
   document.querySelectorAll('[data-page]').forEach(b=>b.classList.toggle('on',b.dataset.page===name));
   $('page-title').textContent=names[name];message('');
   if(push){const url=new URL(location.href);url.searchParams.set('view',name);history.pushState({},'',url)}
   window.scrollTo({top:0,behavior:'auto'});
   
 }
 document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>page(b.dataset.page)));
 window.addEventListener('popstate',()=>page(new URLSearchParams(location.search).get('view')||'home',false));
 $('profile-button').onclick=()=>page('profile');
 async function logout(){if(!guest)await W6Auth.logout();location.replace('index.html')}
 $('logout-side').onclick=logout;$('logout-profile').onclick=logout;
 $('greeting').textContent='Welcome back, '+(user.name||'friend').split(/\s+/)[0];

 const deletion=$('delete-account');deletion.hidden=guest||user.role==='master';
 deletion.onsubmit=async e=>{e.preventDefault();if(!confirm('Permanently delete your account and cancel your subscription?'))return;try{await W6Auth.request('/api/account/delete',{method:'POST',body:{password:deletion.elements.password.value}});W6Auth.setSession(null,null);location.replace('index.html')}catch(err){message(err.message)}};
 if(user.role==='master'){const b=document.createElement('button');b.textContent='👑 Management';b.onclick=()=>location.assign('../management/analytics.html');document.querySelector('.actions').append(b);const analytics=document.createElement('a');analytics.href='../management/analytics.html';analytics.textContent='Management analytics';document.querySelector('.actions').append(analytics)}
 const profile=$('profile-form');profile.elements.name.value=user.name||'';profile.elements.email.value=user.email||'';
 profile.onsubmit=async e=>{e.preventDefault();try{let r;if(guest){const local=W6Auth.guestData();local.prefs={...local.prefs,name:profile.elements.name.value};W6Auth.saveGuest(local);r={user:{...user,name:local.prefs.name}}}else r=await W6Auth.request('/api/user/profile',{method:'PATCH',body:{name:profile.elements.name.value}});user=r.user;$('greeting').textContent='Welcome back, '+user.name.split(/\s+/)[0];message('Profile saved.')}catch(err){message(err.message)}};
 function places(id,items){
   const box=$(id);box.replaceChildren();
   if(!items.length){const p=document.createElement('p');p.textContent='Nothing here yet. Favourite a place or mark a visit from its map card.';box.append(p);return}
   items.forEach(item=>{
     const row=document.createElement('article');row.className='place';const copy=document.createElement('div'),title=document.createElement('strong'),meta=document.createElement('small');
     title.textContent=item.name||'Place';meta.textContent=item.city||'';copy.append(title,document.createElement('br'),meta);row.append(copy);
     const key=item.storeId||item.id;if(/^\d+$/.test(String(key||''))){const a=document.createElement('a');a.href='../index.html?w6open=1&store='+encodeURIComponent(key);a.textContent='📍 Open on map';row.append(a)}
     box.append(row);
   });
 }
 try{
   data=guest?W6Auth.guestData():await W6Auth.getUserData();access=guest?{plan:'free',status:'Guest',endsAt:null}:await W6Auth.request('/api/billing/access');
   $('saved-count').textContent=(data.saved||[]).length;$('visit-count').textContent=(data.visited||[]).length;
   $('plan-name').textContent=user.role==='master'?'Master':access.plan==='free'?'No plan':access.plan;
   $('membership-title').textContent=user.role==='master'?'Master access':access.plan==='free'?'No active membership':access.plan+' membership';
   $('membership-status').textContent=user.role==='master'?'Your master account includes access.':access.status+' · '+(access.endsAt?'Until '+new Date(access.endsAt).toLocaleDateString():'No renewal date');
   $('billing-portal').hidden=!access.endsAt||user.role==='master';
   $('cancel-subscription').hidden=!access.endsAt||user.role==='master';
   places('recent',(data.saved||[]).slice(-4).reverse());places('saved-list',(data.saved||[]).slice().reverse());places('visit-list',(data.visited||[]).slice().reverse());
 }catch(err){message('Account data could not be loaded. Please refresh.')}
 if(guest){$('logout-side').textContent='Sign in';$('logout-profile').textContent='Sign in';$('membership-status').textContent='Guest profile · saved on this device';$('billing-portal').hidden=true}
 $('cancel-subscription').onclick=async()=>{
   const b=$('cancel-subscription');b.disabled=true;
   try{const r=await W6Auth.request('/api/billing/cancel-session',{method:'POST'});location.assign(r.url)}
   catch(err){message(err.message)}finally{b.disabled=false}
 };
 $('billing-portal').onclick=async()=>{try{const r=await W6Auth.request('/api/billing/portal',{method:'POST'});location.assign(r.url)}catch(err){message(err.message)}};
 page(new URLSearchParams(location.search).get('view')||'home',false);
 reveal();
})();