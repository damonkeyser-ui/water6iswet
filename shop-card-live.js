window.w6LoadShopFeatures=async function(id){
  const card=document.getElementById('modal-box'),meta=card?.querySelector('.shop-meta');
  if(!meta||String(card.dataset.storeId)!==String(id))return;
  card.querySelector('.w6-features')?.remove();
  const host=document.createElement('div');host.className='w6-features';host.hidden=true;meta.after(host);
  const api=(window.W6_OWNER_API||location.origin).replace(/\/$/,'');
  const get=async path=>{const r=await fetch(api+path);if(!r.ok)throw Error();return r.json()};
  const [d,p]=await Promise.allSettled([get('/api/store/'+encodeURIComponent(id)+'/deals'),get('/api/store/'+encodeURIComponent(id)+'/promotion')]);
  if(!host.isConnected||!window.W6ShopFeature)return;
  W6ShopFeature.render(host,{deals:d.status==='fulfilled'?d.value.deals||[]:[],promotion:p.status==='fulfilled'?p.value.promotion:null});
};