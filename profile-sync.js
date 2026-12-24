/* Keep map favourites and visits linked to the same profile as the dashboard. */
(function(){
  let data={saved:[],visited:[],prefs:{}}, ready=false, loading=null, loadingToken=null, loadedToken=null, queue=Promise.resolve();
  const currentToken=()=>W6Auth.getToken()||'guest';
  const idOf=x=>String(x?.storeId||x?.id||'');
  const has=(kind,id)=>ready&&loadedToken===currentToken()&&(data[kind]||[]).some(x=>idOf(x)===String(id));
  window.w6ProfileHas=has;
  window.w6IsFav=id=>has('saved',id);
  async function load(force=false){
    const token=currentToken();
    if(loading){
      if(loadingToken===token)return loading;
      await loading.catch(()=>{});return load(force);
    }
    if(loadedToken!==token){ready=false;data={saved:[],visited:[],prefs:{}};}
    if(ready&&!force)return data;
    loadingToken=token;
    loading=(async()=>{
      let result;
      if(token!=='guest'){
        const user=await W6Auth.me();
        if(!user)throw Error('Account service unavailable');
        result=await W6Auth.getUserData();
      }else result=W6Auth.guestData();
      if(currentToken()!==token)throw Error('Account changed. Please refresh.');
      data={saved:[],visited:[],prefs:{},...result};loadedToken=token;ready=true;
      refreshFilters();return data;
    })().finally(()=>{loading=null;loadingToken=null});
    return loading;
  }
  window.w6GetProfileVisits=()=>ready&&loadedToken===currentToken()?(data.visited||[]).slice():null;
  window.w6ReloadProfile=()=>load(true).then(()=>{window.w6RenderPersonalVisits?.()}).catch(()=>notify('Could not load your profile. Please try again.'));
  function refreshFilters(){
    if(window.__w6view==='visited')window.w6RenderPersonalVisits?.();
    if(!document.getElementById('modal')?.classList.contains('hidden'))return;
    try{window.w6RefreshProfileFilters?.()}catch{}
  }
  async function change(kind,id){
    await load();
    if(W6Auth.getToken()){
      const latest=await W6Auth.getUserData();
      data={...data,...latest};
    }
    const shop=typeof STORES!=='undefined'&&STORES.find(s=>String(s.id)===String(id));
    if(!shop)throw Error('Place not found');
    const items=(data[kind]||[]).slice(), index=items.findIndex(x=>idOf(x)===String(id));
    if(index>=0)items.splice(index,1);
    else items.push({id:String(id),storeId:Number(id),name:String(shop.name||'Place'),city:String(shop.city||''),province:String(shop.province||''),country:String(shop.country||''),address:String(shop.address||''),type:String(shop.type||''),when:new Date().toISOString()});
    if(items.length>200)throw Error('Your profile can hold up to 200 places per list.');
    if(W6Auth.getToken()){const result=await W6Auth.putUserData({[kind]:items});data={...data,...result}}
    else{data={...data,[kind]:items};W6Auth.saveGuest(data)}
    try{localStorage.setItem('w6_profile_updated',String(Date.now()))}catch{}
    window.dispatchEvent(new Event('w6-profile-changed'));
    syncCard(id);
    refreshFilters();
    return index<0;
  }
  const pending=new Set();
  function notify(message){
    let toast=document.getElementById('w6-card-status');
    if(!toast){toast=document.createElement('div');toast.id='w6-card-status';toast.setAttribute('role','status');toast.style.cssText='position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:10000;background:#14291c;color:#e8f0e9;border:1px solid #365640;border-radius:10px;padding:10px 14px;max-width:90vw;font:600 14px system-ui;pointer-events:none';document.body.append(toast)}
    toast.textContent=message;clearTimeout(toast._timer);toast._timer=setTimeout(()=>toast.remove(),3000);
  }
  function paint(button,kind,on){
    button.setAttribute('aria-pressed',String(on));
    button.classList.toggle(kind==='saved'?'fav-on':'vis-on',on);
    button.textContent=kind==='saved'?(on?'⭐ Favourite':'☆ Favourite'):(on?'✓ Visited':'📍 Mark as visited');
  }
  function enqueue(kind,id,button){
    const key=kind+':'+id;if(pending.has(key))return;
    pending.add(key);
    if(button){button.setAttribute('aria-busy','true');paint(button,kind,!button.classList.contains(kind==='saved'?'fav-on':'vis-on'))}
    queue=queue.catch(()=>{}).then(()=>change(kind,id)).then(added=>{
      if(kind==='visited')notify(added?'Visit added to your profile.':'Visit removed from your profile.');
    }).catch(error=>notify(error.message||'Could not update your profile.')).finally(()=>{
      pending.delete(key);button?.removeAttribute('aria-busy');syncCard(id);
    });
  }
  function syncCard(id){
    const card=document.getElementById('modal-box');
    if(!card||String(card.dataset.storeId)!==String(id))return;
    const fav=card.querySelector('[data-act="fav"]');
    if(fav&&!pending.has('saved:'+id))paint(fav,'saved',has('saved',id));
    let visit=card.querySelector('[data-act="profile-visit"]');
    if(!visit){
      const actions=card.querySelector('.modal-actions');
      if(actions){visit=document.createElement('button');visit.type='button';visit.dataset.act='profile-visit';visit.className='act-visit';actions.append(visit)}
    }
    if(visit&&!pending.has('visited:'+id))paint(visit,'visited',has('visited',id));
  }
  window.w6SyncProfileCard=id=>{syncCard(id);load().then(()=>syncCard(id)).catch(()=>{})};
  document.addEventListener('click',event=>{
    const button=event.target.closest?.('[data-act="fav"],[data-act="profile-visit"]');
    if(!button)return;
    const id=button.closest('[data-store-id]')?.dataset.storeId;if(!id)return;
    event.preventDefault();event.stopImmediatePropagation();
    enqueue(button.dataset.act==='fav'?'saved':'visited',id,button);
  },true);
  // The master's private map status follows their account across devices.
  const statusKeys={success:'w6iw-visited',failure:'w6iw-unsuccess',hidden:'w6iw-hidden',closed:'w6iw-closed',siteDown:'w6iw-dead-web'};
  let masterReady=false,statusTimer;
  function snapshot(){
    const result={};
    for(const [name,key] of Object.entries(statusKeys)){
      try{const list=JSON.parse(localStorage.getItem(key)||'[]');result[name]=Array.isArray(list)?list.map(Number).filter(Number.isFinite):[]}catch{result[name]=[]}
    }
    return result;
  }
  async function restoreMaster(){
    if(!window.w6CanManageMap||!W6Auth.getToken()||masterReady)return;
    try{
      const profile=await W6Auth.getUserData();
      if(profile.prefs?.mapStatus){
        for(const [name,key] of Object.entries(statusKeys)){
          const values=profile.prefs.mapStatus[name];
          if(Array.isArray(values))localStorage.setItem(key,JSON.stringify(values.map(Number).filter(Number.isFinite)));
        }
        if(window._w6invalidateVisitCaches)window._w6invalidateVisitCaches();
        try{if(typeof w6InvalidateStatusCaches==='function')w6InvalidateStatusCaches();if(typeof applyFilters==='function')applyFilters()}catch{}
      }
      masterReady=true;
    }catch{}
  }
  window.addEventListener('w6-role-ready',restoreMaster);
  window.w6ScheduleMasterStatus=()=>{
    if(!window.w6CanManageMap||!masterReady)return;
    clearTimeout(statusTimer);
    statusTimer=setTimeout(()=>{
      W6Auth.putUserData({prefs:{mapStatus:snapshot()}}).catch(()=>alert('Could not sync master map status. Please try again.'));
    },250);
  };
  let importing=false;
  async function importMasterFavourites(){
    if(!window.w6CanManageMap||importing||typeof STORES==='undefined')return;
    try{
      if(localStorage.getItem('w6_master_favs_imported'))return;
      const old=JSON.parse(localStorage.getItem('w6iw-favs')||'[]');
      if(!Array.isArray(old)||!old.length)return;
      importing=true;
      const current=await W6Auth.getUserData(),saved=Array.isArray(current.saved)?current.saved.slice():[];
      const ids=new Set(saved.map(idOf));
      for(const id of old){
        const shop=STORES.find(s=>String(s.id)===String(id));
        if(shop&&!ids.has(String(id))&&saved.length<200){saved.push({id:String(id),storeId:Number(id),name:shop.name,city:shop.city||''});ids.add(String(id))}
      }
      await W6Auth.putUserData({saved});localStorage.setItem('w6_master_favs_imported','yes');await load();
    }catch{}finally{importing=false}
  }
  window.addEventListener('w6-role-ready',importMasterFavourites);
  window.addEventListener('w6-stores-ready',importMasterFavourites);
  document.addEventListener('DOMContentLoaded',()=>{load().catch(()=>{});restoreMaster();importMasterFavourites()});
  window.addEventListener('w6-role-ready',()=>load(true).catch(()=>{}));
})();
window.addEventListener('pageshow',event=>{
  if(event.persisted&&window.W6Auth?.getToken()){
    // Reconcile cards and favourites after returning from the dashboard.
    window.dispatchEvent(new Event('w6-role-ready'));
    const card=document.getElementById('modal-box'),id=card?.dataset.storeId;
    if(id)window.w6SyncProfileCard?.(id);
  }
});

/* Apply server-side master edits to the public map on every device. */
(function(){
  let overrides=null,loading=null;
  function apply(){
    if(!overrides||typeof STORES==='undefined')return;
    try{
      const originals=typeof w6LoadStoresFromInline==='function'?w6LoadStoresFromInline():[];
      const existing=new Set(STORES.map(s=>String(s.id)));
      for(const s of originals){
        const o=overrides[s.id];
        if(o&&!o.removed&&!existing.has(String(s.id))&&
          (window.w6CanManageMap||!/facility|processing|testing lab|laboratory|\bfarm\b/i.test(String(s.type||'')+' '+String(s.name||''))))STORES.push(s);
      }
      for(let i=STORES.length-1;i>=0;i--){
        const s=STORES[i],o=overrides[s.id];if(!o)continue;
        if(o.removed){STORES.splice(i,1);continue}
        Object.assign(s,o);
      }
      if(typeof applyFilters==='function')applyFilters();
    }catch(e){console.warn('Listing sync:',e.message)}
  }
  async function load(){
    if(loading)return loading;
    loading=(async()=>{
      try{
        const api=(window.W6_OWNER_API||location.origin).replace(/\/$/,'');
        const r=await fetch(api+'/api/map/listing-overrides',{cache:'no-store'});
        if(!r.ok)return;
        overrides=(await r.json()).overrides||{};apply();
      }catch{}finally{loading=null}
    })();return loading;
  }
  window.addEventListener('w6-role-ready',()=>{apply();load()});
  window.addEventListener('w6-stores-ready',()=>{apply();load()});
  window.addEventListener('w6-listings-changed',load);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',load);else load();
})();

/* Personal map preferences stay on this device and never edit the shared listing. */
(function(){
  let reveal=false;
  function key(){return 'w6_personal_places_'+String(window.W6Auth?.getUser()?.id||'guest')}
  let cachedKey='',cached=null;
  function read(){const k=key();if(k===cachedKey&&cached)return cached;try{const d=JSON.parse(localStorage.getItem(k)||'{}');cached={closed:Array.isArray(d.closed)?d.closed:[],hidden:Array.isArray(d.hidden)?d.hidden:[]}}catch{cached={closed:[],hidden:[]}}cachedKey=k;return cached}
  function write(d){cached=d;try{localStorage.setItem(key(),JSON.stringify(d))}catch{}}
  window.w6PersonalVisible=id=>window.w6CanManageMap||reveal||!read().hidden.includes(String(id));
  function label(b,on){
    b.textContent=b.dataset.personal==='closed'?(on?'🚪 Reopen on my map':'🚪 Closed down'):(on?'👁 Show on my map':'🫣 Hide');
    b.setAttribute('aria-pressed',String(on));
  }
  window.w6PersonalShopButton=(kind,id)=>{
    const b=document.createElement('button');b.type='button';b.dataset.personal=kind;b.dataset.id=String(id);
    b.title='Personal preference on this device';label(b,read()[kind].includes(String(id)));
    b.onclick=e=>{
      e.preventDefault();e.stopPropagation();const d=read(),list=d[kind],on=list.includes(String(id));
      d[kind]=on?list.filter(x=>x!==String(id)):[...list,String(id)];write(d);label(b,!on);refreshToggle();
      if(kind==='hidden'){try{closeModal();applyFilters()}catch{}}
      const msg=document.createElement('div');msg.setAttribute('role','status');
      msg.style.cssText='position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:10000;background:#14291c;color:#e8f0e9;border:1px solid #365640;border-radius:10px;padding:10px 14px;font:600 14px system-ui';
      msg.textContent=kind==='closed'?(on?'Closed mark removed.':'Marked closed on your map.'):(on?'Place shown on your map.':'Place hidden on your map.');
      document.body.append(msg);setTimeout(()=>msg.remove(),3000);
    };return b;
  };
  let toggle;
  function refreshToggle(){
    if(!toggle)return;
    toggle.hidden=!!window.w6CanManageMap||!read().hidden.length;
    toggle.textContent=reveal?'Hide hidden places':'Show hidden places';
    toggle.setAttribute('aria-pressed',String(reveal));
  }
  function mount(){
    const count=document.getElementById('results-count');if(!count||toggle)return;
    toggle=document.createElement('button');toggle.type='button';toggle.className='modal-link';
    toggle.onclick=()=>{reveal=!reveal;refreshToggle();try{applyFilters()}catch{}};
    count.after(toggle);refreshToggle();try{if(typeof applyFilters==='function')applyFilters()}catch{}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
  window.addEventListener('w6-role-ready',refreshToggle);
})();
