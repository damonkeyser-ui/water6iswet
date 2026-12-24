/* Shared B-Leaf SA browser link prompt. */
(function(){
  if(window.__w6BleafBrowserReady)return;
  window.__w6BleafBrowserReady=true;
  const url='https://b-leaf.co.za/';
  document.addEventListener('click',event=>{
    const trigger=event.target.closest?.('[data-bleaf-browser]');
    if(!trigger||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    if(document.getElementById('w6-bleaf-dialog'))return;
    const dialog=document.createElement('dialog');
    dialog.id='w6-bleaf-dialog';
    dialog.tabIndex=-1;
    dialog.setAttribute('autofocus','');
    dialog.setAttribute('aria-labelledby','w6-bleaf-title');
    dialog.setAttribute('aria-describedby','w6-bleaf-description');
    dialog.innerHTML='<h2 id="w6-bleaf-title">Open link in your browser</h2>'+
      '<p id="w6-bleaf-description">Open B-Leaf SA in your browser, or copy the link and paste it into Safari or Chrome.</p>'+
      '<div class="w6-bleaf-actions"><a class="w6-bleaf-open" href="'+url+'" target="_blank" rel="external noopener noreferrer">Open B-Leaf SA ↗</a>'+
      '<button type="button" class="w6-bleaf-copy">Copy link</button><button type="button" class="w6-bleaf-close">Cancel</button></div>'+
      '<p class="w6-bleaf-status" role="status" hidden></p><input class="w6-bleaf-url" aria-label="B-Leaf SA link" readonly hidden>';
    if(trigger.matches('.bleaf-cta')){
      const guidance=document.createElement('p');
      guidance.id='w6-bleaf-affiliate-tip';
      guidance.textContent='To apply to be an affiliate, scroll down on the B-Leaf SA website after it opens.';
      dialog.querySelector('.w6-bleaf-actions').before(guidance);
      dialog.setAttribute('aria-describedby','w6-bleaf-description w6-bleaf-affiliate-tip');
    }
    const copy=dialog.querySelector('.w6-bleaf-copy'),status=dialog.querySelector('.w6-bleaf-status'),input=dialog.querySelector('.w6-bleaf-url');
    input.value=url;
    copy.onclick=async()=>{
      try{
        if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');
        await navigator.clipboard.writeText(url);
        input.hidden=true;status.textContent='Link copied. Paste it into your browser.';
      }catch{
        input.hidden=false;input.focus();input.select();
        status.textContent='Select and copy this link into your browser.';
      }
      status.hidden=false;
    };
    dialog.querySelector('.w6-bleaf-close').onclick=()=>dialog.close();
    dialog.querySelector('.w6-bleaf-open').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('close',()=>{
      dialog.remove();
      if(trigger.isConnected)trigger.focus({preventScroll:true});
    },{once:true});
    document.body.append(dialog);
    dialog.showModal();
    dialog.focus({preventScroll:true});
  });
})();
