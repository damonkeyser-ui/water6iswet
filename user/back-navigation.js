/* Return to the previous page when available. */
document.addEventListener('click',event=>{
  const link=event.target.closest?.('[data-w6-back]');if(!link||event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  try{const ref=new URL(document.referrer);if(ref.origin===location.origin&&ref.href!==location.href&&history.length>1){event.preventDefault();history.back()}}catch{}
});
