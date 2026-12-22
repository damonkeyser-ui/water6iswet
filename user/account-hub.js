(async function(){
 const $=id=>document.getElementById(id), panels=[...document.querySelectorAll('[data-panel]')];
 const message=(text)=>{const el=$('hub-message');el.textContent=text;el.hidden=!text};
 const guest=new URLSearchParams(location.search).get('guest')==='1';
 let user;
 try{user=guest?{name:W6Auth.guestData().prefs?.name||'Guest',email:'',role:'guest'}:await W6Auth.me(true)}
 catch(err){
   const box=document.createElement('div');box.style.cssText='padding:24px;color:#e8f0e9;font:16px system-ui';
   const text=document.createElement('p');text.textContent='Your session could not be checked. Please retry.';
   const retry=document.createElement('button');retry.textContent='Retry';retry.onclick=()=>location.reload();box.append(text,retry);
   document.querySelector('.hub-shell')?.remove();document.querySelector('.bottom-nav')?.remove();
   document.body.append(box);document.documentElement.classList.remove('account-pending');return;
 }
 if(!user){location.replace('index.html?next='+encodeURIComponent(W6Auth.sitePath('user/dashboard.html')+location.search));return}
 window.w6HubIdentity=String(user.id||'')+':'+user.role;
 const reveal=()=>document.documentElement.classList.remove('account-pending');
 if(user.role==='master'&&new URLSearchParams(location.search).get('view')!=='profile'){window.W6MasterDashboard.mount();reveal();return}
 let data={saved:[],visited:[]},access=null,stores=[],studioLoaded=false;
 const names={home:'Overview',saved:'Favourites',visits:'Visits',membership:'Membership',studio:'Shop studio',manage:'Management',profile:'Profile',report:'Report an issue'};
 const aliases={visited:'visits',dashboard:'home',admin:'manage',owner:'studio'};
 function page(name,push=true){
   name=aliases[name]||name;
   if(user.role==='master'&&name!=='profile'){location.assign('dashboard.html?view=home');return}
   if(!names[name]||name==='studio'||(name==='manage'&&user.role!=='master'))name='home';
   $('back-overview').hidden=name==='home';
   panels.forEach(p=>p.hidden=p.dataset.panel!==name);
   document.querySelectorAll('[data-page]').forEach(b=>b.classList.toggle('on',b.dataset.page===name));
   $('page-title').textContent=names[name];message('');
   if(push){const url=new URL(location.href);url.searchParams.set('view',name);history.pushState({},'',url)}
   window.scrollTo({top:0,left:0,behavior:'instant'});
   const heading=document.querySelector('[data-panel="'+name+'"] h1');
   if(push&&heading){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true})}
   if(name==='studio')loadStudio();if(name==='manage')loadReview();
 }
 document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>page(b.dataset.page)));
 window.addEventListener('popstate',()=>page(new URLSearchParams(location.search).get('view')||'home',false));
 $('profile-button').onclick=()=>page('profile');
 $('back-overview').onclick=()=>{if(user.role==='master'){location.assign('dashboard.html?view=home');return}page('home');$('greeting').setAttribute('tabindex','-1');$('greeting').focus({preventScroll:true})};
 async function logout(){if(!guest)await W6Auth.logout();location.replace('index.html')}
 $('logout-side').onclick=logout;$('logout-profile').onclick=logout;
 $('greeting').textContent='Welcome back, '+(user.name||'friend').split(/\s+/)[0];
 document.querySelectorAll('[data-page="studio"]').forEach(el=>el.hidden=true);
 $('manage-nav').hidden=user.role!=='master';
 const deletion=$('delete-account'),deletionPanel=$('account-deletion'),deleteError=$('delete-account-error');
 deletionPanel.hidden=guest;
 if(user.role==='master'){
   deletionPanel.querySelector('details').hidden=true;
   deletionPanel.querySelector('.danger-heading h2').textContent='Account settings';
   deletionPanel.querySelector('.danger-heading p').textContent='Master accounts are protected from self-deletion.';
   deletionPanel.querySelector('.cancel-first p').textContent='Members must cancel any linked subscription before deleting their account. Your master account does not require a subscription.';
   deletionPanel.querySelector('.cancel-first button').hidden=true;
   $('back-overview').querySelector('span').textContent='Back to management';
   document.querySelectorAll('.hub-nav [data-page],.bottom-nav [data-page]').forEach(b=>{if(b.dataset.page!=='profile'&&b.dataset.page!=='manage')b.hidden=true});
 }
 const deletionDetails=deletionPanel.querySelector('details');
 $('cancel-delete').onclick=()=>{deletion.reset();deleteError.hidden=true;deleteError.textContent='';deletionDetails.open=false;deletionDetails.querySelector('summary').focus()};
 deletionDetails.addEventListener('toggle',()=>{if(!deletionDetails.open){deletion.reset();deleteError.hidden=true;deleteError.textContent=''}});
 deletion.onsubmit=async e=>{
   e.preventDefault();if(!deletion.reportValidity())return;
   const button=deletion.querySelector('[type="submit"]');if(button.disabled)return;
   button.disabled=true;deleteError.hidden=true;deleteError.textContent='';
   try{
     const result=await W6Auth.request('/api/account/delete',{method:'POST',body:{password:deletion.elements.password.value}});
     if(!result?.ok)throw Error('Deletion was not confirmed. Please try again.');
     deletion.reset();W6Auth.setSession(null,null);
     try{localStorage.removeItem('w6_user')}catch(_){}
     location.replace('index.html?deleted=1');
   }catch(err){deletion.elements.password.value='';deleteError.textContent=err.message||'Could not delete your account. Please try again.';deleteError.hidden=false}
   finally{button.disabled=false}
 };
 if(user.role==='master'){const b=document.createElement('button');b.textContent='👑 Management';b.onclick=()=>page('manage');document.querySelector('.actions').append(b);const analytics=document.createElement('a');analytics.href='../management/analytics.html';analytics.textContent='Management analytics';document.querySelector('.actions').append(analytics)}
 const profile=$('profile-form');profile.elements.name.value=user.name||'';profile.elements.email.value=user.email||'';
 profile.onsubmit=async e=>{e.preventDefault();try{let r;if(guest){const local=W6Auth.guestData();local.prefs={...local.prefs,name:profile.elements.name.value};W6Auth.saveGuest(local);r={user:{...user,name:local.prefs.name}}}else r=await W6Auth.request('/api/user/profile',{method:'PATCH',body:{name:profile.elements.name.value}});user=r.user;$('greeting').textContent='Welcome back, '+user.name.split(/\s+/)[0];message('Profile saved.')}catch(err){message(err.message)}};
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
     const key=item.storeId||item.id;if(/^\d+$/.test(String(key||''))){const a=document.createElement('a');a.href='../index.html?w6open=1&store='+encodeURIComponent(key);a.textContent='Open on map ↗';row.append(a)}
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
 function renderVisitHistory(){
 const box=$('visit-list'),search=$('visit-search');if(!box||!search)return;
 const query=search.value.trim().toLowerCase(),items=(data.visited||[]).slice().reverse().filter(x=>[x.name,x.city].join(' ').toLowerCase().includes(query));
 box.replaceChildren();
 if(!items.length){const p=document.createElement('p');p.className='visit-empty';p.textContent=query?'No visits match your search.':'No visits recorded yet. Mark a place visited on the map to start your history.';box.append(p);return}
 const groups=new Map();for(const item of items){const city=item.city||'Other places';if(!groups.has(city))groups.set(city,[]);groups.get(city).push(item)}
 for(const [city,rows] of groups){
  const group=document.createElement('details');group.className='visit-group';group.open=true;
  const summary=document.createElement('summary');summary.textContent=city+' · '+rows.length;group.append(summary);
  for(const item of rows){
   const row=document.createElement('article');row.className='visit-record';const title=document.createElement('strong');title.textContent=item.name||'Place';
   const badge=document.createElement('span');badge.className='visit-badge';badge.textContent='Visited';
   row.append(title,badge);
   const date=new Date(item.when||item.date||'');if(Number.isFinite(date.getTime())){const meta=document.createElement('small');meta.textContent=date.toLocaleDateString();row.append(meta)}
   const id=item.storeId||item.id;if(/^\d+$/.test(String(id||''))){const link=document.createElement('a');link.href='../index.html?w6open=1&store='+encodeURIComponent(id);link.textContent='Open on map ↗';row.append(link)}
   group.append(row);
  }
  box.append(group);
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
 window.addEventListener('pageshow',event=>{if(event.persisted)refreshPlaces()});
 window.addEventListener('storage',event=>{if(event.key==='w6_profile_updated')refreshPlaces()});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refreshPlaces()});
 try{
   data=guest?W6Auth.guestData():await W6Auth.getUserData();renderPlaces();
   access=guest?{plan:'free',status:'Guest',endsAt:null}:await W6Auth.request('/api/billing/access');
   $('plan-name').textContent=user.role==='master'?'Master':access.plan==='free'?'No plan':access.plan;
   $('membership-title').textContent=user.role==='master'?'Master access':access.plan==='free'?'No active membership':access.plan+' membership';
   $('membership-status').textContent=user.role==='master'?'Your master account includes access.':access.status+' · '+(access.endsAt?'Until '+new Date(access.endsAt).toLocaleDateString():'No renewal date');
   $('membership-checkout').hidden=user.role==='master'||(access.plan!=='free'&&!!access.endsAt);
   $('billing-portal').hidden=!access.endsAt||user.role==='master';
   $('cancel-subscription').hidden=!access.endsAt||user.role==='master';

 }catch(err){message('Account data could not be loaded. Please refresh.')}
 if(guest){$('logout-side').textContent='Sign in';$('logout-profile').textContent='Sign in';$('membership-status').textContent='Guest profile · saved on this device';$('billing-portal').hidden=true}
 $('membership-checkout').onclick=async()=>{
   const b=$('membership-checkout');
   if(user.role==='master'){message('Your master account already has access.');return}
   if(guest){location.href='index.html?next='+encodeURIComponent(W6Auth.sitePath('user/dashboard.html')+'?view=membership');return}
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