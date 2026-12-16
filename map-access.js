(function(){
 let screen;
 function show(message){
   if(!screen){
     screen=document.createElement('section');screen.id='w6-access-screen';
     screen.innerHTML='<div class="access-card"><span>🌿 WATER6ISWET</span><h1>Map membership</h1><p id="access-message"></p><a class="primary" href="user/plans.html">View plans · from R79/month</a><a id="access-login">Sign in</a><button id="access-retry" type="button">Check access again</button><a href="master-access.html">Master sign in</a></div>';
     document.body.append(screen);
     const login=screen.querySelector('#access-login');login.href=W6Auth.sitePath('user/index.html')+'?next='+encodeURIComponent(location.pathname+location.search);
     screen.querySelector('#access-retry').onclick=check;
   }
   screen.querySelector('#access-message').textContent=message;
 }
 async function check(){
   show('Checking your account…');
   try{
     const configResponse=await fetch((window.W6_OWNER_API||location.origin)+'/api/billing/config');
     if(!configResponse.ok)throw Error();
     const config=await configResponse.json();
     if(!config.enforced){document.documentElement.classList.remove('w6-map-locked');screen.remove();return}
     if(!window.W6Auth||!W6Auth.getToken()){show('Sign in with an active membership to open the map.');return}
     const a=await W6Auth.request('/api/billing/access');
     if(a.access){document.documentElement.classList.remove('w6-map-locked');screen.remove();return}
     show('An active membership is required to open the map.');
   }catch{show('We could not verify your membership. Please try again.')}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',check);else check();
})();