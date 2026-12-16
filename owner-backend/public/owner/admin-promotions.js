(function(){
 const base=(window.W6_OWNER_API||location.origin).replace(/\/$/,''),token=localStorage.getItem('w6_auth_token')||localStorage.getItem('w6_owner_token');
 const list=document.getElementById('promotion-review'),status=document.getElementById('promotion-review-status');
 async function req(path,body){const r=await fetch(base+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||'Request failed');return d}
 async function load(){
  try{
   const d=await req('/api/admin/promotions');list.replaceChildren();status.textContent=d.promotions.length?'Review sponsored placements before publishing.':'No pending promotions.';
   for(const p of d.promotions){
    const row=document.createElement('article');row.className='list-row';
    const copy=document.createElement('div'),title=document.createElement('strong'),detail=document.createElement('p');
    title.textContent=p.title+' · Listing #'+p.storeId;detail.textContent=p.detail+' · Until '+p.endsOn;copy.append(title,detail);row.append(copy);
    for(const decision of ['approved','rejected']){
     const b=document.createElement('button');b.className='btn ghost';b.textContent=decision==='approved'?'Approve':'Reject';
     b.onclick=async()=>{if(!confirm(decision==='approved'?'Publish this sponsored placement?':'Reject this placement?'))return;b.disabled=true;try{await req('/api/admin/promotions/'+encodeURIComponent(p.id),{status:decision});await load()}catch(e){status.textContent=e.message;b.disabled=false}};
     row.append(b);
    }list.append(row);
   }
  }catch(e){status.textContent=e.message}
 }load();
})();