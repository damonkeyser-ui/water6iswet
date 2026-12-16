(function(){
  const $=id=>document.getElementById(id),api=(window.W6_OWNER_API||location.origin).replace(/\/$/,'');
  const form=$('promotion-form'),deal=$('dealForm'),picker=$('promotion-store'),dealPicker=$('deal-store');
  if(!form||!deal)return;
  const token=localStorage.getItem('w6_auth_token')||localStorage.getItem('w6_owner_token');
  async function request(path,method='GET',body){
    const r=await fetch(api+path,{method,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
    const data=await r.json().catch(()=>({}));if(!r.ok)throw Error(data.error||'Request failed');return data;
  }
  function preview(){
    if(!window.W6ShopFeature)return;
    const dv=new FormData(deal),pv=new FormData(form);
    W6ShopFeature.render($('deal-preview'),{preview:true,deals:[{title:dv.get('title')||'Your deal title',detail:dv.get('detail')||'Your offer details appear here.'}]});
    W6ShopFeature.render($('promotion-preview'),{preview:true,promotion:{title:pv.get('title')||'Your promotion title',detail:pv.get('detail')||'Your promotion details appear here.'}});
  }
  deal.addEventListener('input',preview);form.addEventListener('input',preview);preview();
  document.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>document.querySelector('[data-view="'+b.dataset.jump+'"]')?.click());
  async function list(){
    const box=$('promotion-list');box.textContent='Loading promotions…';
    try{
      const data=await request('/api/owner/promotions');box.replaceChildren();
      if(!data.promotions.length){box.textContent='No promotions submitted yet.';return}
      for(const p of data.promotions){
        const row=document.createElement('div');row.className='list-row';
        const title=document.createElement('strong');title.textContent=p.title+' · '+p.status;
        const remove=document.createElement('button');remove.className='btn ghost';remove.textContent='Remove';remove.onclick=async()=>{if(!confirm('Remove this promotion?'))return;try{await request('/api/owner/promotions/'+encodeURIComponent(p.id),'DELETE');await list()}catch(e){$('promotion-message').textContent=e.message}};
        row.append(title,remove);box.append(row);
      }
    }catch(e){box.textContent=e.message}
  }
  async function init(){
    if(!token)return;
    try{
      const data=await request('/api/owner/listings');
      picker.replaceChildren(new Option('Choose a listing',''));
      for(const l of data.listings||[])picker.add(new Option(l.name+' · '+(l.city||''),String(l.id)));
      if(picker.options.length===2)picker.selectedIndex=1;
      await list();
    }catch(e){$('promotion-message').textContent=e.message}
  }
  form.addEventListener('submit',async e=>{
    e.preventDefault();const message=$('promotion-message'),v=new FormData(form),button=form.querySelector('button[type=submit]');
    if(!picker.value)return;button.disabled=true;message.textContent='Submitting…';
    try{await request('/api/stores/'+encodeURIComponent(picker.value)+'/promotions','POST',{title:v.get('title'),detail:v.get('detail'),endsOn:v.get('endsOn')});form.reset();preview();message.textContent='Submitted for master review.';await list()}
    catch(error){message.textContent=error.message}finally{button.disabled=false}
  });
  init();
})();