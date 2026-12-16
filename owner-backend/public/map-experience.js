(function(){
  let overrides={}, categoryApplied=false, storeOpened=false;
  function apply(){
    if(typeof STORES==='undefined')return;
    let changed=false;
    for(const store of STORES){
      const patch=overrides[String(store.id)];if(!patch)continue;
      Object.assign(store,patch);try{delete store.__cat}catch{}changed=true;
    }
    if(changed&&typeof applyFilters==='function')try{applyFilters()}catch{}
  }
  async function refresh(){
    try{
      const response=await fetch((window.W6_OWNER_API||location.origin)+'/api/map/listing-overrides',{cache:'no-store'});
      if(!response.ok)return;const data=await response.json();overrides=data.overrides||{};apply();
    }catch{}
  }
  function configure(){
    const chips=document.getElementById('chips');
    if(window.w6CanManageMap&&chips&&!chips.querySelector('[data-f="Processing Facility"]')){
      for(const [type,label] of [['Processing Facility','⚙️ Processing'],['Testing Lab','🧪 Labs'],['Farm','🚜 Farms']]){
        const button=document.createElement('button');button.className='chip';button.type='button';button.dataset.f=type;button.dataset.masterOnly='1';button.textContent=label;chips.append(button);
      }
      if(window.bindOpenAndChips)window.bindOpenAndChips();
    }
    const params=new URLSearchParams(location.search);
    const entered=!document.getElementById('age-gate') || document.getElementById('age-gate').classList.contains('hidden');
    if(!entered)return;
    const category=params.get('category');
    if(category&&chips&&!categoryApplied){
      const allowed=['Dispensary','Private Club','Grow Shop','CBD Shop','Headshop','Grow Facility','Processing Facility','Testing Lab','Farm'];
      if(allowed.includes(category)&&(!['Grow Facility','Processing Facility','Testing Lab','Farm'].includes(category)||window.w6CanManageMap)){
        const chip=[...chips.querySelectorAll('[data-f]')].find(el=>el.dataset.f===category);
        if(chip&&!chip.hidden){categoryApplied=true;chip.click()}
      }
    }
    const storeId=params.get('store');
    if(storeId&&!storeOpened&&typeof STORES!=='undefined'){
      const shop=STORES.find(s=>String(s.id)===storeId);
      if(shop&&typeof openModal==='function'){storeOpened=true;openModal(shop)}
    }
  }
  window.addEventListener('w6-map-entered',configure);
  window.addEventListener('w6-role-ready',()=>{configure();apply()});
  window.addEventListener('w6-stores-ready',()=>{configure();apply()});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{configure();refresh()});
  else{configure();refresh()}
})();