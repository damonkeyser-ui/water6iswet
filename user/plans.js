(async function(){
 const $=id=>document.getElementById(id),message=$('message'),status=$('account-status');
 const user=await W6Auth.me();let access=null;
 if(user)try{access=await W6Auth.request('/api/billing/access')}catch{}
 status.textContent=user?(user.role==='master'?'Master access included':access?'Current plan · '+access.plan+' · '+access.status:'Billing status unavailable'):'Sign in or create an account to subscribe.';
 if(access?.plan&&access.plan!=='free'&&user?.role!=='master')$('manage').hidden=false;
 if(access?.checkoutAvailable===false)message.textContent='Checkout is awaiting configuration.';
 if(new URLSearchParams(location.search).get('checkout')==='success'){
   message.textContent='Confirming your payment…';
   for(let i=0;i<15;i++){
     try{const a=await W6Auth.request('/api/billing/access');if(a.access){window.W6SoftNav?W6SoftNav.go(W6Auth.mapUrl(),{replace:true}):location.replace(W6Auth.mapUrl());return}}catch{}
     await new Promise(resolve=>setTimeout(resolve,2000));
   }
   message.textContent='Payment is still being confirmed. Check again shortly.';
 }
 document.querySelectorAll('[data-plan]').forEach(b=>b.onclick=async()=>{
   if(!user){(window.W6SoftNav?W6SoftNav.go(new URL('index.html?next='+encodeURIComponent(W6Auth.sitePath('user/plans.html')),location.href).href):location.assign('index.html?next='+encodeURIComponent(W6Auth.sitePath('user/plans.html'))));return}
   if(user.role==='master'){message.textContent='Your master account already has access.';return}
   b.disabled=true;message.textContent='Opening checkout…';
   try{const d=await W6Auth.request('/api/billing/checkout',{method:'POST',body:{plan:'member'}});location.assign(d.url)}catch(e){message.textContent=e.message;b.disabled=false}
 });
 $('manage').onclick=async()=>{try{const d=await W6Auth.request('/api/billing/portal',{method:'POST'});location.assign(d.url)}catch(e){message.textContent=e.message}};
})();