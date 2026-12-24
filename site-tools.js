/* Site link analytics and public GitHub issue drafts. */
(function(){
  // Reserved analytics channel. It is outside the map's store ID range.
  const BLEAF_CHANNEL=999999999;
  function track(event){
    const link=event.target.closest?.('a[href]');if(!link||link.hasAttribute('data-bleaf-browser'))return;
    let url;try{url=new URL(link.href,location.href)}catch{return}
    if(!['b-leaf.co.za','www.b-leaf.co.za'].includes(url.hostname.toLowerCase()))return;
    const base=(window.W6_OWNER_API||'').replace(/\/$/,'');if(!base)return;
    fetch(base+'/api/analytics/track',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({storeId:BLEAF_CHANNEL,event:'website',placement:location.pathname.includes('/user/')?'dashboard':(/\/(?:index\.html)?$/.test(location.pathname)?'map':'other')}),keepalive:true}).catch(()=>{});
  }
  document.addEventListener('click',track,true);
  document.addEventListener('auxclick',event=>{if(event.button===1)track(event)},true);
  window.w6SendSupportReport=async function(values){
    const base=(window.W6_OWNER_API||'').replace(/\/$/,'');
    if(!base)throw Error('Email support is not available yet. Your report has not been sent.');
    let response;
    try{response=await fetch(base+'/api/support/email',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(values),signal:AbortSignal.timeout(15000)})}
    catch{throw Error('Could not reach email support. Your report has not been sent.')}
    if(!response.ok){
      const body=await response.json().catch(()=>({}));
      throw Error(response.status===404?'Email support is not available yet. Your report has not been sent.':(body.error||'Your report could not be sent. Please try again later.'));
    }
  };
  document.addEventListener('submit',async event=>{
    const form=event.target.closest?.('[data-issue-form]');if(!form)return;
    event.preventDefault();if(!form.reportValidity())return;
    const values=new FormData(form),button=form.querySelector('button[type=submit]'),status=form.querySelector('.issue-note');
    if(button)button.disabled=true;if(status)status.textContent='Sending…';
    try{
      await window.w6SendSupportReport({category:values.get('category'),title:values.get('title'),details:values.get('details'),replyEmail:values.get('replyEmail')||'',website:values.get('website')||''});
      form.reset();if(status)status.textContent='Your report was sent privately to site support.';
    }catch(err){if(status)status.textContent=err.message}
    finally{if(button)button.disabled=false}
  });
})();