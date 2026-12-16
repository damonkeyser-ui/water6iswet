(async function(){
 const $=id=>document.getElementById(id),message=$('message'),status=$('account-status');
 const user=await W6Auth.me();
 let access=null;if(user){try{access=await W6Auth.request('/api/billing/access')}catch{}}
 status.textContent=user?(user.role==='master'?'👑 Master access included':access?'Current plan · '+access.plan+' · '+access.status:'Billing status unavailable'):'Sign in or create an account to subscribe.';
 if(access?.checkoutAvailable===false)message.textContent='Checkout is being configured. Plans are available to preview.';
 if(access?.plan&&access.plan!=='free'&&user?.role!=='master')$('manage').hidden=false;
 if(new URLSearchParams(location.search).get('checkout')==='success')message.textContent='Payment submitted. Access activates after billing confirmation.';
 document.querySelectorAll('[data-plan]').forEach(b=>b.onclick=async()=>{
   if(!user){location.href=W6Auth.sitePath('user/index.html')+'?next='+encodeURIComponent(W6Auth.sitePath('user/plans.html'));return}
   if(user.role==='master'){message.textContent='Your master account already has access.';return}
   b.disabled=true;message.textContent='Opening checkout…';
   try{
     if(b.dataset.plan==='owner'&&user.role!=='owner')await W6Auth.request('/api/auth/owner-access',{method:'POST'});
     const data=await W6Auth.request('/api/billing/checkout',{method:'POST',body:{plan:b.dataset.plan}});
     location.assign(data.url);
   }catch(e){message.textContent=e.message;b.disabled=false}
 });
 $('manage').onclick=async()=>{try{const d=await W6Auth.request('/api/billing/portal',{method:'POST'});location.assign(d.url)}catch(e){message.textContent=e.message}};
})();