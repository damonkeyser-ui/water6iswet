(function(){
 let screen;
 function show(message){
   if(!screen){
     screen=document.createElement('section');screen.id='w6-access-screen';
     screen.innerHTML='<div class="access-card"><span class="access-brand">water<span>6</span>iswet</span><div class="access-kicker">MEMBER ACCESS</div><h1>Open the map</h1><p id="access-message" role="status"></p><div class="access-actions"><a class="primary" href="user/plans.html">View membership plans</a><a id="access-login">Sign in</a><a href="user/auth-actions.html?mode=register">Create account</a><button id="access-retry" type="button">Try again</button></div></div>';
     document.body.append(screen);
     const login=screen.querySelector('#access-login');login.href=W6Auth.sitePath('user/index.html')+'?next='+encodeURIComponent(location.pathname+'?w6open=1');
     screen.querySelector('#access-retry').onclick=check;
   }
   screen.querySelector('#access-message').textContent=message;
 }
 function result(allowed,message){
   window.__w6AccessResult={allowed};
   if(allowed){document.documentElement.classList.remove('w6-map-locked');if(screen){screen.remove();screen=null;}}
   else show(message);
   window.dispatchEvent(new Event('w6-access-result'));
 }
 async function check(){
   try{
     const configResponse=await fetch((window.W6_OWNER_API||location.origin)+'/api/billing/config');
     if(!configResponse.ok)throw Error();
     const config=await configResponse.json();
     if(!config.enforced){result(true);return;}
     if(!window.W6Auth||!W6Auth.getToken()){result(false,'Sign in with an active membership to open the map.');return;}
     const a=await W6Auth.request('/api/billing/access');
     if(a.access){result(true);return;}
     result(false,'An active membership is required to open the map.');
   }catch{result(false,'We could not verify map access. Please try again.');}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',check);else check();
})();
