/* Site link analytics and public GitHub issue drafts. */
(function(){
  // Reserved analytics channel. It is outside the map's store ID range.
  const BLEAF_CHANNEL=999999999;
  function track(event){
    const link=event.target.closest?.('a[href]');if(!link)return;
    let url;try{url=new URL(link.href,location.href)}catch{return}
    if(!['b-leaf.co.za','www.b-leaf.co.za'].includes(url.hostname.toLowerCase()))return;
    const base=(window.W6_OWNER_API||'').replace(/\/$/,'');if(!base)return;
    fetch(base+'/api/analytics/track',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({storeId:BLEAF_CHANNEL,event:'website',placement:location.pathname.includes('/user/')?'dashboard':(/\/(?:index\.html)?$/.test(location.pathname)?'map':'other')}),keepalive:true}).catch(()=>{});
  }
  document.addEventListener('click',track,true);
  document.addEventListener('auxclick',event=>{if(event.button===1)track(event)},true);
  document.addEventListener('submit',event=>{
    const form=event.target.closest?.('[data-issue-form]');if(!form)return;
    event.preventDefault();
    if(!form.reportValidity())return;
    const values=new FormData(form),category=String(values.get('category')||'Other'),title=String(values.get('title')||'').trim(),details=String(values.get('details')||'').trim();
    if(!title||!details)return;
    const url=new URL('https://github.com/damonkeyser-ui/water6iswet/issues/new');
    url.searchParams.set('title','[Site report] '+category+': '+title);
    url.searchParams.set('body','Category: '+category+'\n\n'+details);
    window.open(url.toString(),'_blank','noopener,noreferrer');
    const status=form.querySelector('.issue-note');
    if(status){status.replaceChildren(document.createTextNode('Review and submit the public issue on GitHub. '));const link=document.createElement('a');link.href=url.toString();link.target='_blank';link.rel='noopener noreferrer';link.className='issue-link';link.textContent='Open draft again';status.append(link)}
  });
})();