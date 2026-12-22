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
 const names={home:'Overview',saved:'Favourites',visits:'Visits',membership:'Membership',studio:'Shop studio',manage:'Management',profile:'Profile'};
 const aliases={visited:'visits',dashboard:'home',admin:'manage',owner:'studio'};
 function page(name,push=true){
   name=aliases[name]||name;if(!names[name]||name==='studio'||(name==='manage'&&user.role!=='master'))name='home';
   panels.forEach(p=>p.hidden=p.dataset.panel!==name);
   document.querySelectorAll('[data-page]').forEach(b=>b.classList.toggle('on',b.dataset.page===name));
   $('page-title').textContent=names[name];message('');
   if(push){const url=new URL(location.href);url.searchParams.set('view',name);history.pushState({},'',url)}
   window.scrollTo({top:0,behavior:'auto'});
   if(name==='studio')loadStudio();if(name==='manage')loadReview();
 }
 document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>page(b.dataset.page)));
 window.addEventListener('popstate',()=>page(new URLSearchParams(location.search).get('view')||'home',false));
 $('profile-button').onclick=()=>page('profile');
 async function logout(){if(!guest)await W6Auth.logout();location.replace('index.html')}
 $('logout-side').onclick=logout;$('logout-profile').onclick=logout;
 $('greeting').textContent='Welcome back, '+(user.name||'friend').split(/\s+/)[0];
 document.querySelectorAll('[data-page="studio"]').forEach(el=>el.hidden=true);
 $('manage-nav').hidden=user.role!=='master';
 const deletion=$('delete-account');deletion.hidden=guest||user.role==='master';
 deletion.onsubmit=async e=>{e.preventDefault();if(!confirm('Permanently delete your account and cancel your subscription?'))return;try{await W6Auth.request('/api/account/delete',{method:'POST',body:{password:deletion.elements.password.value}});W6Auth.setSession(null,null);location.replace('index.html')}catch(err){message(err.message)}};
 if(user.role==='master'){const b=document.createElement('button');b.textContent='👑 Management';b.onclick=()=>page('manage');document.querySelector('.actions').append(b);const analytics=document.createElement('a');analytics.href='../management/analytics.html';analytics.textContent='Management analytics';document.querySelector('.actions').append(analytics)}
 const profile=$('profile-form');profile.elements.name.value=user.name||'';profile.elements.email.value=user.email||'';
 profile.onsubmit=async e=>{e.preventDefault();try{let r;if(guest){const local=W6Auth.guestData();local.prefs={...local.prefs,name:profile.elements.name.value};W6Auth.saveGuest(local);r={user:{...user,name:local.prefs.name}}}else r=await W6Auth.request('/api/user/profile',{method:'PATCH',body:{name:profile.elements.name.value}});user=r.user;$('greeting').textContent='Welcome back, '+user.name.split(/\s+/)[0];message('Profile saved.')}catch(err){message(err.message)}};
 function attachPlaceNote(host,item,kind){
   const id=String(item.storeId||item.id||'');if(!/^[1-9]\d{0,8}$/.test(id))return;
   const detail=document.createElement('details');detail.className='place-note-editor';
   const summary=document.createElement('summary');summary.textContent='📝 Personal note';
   const label=document.createElement('label');label.textContent='Private note';
   const input=document.createElement('textarea');input.maxLength=500;input.rows=3;input.value=String(item.note||'');label.append(input);
   const save=document.createElement('button');save.type='button';save.textContent='Save note';
   const status=document.createElement('span');status.setAttribute('role','status');
   save.onclick=async()=>{
     save.disabled=true;status.textContent='Saving…';
     try{
       const note=input.value.trim();
       if(guest){item.note=note;W6Auth.saveGuest(data)}
       else{const result=await W6Auth.request('/api/user/places/'+kind+'/'+encodeURIComponent(id)+'/note',{method:'PATCH',body:{note}});item.note=result.item.note}
       try{localStorage.setItem('w6_profile_updated',String(Date.now()))}catch{}
       status.textContent='Note saved.';
     }catch(err){status.textContent=err.message||'Could not save note.'}
     finally{save.disabled=false}
   };
   detail.append(summary,label,save,status);host.append(detail);
 }
 function places(id,items){
   const box=$(id);box.replaceChildren();
   if(!items.length){const p=document.createElement('p');p.textContent='Nothing here yet. Favourite a place or mark a visit from its map card.';box.append(p);return}
   items.forEach(item=>{
     const row=document.createElement('article');row.className='place';const copy=document.createElement('div'),title=document.createElement('strong'),meta=document.createElement('small');
     title.textContent=item.name||'Place';meta.textContent=item.city||'';copy.append(title,document.createElement('br'),meta);row.append(copy);
     const key=item.storeId||item.id;if(/^\d+$/.test(String(key||''))){const a=document.createElement('a');a.href='../index.html?w6open=1&store='+encodeURIComponent(key);a.textContent='📍 Open on map';row.append(a)}
     if(id==='saved-list'||id==='visit-list')attachPlaceNote(row,item,id==='saved-list'?'saved':'visited');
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
 const claim=$('claim-form'),publish=$('publish-form');
 async function studioRequest(path,method='GET',body){return W6Auth.request(path,{method,body})}
 function reviewRow(box,title,detail,actions=[]){
   const row=document.createElement('div');row.className='review-row';const text=document.createElement('div'),strong=document.createElement('strong'),small=document.createElement('small');
   strong.textContent=title;small.textContent=detail;text.append(strong,document.createElement('br'),small);row.append(text);
   for(const [label,fn] of actions){const b=document.createElement('button');b.textContent=label;b.onclick=()=>fn(b);row.append(b)}
   box.append(row);
 }
 async function loadStudio(){
   if(studioLoaded)return;studioLoaded=true;
   if(guest){$('listing-status').textContent='Sign in to start a shop studio.';claim.hidden=true;publish.hidden=true;const a=document.createElement('a');a.className='primary';a.href='index.html?next='+encodeURIComponent(W6Auth.sitePath('user/dashboard.html')+'?view=studio');a.textContent='Sign in or create account';$('listing-status').after(a);return}
   try{
     if(user.role==='user'){
       $('listing-status').textContent='Start a shop studio to request access to your listing.';
       const b=document.createElement('button');b.className='primary';b.textContent='Start shop studio';
       $('listing-status').after(b);claim.hidden=true;publish.hidden=true;
       b.onclick=async()=>{try{const r=await studioRequest('/api/auth/owner-access','POST');user=r.user;b.remove();claim.hidden=false;publish.hidden=false;studioLoaded=false;await loadStudio()}catch(e){message(e.message)}};
       return;
     }
     const listings=await studioRequest('/api/owner/listings');stores=listings.listings||[];
     const select=publish.elements.storeId;select.replaceChildren(new Option('Choose listing',''));
     stores.forEach(s=>select.add(new Option(s.name+' · '+(s.city||''),String(s.id))));
     if(stores.length===1)select.selectedIndex=1;
     $('listing-status').textContent=stores.length?stores.length+' available listing'+(stores.length===1?'':'s'):'No verified listings yet. Request access below.';
     const claims=await studioRequest('/api/owner/claims');const cb=$('claim-list');cb.replaceChildren();
     (claims.claims||[]).forEach(c=>reviewRow(cb,c.listingName||'Listing #'+c.storeId,c.status));
     try{
       const summary=await studioRequest('/api/analytics/summary'),box=$('analytics');box.replaceChildren();
       for(const [label,key] of [['Pin opens','pin_open'],['Directions','directions'],['Website','website'],['Phone','phone']]){
         const stat=document.createElement('div');stat.className='stat';const val=document.createElement('strong'),caption=document.createElement('span');val.textContent=summary.counts?.[key]||0;caption.textContent=label;stat.append(val,caption);box.append(stat);
       }
     }catch{$('analytics').textContent='Analytics unavailable.'}
     const claimId=new URLSearchParams(location.search).get('claim');if(claimId)claim.elements.storeId.value=claimId;
     await published();preview();
   }catch(e){studioLoaded=false;message(e.message)}
 }
 async function published(){
   const box=$('studio-items'),id=publish.elements.storeId.value;box.replaceChildren();
   if(!id){box.textContent='Choose a listing above to see its content.';return}
   try{
     const [d,e,p]=await Promise.all([studioRequest('/api/store/'+id+'/deals'),studioRequest('/api/owner/events'),studioRequest('/api/owner/promotions')]);
     const rows=[...(d.deals||[]).map(x=>({...x,kind:'deals'})),...(e.events||[]).filter(x=>String(x.storeId)===id).map(x=>({...x,kind:'events'})),...(p.promotions||[]).filter(x=>String(x.storeId)===id).map(x=>({...x,kind:'promotions'}))];
     if(!rows.length){box.textContent='No published content yet.';return}
     for(const x of rows){
       const path=x.kind==='promotions'?'/api/owner/promotions/'+x.id:'/api/stores/'+id+'/'+x.kind+'/'+x.id;
       reviewRow(box,x.title,x.kind+(x.status?' · '+x.status:''),[['Remove',async()=>{if(!confirm('Remove this item?'))return;try{await studioRequest(path,'DELETE');published()}catch(err){message(err.message)}}]]);
     }
   }catch(err){box.textContent=err.message}
 }
 publish.elements.storeId.addEventListener('change',published);
 claim.onsubmit=async e=>{e.preventDefault();try{const v=new FormData(claim);await studioRequest('/api/claim','POST',{storeId:v.get('storeId'),phone:v.get('phone')});claim.reset();message('Listing request submitted.');studioLoaded=false;await loadStudio()}catch(err){message(err.message)}};
 function preview(){
   const kind=publish.elements.kind.value,title=publish.elements.title.value||'Your title',detail=publish.elements.detail.value||'Your details appear here.';
   $('date-field').hidden=kind==='deals';publish.elements.date.required=kind!=='deals';
   const host=$('studio-preview');
   if(kind==='events'){host.replaceChildren();const p=document.createElement('p');p.textContent='📅 '+title+' · '+(publish.elements.date.value||'Date')+' · '+detail;host.append(p);return}
   W6ShopFeature.render(host,kind==='promotions'?{preview:true,promotion:{title,detail}}:{preview:true,deals:[{title,detail}]});
 }
 publish.addEventListener('input',preview);publish.addEventListener('change',preview);preview();
 publish.onsubmit=async e=>{
   e.preventDefault();const v=new FormData(publish),id=v.get('storeId'),kind=v.get('kind');if(!id)return;
   const button=publish.querySelector('button');button.disabled=true;
   try{
     const body=kind==='events'?{title:v.get('title'),details:v.get('detail'),date:v.get('date')}:kind==='promotions'?{title:v.get('title'),detail:v.get('detail'),endsOn:v.get('date')}:{title:v.get('title'),detail:v.get('detail')};
     await studioRequest('/api/stores/'+encodeURIComponent(id)+'/'+kind,'POST',body);
     publish.elements.title.value='';publish.elements.detail.value='';message(kind==='promotions'?'Submitted for review.':'Published to your shop card.');preview();await published();
   }catch(err){message(err.message)}finally{button.disabled=false}
 };
 async function loadReview(){
   if(user.role!=='master')return;
   const claims=$('review-claims'),promos=$('review-promotions');
   claims.textContent='Loading…';promos.textContent='Loading…';
   try{
     const [c,p]=await Promise.all([studioRequest('/api/admin/claims'),studioRequest('/api/admin/promotions')]);claims.replaceChildren();promos.replaceChildren();
     if(!c.length)claims.textContent='No pending claims.';if(!p.promotions?.length)promos.textContent='No pending promotions.';
     for(const x of c){const actions=['approve','reject'].map(a=>[a,async()=>{if(!confirm(a+' this claim?'))return;try{await studioRequest('/api/admin/'+a,'POST',{claimId:x.id});loadReview()}catch(e){message(e.message)}}]);reviewRow(claims,x.listingName||'Listing #'+x.storeId,[x.name,x.email].filter(Boolean).join(' · '),actions)}
     for(const x of p.promotions||[]){const actions=['approved','rejected'].map(a=>[a==='approved'?'Approve':'Reject',async()=>{if(!confirm('Review this promotion?'))return;try{await studioRequest('/api/admin/promotions/'+x.id,'POST',{status:a});loadReview()}catch(e){message(e.message)}}]);reviewRow(promos,x.title,x.detail,actions)}
   }catch(e){message(e.message)}
 }
 page(new URLSearchParams(location.search).get('view')||'home',false);
 reveal();
})();