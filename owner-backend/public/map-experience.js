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
  let facilitiesBound=false;
  function setupFacilities(){
    const toggle=document.getElementById('facilities-toggle'),menu=document.getElementById('facility-menu'),chips=document.getElementById('chips');
    if(!toggle||!menu||!chips||facilitiesBound)return;
    facilitiesBound=true;
    function close(){menu.hidden=true;toggle.setAttribute('aria-expanded','false')}
    function position(){
      const r=toggle.getBoundingClientRect(),m=menu.getBoundingClientRect();
      menu.style.left=Math.max(8,Math.min(r.left,window.innerWidth-m.width-8))+'px';
      menu.style.top=Math.max(8,Math.min(r.bottom+6,window.innerHeight-m.height-8))+'px';
    }
    new MutationObserver(()=>toggle.classList.toggle('on',!!menu.querySelector('.chip.on'))).observe(menu,{subtree:true,attributes:true,attributeFilter:['class']});
    toggle.addEventListener('click',()=>{
      if(!window.w6CanManageMap)return;
      if(!menu.hidden){close();return}
      menu.hidden=false;position();toggle.setAttribute('aria-expanded','true');
    });
    menu.addEventListener('click',event=>{
      const option=event.target.closest('[data-f]');if(!option)return;
      toggle.classList.add('on');close();toggle.focus({preventScroll:true});
    },true);
    chips.addEventListener('click',event=>{
      if(event.target.closest('.chip[data-f]')){toggle.classList.remove('on');close()}
    },true);
    document.addEventListener('pointerdown',event=>{if(!menu.contains(event.target)&&!toggle.contains(event.target))close()});
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!menu.hidden){close();toggle.focus()}});
    chips.addEventListener('scroll',close,{passive:true});
    window.addEventListener('resize',close);
  }
  function configure(){
    const chips=document.getElementById('chips');
    setupFacilities();
    if(window.bindOpenAndChips)window.bindOpenAndChips();
    const params=new URLSearchParams(location.search);
    const entered=!document.getElementById('age-gate') || document.getElementById('age-gate').classList.contains('hidden');
    if(!entered)return;
    const category=params.get('category');
    if(category&&chips&&!categoryApplied){
      const allowed=['Dispensary','Private Club','Grow Shop','CBD Shop','Headshop','Grow Facility','Processing Facility','Testing Lab','Farm'];
      if(allowed.includes(category)&&(!['Grow Facility','Processing Facility','Testing Lab','Farm'].includes(category)||window.w6CanManageMap)){
        const chip=[...document.querySelectorAll('#chips [data-f], #facility-menu [data-f]')].find(el=>el.dataset.f===category);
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