window.W6MountAccountHub = async function(){
 const lifecycle=new AbortController();
 const reveal=()=>{
   Promise.resolve(window.W6SoftNav?.stylesReady?.()).then(()=>{
     if(lifecycle.signal.aborted)return;
     document.documentElement.classList.remove('account-pending');
     window.dispatchEvent(new Event('w6-dashboard-ready'));
   }).catch(()=>{
     if(lifecycle.signal.aborted)return;
     const root=document.getElementById('w6-dashboard-mount')||document.body;
     const box=document.createElement('div');box.style.cssText='padding:24px;background:#101913;color:#e8f0e9;font:16px/1.5 system-ui';
     const p=document.createElement('p');p.textContent='The dashboard styles could not be loaded. Please retry.';
     const retry=document.createElement('button');retry.textContent='Retry';retry.style.cssText='padding:10px 18px;background:#22c55e;color:#092011;border:0;border-radius:8px;font:inherit';
     retry.onclick=()=>location.reload();box.append(p,retry);root.replaceChildren(box);
     document.documentElement.classList.remove('account-pending');
     window.dispatchEvent(new Event('w6-dashboard-ready'));
   });
 };
 const navigate=(path,replace=false)=>{const url=new URL(path,location.href).href;if(window.W6SoftNav)W6SoftNav.go(url,{replace});else location[replace?'replace':'assign'](url)};
 window.addEventListener('w6-dashboard-dispose',()=>lifecycle.abort(),{once:true,signal:lifecycle.signal});
 const $=id=>document.getElementById(id), panels=[...document.querySelectorAll('[data-panel]')];
 const message=(text)=>{const el=$('hub-message');el.textContent=text;el.hidden=!text};
 const browserDialog=$('bleaf-browser-dialog'),browserButton=document.querySelector('[data-bleaf-browser]');
 if(browserDialog&&browserButton){
   browserButton.onclick=()=>{
     $('bleaf-copy-status').hidden=true;$('bleaf-copy-url').hidden=true;
     browserDialog.showModal();
   };
   $('bleaf-browser-copy').onclick=async()=>{
     const input=$('bleaf-copy-url'),status=$('bleaf-copy-status');
     try{
       if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');
       await navigator.clipboard.writeText(input.value);
       status.textContent='Link copied. Paste it into your browser.';input.hidden=true;
     }catch{
       input.hidden=false;input.focus();input.select();
       status.textContent='Select and copy this link into your browser.';
     }
     status.hidden=false;
   };
   $('bleaf-browser-cancel').onclick=()=>browserDialog.close();
   browserDialog.querySelector('[data-bleaf-confirm]').addEventListener('click',()=>browserDialog.close());
   browserDialog.addEventListener('close',()=>browserButton.focus({preventScroll:true}));
 }
 const guest=new URLSearchParams(location.search).get('guest')==='1';
 let user;
 try{user=guest?{name:W6Auth.guestData().prefs?.name||'Guest',province:W6Auth.guestData().prefs?.province||'',email:'',role:'guest'}:await W6Auth.me(true,true)}
 catch(err){
   const box=document.createElement('div');box.style.cssText='padding:24px;color:#e8f0e9;font:16px system-ui';
   const text=document.createElement('p');text.textContent='Your session could not be checked. Please retry.';
   const retry=document.createElement('button');retry.textContent='Retry';retry.onclick=()=>{if(window.W6SoftNav)W6SoftNav.go(location.href,{replace:true});else box.textContent='Please reopen your dashboard to retry.'};box.append(text,retry);
   document.querySelector('.hub-shell')?.remove();document.querySelector('.bottom-nav')?.remove();
   (document.getElementById('w6-dashboard-mount')||document.body).append(box);reveal();return;
 }
 if(lifecycle.signal.aborted)return;
 if(!user){const url=new URL('index.html?next='+encodeURIComponent(W6Auth.sitePath('user/dashboard.html')+location.search),location.href).href;if(window.W6SoftNav)W6SoftNav.go(url,{replace:true});else location.replace(url);return}
 window.w6HubIdentity=String(user.id||'')+':'+user.role;
 const params=new URLSearchParams(location.search);
 if(user.role==='master'){
   const key='w6_dashboard_mode_'+user.id;
   let remembered='master';
   try{
     const chosen=params.get('mode');
     if(chosen==='member'||chosen==='master')localStorage.setItem(key,chosen);
     remembered=localStorage.getItem(key)||'master';
   }catch(_){}
   const mode=params.get('mode')||remembered;
   if(mode!=='member'&&params.get('view')!=='profile'){
     window.W6MasterDashboard.mount();reveal();return
   }
 }
 let data={saved:[],visited:[]},access=null,stores=[],studioLoaded=false;
 const names={home:'Overview',saved:'Favourites',visits:'Visits',membership:'Membership',profile:'Profile',report:'Report an issue'};
 const aliases={visited:'visits',dashboard:'home',admin:'manage',owner:'home'};
 function page(name,push=true){
   name=aliases[name]||name;
   if(user.role==='master'&&name==='manage'){window.W6SoftNav?W6SoftNav.go(new URL('dashboard.html?view=home&mode=master',location.href).href):location.assign('dashboard.html?view=home&mode=master');return}
   if(!names[name]||name==='studio'||(name==='manage'&&user.role!=='master'))name='home';
   $('back-overview').hidden=name==='home';
   panels.forEach(p=>p.hidden=p.dataset.panel!==name);
   document.querySelectorAll('[data-page]').forEach(b=>b.classList.toggle('on',b.dataset.page===name));
   $('page-title').textContent=names[name];message('');
   if(push){const url=new URL(location.href);url.searchParams.set('view',name);if(user.role==='master')url.searchParams.set('mode','member');history.replaceState({w6Soft:true},'',url)}
   if(push)(document.getElementById('w6-dashboard-mount')||window).scrollTo({top:0,left:0,behavior:'instant'});
   const heading=document.querySelector('[data-panel="'+name+'"] h1');
   if(push&&heading){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true})}
   
 }
 document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>page(b.dataset.page)));
 window.addEventListener('popstate',()=>page(new URLSearchParams(location.search).get('view')||'home',false),{signal:lifecycle.signal});
 $('profile-button').onclick=()=>page('profile');
 $('back-overview').onclick=()=>{page('home');$('greeting').setAttribute('tabindex','-1');$('greeting').focus({preventScroll:true})};
 async function logout(){if(!guest)await W6Auth.logout();navigate('index.html',true)}
 $('logout-side').onclick=logout;$('logout-profile').onclick=logout;
 $('greeting').textContent='Welcome back, '+(user.name||'friend').split(/\s+/)[0];

 const deletion=$('delete-account'),deletionPanel=$('account-deletion'),deleteError=$('delete-account-error');
 deletionPanel.hidden=guest;
 if(user.role==='master'){
   const details=deletionPanel.querySelector('details');
   details.querySelector('p').textContent='Your master account is protected from self-deletion. Regular members can confirm their password to delete their account.';
   details.querySelectorAll('input,[type="submit"]').forEach(el=>el.disabled=true);
   deletionPanel.querySelector('.cancel-first p').textContent='Members must cancel any linked subscription before deleting their account. Your master account does not require a subscription.';
   document.querySelectorAll('[data-master-switch]').forEach(el=>el.hidden=false);
 }
 const deletionDetails=deletionPanel.querySelector('details');
 $('cancel-delete').onclick=()=>{deletion.reset();deleteError.hidden=true;deleteError.textContent='';deletionDetails.open=false;deletionDetails.querySelector('summary').focus({preventScroll:true})};
 deletionDetails.addEventListener('toggle',()=>{if(!deletionDetails.open){deletion.reset();deleteError.hidden=true;deleteError.textContent=''}});
 deletion.onsubmit=async e=>{
   e.preventDefault();if(user.role==='master'||!deletion.reportValidity())return;
   const button=deletion.querySelector('[type="submit"]');if(button.disabled)return;
   button.disabled=true;deleteError.hidden=true;deleteError.textContent='';
   try{
     const result=await W6Auth.request('/api/account/delete',{method:'POST',body:{password:deletion.elements.password.value}});
     if(!result?.ok)throw Error('Deletion was not confirmed. Please try again.');
     deletion.reset();W6Auth.setSession(null,null);
     try{localStorage.removeItem('w6_user')}catch(_){}
     navigate('index.html?deleted=1',true);
   }catch(err){deletion.elements.password.value='';deleteError.textContent=err.message||'Could not delete your account. Please try again.';deleteError.hidden=false}
   finally{button.disabled=false}
 };

 const profile=$('profile-form');profile.elements.name.value=user.name||'';profile.elements.email.value=user.email||'';
 w6ProvinceField(profile.elements.province,user.province||'');
 profile.onsubmit=async e=>{e.preventDefault();try{let r;if(guest){const local=W6Auth.guestData();local.prefs={...local.prefs,name:profile.elements.name.value,province:profile.elements.province.value};W6Auth.saveGuest(local);r={user:{...user,name:local.prefs.name,province:profile.elements.province.value}}}else r=await W6Auth.request('/api/user/profile',{method:'PATCH',body:{name:profile.elements.name.value,province:profile.elements.province.value}});user=r.user;$('greeting').textContent='Welcome back, '+user.name.split(/\s+/)[0];message('Profile saved.')}catch(err){message(err.message)}};
 const reportForm=$('report-form');
 reportForm.onsubmit=async e=>{
   e.preventDefault();const status=$('report-status'),button=reportForm.querySelector('button');button.disabled=true;status.textContent='Sending…';
   try{
     await window.w6SendSupportReport({category:reportForm.elements.category.value,title:reportForm.elements.title.value,details:reportForm.elements.details.value,replyEmail:reportForm.elements.replyEmail.value});
     reportForm.reset();status.textContent='Your report was sent privately to site support.';
   }catch(err){status.textContent=err.message}
   finally{button.disabled=false}
 };
 const inboxButton=$('report-inbox');
 if(inboxButton) inboxButton.onclick=async()=>{
   const status=$('report-status');
   if(!reportForm.reportValidity())return;
   if(guest){status.textContent='Sign in to use the private support inbox.';return}
   inboxButton.disabled=true;status.textContent='Saving…';
   try{
     await W6Auth.request('/api/support/reports',{method:'POST',body:{category:reportForm.elements.category.value,title:reportForm.elements.title.value,details:reportForm.elements.details.value}});
     reportForm.reset();status.textContent='Saved to the owner’s private support inbox. No email was sent.';
   }catch(err){status.textContent=err.message}
   finally{inboxButton.disabled=false}
 };

 function places(id,items){
   const box=$(id);box.replaceChildren();
   if(!items.length){const p=document.createElement('p');p.textContent='Nothing here yet. Favourite a place or mark a visit from its map card.';box.append(p);return}
   items.forEach(item=>{
     const row=document.createElement('article');row.className='place';const copy=document.createElement('div'),title=document.createElement('strong'),meta=document.createElement('small');
     title.textContent=item.name||'Place';meta.textContent=item.city||'';copy.append(title,meta);row.append(copy);
     const key=item.storeId||item.id;if(/^\d+$/.test(String(key||''))){const a=document.createElement('a');a.href=new URL('../index.html?w6open=1&mode=member&store='+encodeURIComponent(key),location.href).href;a.textContent='Open on map ↗';row.append(a)}
     box.append(row);
   });
 }
 function renderPersonalActivity(){
 const host=$('personal-activity');if(!host)return;
 const saved=(data.saved||[]).length,visits=data.visited||[],total=saved+visits.length;
 const ring=$('personal-ring'),pct=total?saved/total*100:0;
 ring.style.background=total?'conic-gradient(#22c55e 0% '+pct+'%,#38bdf8 '+pct+'% 100%)':'#26352b';
 $('personal-total').textContent=total.toLocaleString();$('personal-saved').textContent=saved.toLocaleString();$('personal-visits').textContent=visits.length.toLocaleString();
 const chart=$('personal-bars');chart.replaceChildren();
 const days=[];
 for(let offset=6;offset>=0;offset--){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-offset);const end=new Date(d);end.setDate(end.getDate()+1);const count=visits.filter(v=>{const t=new Date(v.when||v.date||0).getTime();return t>=d.getTime()&&t<end.getTime()}).length;days.push({d,count})}
 const max=Math.max(1,...days.map(d=>d.count));
 for(const {d,count} of days){
   const col=document.createElement('div');col.className='personal-bar-col';col.title=d.toLocaleDateString()+': '+count+' visits';
   const n=document.createElement('small');n.textContent=count;const bar=document.createElement('i');bar.style.height=(count/max*76)+'px';
   const label=document.createElement('span');label.textContent=d.toLocaleDateString(undefined,{weekday:'short'});col.append(n,bar,label);chart.append(col);
 }
}
 let visitLookupRequested=false;
 function renderVisitHistory(){
   const box=$('visit-list'),search=$('visit-search');if(!box||!search)return;
   const visits=(data.visited||[]).slice().reverse();
   W6VisitRegions.render(box,visits,{query:search.value,
     hrefFor:id=>new URL('../index.html?w6open=1&mode=member&store='+encodeURIComponent(id),location.href).href});
   if(visits.length&&!visitLookupRequested){
     visitLookupRequested=true;
     W6VisitRegions.load().then(()=>renderVisitHistory()).catch(()=>{visitLookupRequested=false});
   }
 }
 $('visit-search')?.addEventListener('input',renderVisitHistory);
 function renderPlaces(){
   renderPersonalActivity();
   $('saved-count').textContent=(data.saved||[]).length;$('visit-count').textContent=(data.visited||[]).length;
   places('recent',(data.saved||[]).slice(-4).reverse());places('saved-list',(data.saved||[]).slice().reverse());
   renderVisitHistory();places('recent-visits',(data.visited||[]).slice(-3).reverse());
 }
 let refreshingPlaces=false;
 async function refreshPlaces(){
   if(refreshingPlaces)return;
   refreshingPlaces=true;
   try{data=guest?W6Auth.guestData():await W6Auth.getUserData();renderPlaces()}catch(err){message('Could not refresh visits. Please try again.')}
   finally{refreshingPlaces=false}
 }
 window.addEventListener('pageshow',event=>{if(event.persisted)refreshPlaces()},{signal:lifecycle.signal});
 window.addEventListener('storage',event=>{if(event.key==='w6_profile_updated')refreshPlaces()},{signal:lifecycle.signal});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refreshPlaces()},{signal:lifecycle.signal});
 if(guest){$('logout-side').textContent='Sign in';$('logout-profile').textContent='Sign in';$('membership-status').textContent='Guest profile · saved on this device';$('billing-portal').hidden=true}
 $('membership-checkout').onclick=async()=>{
   const b=$('membership-checkout');
   if(user.role==='master'){message('Your master account already has access.');return}
   if(guest){navigate('index.html?next='+encodeURIComponent(W6Auth.sitePath('user/dashboard.html')+'?view=membership'));return}
   b.disabled=true;message('Opening secure checkout…');
   try{const r=await W6Auth.request('/api/billing/checkout',{method:'POST',body:{plan:'member'}});if(!r.url)throw Error('Checkout is unavailable.');location.assign(r.url)}
   catch(err){message(err.message)}finally{b.disabled=false}
 };
 $('cancel-subscription').onclick=async()=>{
   const b=$('cancel-subscription');b.disabled=true;
   try{const r=await W6Auth.request('/api/billing/cancel-session',{method:'POST'});location.assign(r.url)}
   catch(err){message(err.message)}finally{b.disabled=false}
 };
 $('billing-portal').onclick=async()=>{try{const r=await W6Auth.request('/api/billing/portal',{method:'POST'});location.assign(r.url)}catch(err){message(err.message)}};
 page(new URLSearchParams(location.search).get('view')||'home',false);
 reveal();
 // Fetch account data independently after the shell is interactive.
 (guest?Promise.resolve(W6Auth.guestData()):W6Auth.getUserData()).then(result=>{
   if(lifecycle.signal.aborted)return;
   data=result;renderPlaces();
 }).catch(()=>{if(!lifecycle.signal.aborted)message('Could not load saved places. Please refresh.')});
 (guest?Promise.resolve({plan:'free',status:'Guest',endsAt:null}):W6Auth.request('/api/billing/access')).then(result=>{
   if(lifecycle.signal.aborted)return;
   access=result;
   $('plan-name').textContent=user.role==='master'?'Master':access.plan==='free'?'No plan':access.plan;
   $('membership-title').textContent=user.role==='master'?'Master access':access.plan==='free'?'No active membership':access.plan+' membership';
   $('membership-status').textContent=guest?'Guest profile · saved on this device':user.role==='master'?'Your master account includes access.':access.status+' · '+(access.endsAt?'Until '+new Date(access.endsAt).toLocaleDateString():'No renewal date');
   $('membership-checkout').hidden=user.role==='master'||(access.plan!=='free'&&!!access.endsAt);
   $('billing-portal').hidden=!access.endsAt||user.role==='master';
   $('cancel-subscription').hidden=!access.endsAt||user.role==='master';
 }).catch(()=>{if(!lifecycle.signal.aborted)message('Could not load membership details. Please refresh.')});
};
if(!document.currentScript?.dataset.w6DeferredMount)window.W6MountAccountHub();