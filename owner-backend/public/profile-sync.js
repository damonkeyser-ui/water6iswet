/* Keep map favourites and visits linked to the same profile as the dashboard. */
(function(){
  let data={saved:[],visited:[],prefs:{}}, ready=false, loading=null, queue=Promise.resolve();
  const idOf=x=>String(x?.storeId||x?.id||'');
  const has=(kind,id)=>(data[kind]||[]).some(x=>idOf(x)===String(id));
  window.w6ProfileHas=has;
  window.w6IsFav=id=>has('saved',id);
  async function load(){
    if(loading)return loading;
    loading=(async()=>{
      if(W6Auth.getToken()){
        const user=await W6Auth.me();
        if(!user&&W6Auth.getToken())throw Error('Account service unavailable');
        data=user?await W6Auth.getUserData():W6Auth.guestData();
      }else data=W6Auth.guestData();
      data={saved:[],visited:[],prefs:{},...data};ready=true;
      try{if(typeof applyFilters==='function')applyFilters()}catch{}
      return data;
    })().finally(()=>loading=null);
    return loading;
  }
  async function change(kind,id){
    await load();
    const shop=typeof STORES!=='undefined'&&STORES.find(s=>String(s.id)===String(id));
    if(!shop)throw Error('Place not found');
    const items=(data[kind]||[]).slice(), index=items.findIndex(x=>idOf(x)===String(id));
    if(index>=0)items.splice(index,1);
    else items.push({id:String(id),storeId:Number(id),name:String(shop.name||'Place'),city:String(shop.city||''),when:new Date().toISOString()});
    if(items.length>200)throw Error('Your profile can hold up to 200 places per list.');
    if(W6Auth.getToken()){const result=await W6Auth.putUserData({[kind]:items});data={...data,...result}}
    else{data={...data,[kind]:items};W6Auth.saveGuest(data)}
    window.dispatchEvent(new Event('w6-profile-changed'));
    syncCard(id);
    try{if(typeof applyFilters==='function')applyFilters()}catch{}
  }
  function enqueue(kind,id,button){
    if(button)button.disabled=true;
    queue=queue.catch(()=>{}).then(()=>change(kind,id)).catch(error=>alert(error.message||'Could not update your profile.')).finally(()=>{if(button)button.disabled=false});
  }
  function syncCard(id){
    const card=document.getElementById('modal-box');
    if(!card||String(card.dataset.storeId)!==String(id))return;
    const fav=card.querySelector('[data-act="fav"]');
    if(fav){fav.textContent=has('saved',id)?'⭐ Favourite':'☆ Favourite';fav.classList.toggle('fav-on',has('saved',id))}
    let visit=card.querySelector('[data-act="profile-visit"]');
    if(!visit&&window.w6CanManageMap){
      const actions=card.querySelector('.modal-actions');
      if(actions){visit=document.createElement('button');visit.type='button';visit.dataset.act='profile-visit';visit.className='act-visit';actions.append(visit)}
    }
    if(visit){visit.textContent=has('visited',id)?'✓ Visited':'📍 Mark as visited';visit.classList.toggle('vis-on',has('visited',id))}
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
  window.addEventListener('w6-role-ready',()=>load().catch(()=>{}));
})();