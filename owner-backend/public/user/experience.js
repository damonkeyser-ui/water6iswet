(function(){
  const $=id=>document.getElementById(id), api=(window.W6_OWNER_API||'').replace(/\/$/,'');
  const categories=[['🌿','Dispensaries','Dispensary'],['🪪','Private clubs','Private Club'],['🌱','Grow shops','Grow Shop'],['🧴','CBD shops','CBD Shop'],['🔥','Headshops','Headshop']];
  for(const [emoji,label,type] of categories){
    const a=document.createElement('a');a.className='category-tile';a.href='../index.html?w6open=1&category='+encodeURIComponent(type);
    const icon=document.createElement('span');icon.textContent=emoji;const title=document.createElement('strong');title.textContent=label;a.append(icon,title);$('category-grid').append(a);
  }
  async function events(){
    const box=$('upcoming-events');
    try{
      const response=await fetch(api+'/api/events');if(!response.ok)throw Error();
      const data=await response.json();const rows=(data.events||[]).slice().sort((a,b)=>a.date.localeCompare(b.date)).slice(0,6);
      box.replaceChildren();
      if(!rows.length){box.textContent='📅 No upcoming community events published yet.';return}
      for(const event of rows){
        const card=document.createElement('article');card.className='event-tile';
        const date=document.createElement('small');date.textContent='📅 '+event.date+(event.time?' · '+event.time:'');
        const title=document.createElement('strong');title.textContent=event.title;
        card.append(date,title);
        if(event.details){const p=document.createElement('small');p.textContent=event.details;card.append(p)}
        if(event.website&&/^https?:\/\//i.test(event.website)){const link=document.createElement('a');link.href=event.website;link.textContent='Event website ↗';link.target='_blank';link.rel='noopener noreferrer';card.append(link)}
        box.append(card);
      }
    }catch{box.textContent='Events are temporarily unavailable.'}
  }
  events();
  let selected=null,timer,serial=0;
  async function search(q){
    const version=++serial,results=$('master-results');results.textContent='Searching…';
    try{
      const data=await W6Auth.request('/api/master/listings?q='+encodeURIComponent(q));
      if(version!==serial)return;
      results.replaceChildren();
      if(!data.listings.length){results.textContent='No matching listings.';return}
      for(const row of data.listings){
        const button=document.createElement('button');button.type='button';button.textContent='📍 '+row.name+' · '+(row.city||'')+' · '+(row.type||'');
        button.onclick=()=>edit(row);results.append(button);
      }
      if(data.total>data.listings.length){const note=document.createElement('small');note.textContent='Refine your search to see more results.';results.append(note)}
      const id=new URLSearchParams(location.search).get('store');if(id){const row=data.listings.find(r=>String(r.id)===id);if(row)edit(row)}
    }catch{if(version===serial)results.textContent='Could not load listings.'}
  }
  const types=['Dispensary','Private Club','CBD Shop','Grow Shop','Headshop','Grow Facility','Processing Facility','Testing Lab','Farm'];
  function edit(row){
    selected=row;$('master-selected').textContent='✏️ '+row.name;
    const fields=$('master-fields');fields.replaceChildren();
    for(const key of ['name','type','address','city','country','phone','website','hours','description','lat','lng']){
      const label=document.createElement('label');label.className='input-label';label.textContent=key[0].toUpperCase()+key.slice(1);
      let input;
      if(key==='type'){input=document.createElement('select');for(const value of new Set([row.type,...types].filter(Boolean))){const option=document.createElement('option');option.value=value;option.textContent=value;input.append(option)}}
      else{input=document.createElement('input');input.type=['lat','lng'].includes(key)?'number':'text';if(input.type==='number')input.step='any';input.maxLength=key==='description'?1500:500}
      input.name=key;input.value=row[key]??'';label.append(input);fields.append(label);
    }
    $('master-message').textContent='';$('master-form').hidden=false;
  }
  W6Auth.me().then(user=>{
    if(user?.role!=='master')return;
    $('master-tools').hidden=false;
    W6Auth.getUserData().then(profile=>{
      const status=profile.prefs?.mapStatus||{};
      $('master-status-summary').textContent='📍 '+(status.success||[]).length+' successes · '+(status.failure||[]).length+' failures · '+(status.hidden||[]).length+' hidden · '+(status.closed||[]).length+' closed';
    }).catch(()=>{});
    $('master-search-toggle').onclick=()=>{
      const panel=$('master-editor');panel.hidden=!panel.hidden;
      if(!panel.hidden){$('master-query').focus();search($('master-query').value)}
    };
    $('master-query').oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>search($('master-query').value),250)};
    $('master-form').onsubmit=async event=>{
      event.preventDefault();if(!selected)return;
      const message=$('master-message'),changes={};
      for(const [key,value] of new FormData(event.currentTarget)){
        if(String(selected[key]??'')!==value)changes[key]=['lat','lng'].includes(key)&&value!==''?Number(value):value;
      }
      try{const result=await W6Auth.request('/api/master/listings/'+selected.id,{method:'PUT',body:changes});selected=result.listing;message.textContent='✓ Listing saved to the live map.'}
      catch(error){message.textContent=error.message||'Could not save listing.'}
    };
    const id=new URLSearchParams(location.search).get('store');
    if(id&&/^[1-9]\d{0,8}$/.test(id)){
      $('master-editor').hidden=false;$('master-query').value=id;search(id);
    }
  });
})();