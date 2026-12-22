(function(){
 let screen,checking=false;
 function show(message,signedIn){
   if(screen)screen.remove();
   screen=document.createElement('section');screen.id='w6-access-screen';
   screen.innerHTML='<div class="access-card"><span class="access-brand">water<span>6</span>iswet</span><div class="access-kicker">MEMBER ACCESS</div><h1>'+(signedIn?'Choose your membership':'Sign in to continue')+'</h1><p id="access-message" role="status"></p><div class="access-actions"></div></div>';
   screen.querySelector('#access-message').textContent=message;
   const actions=screen.querySelector('.access-actions'),next=location.pathname+'?w6open=1';
   function link(label,url,primary){const a=document.createElement('a');a.textContent=label;a.href=url;if(primary)a.className='primary';actions.append(a)}
   if(signedIn)link('View membership',W6Auth.sitePath('user/plans.html'),true);
   else {
     link('Sign in',W6Auth.sitePath('user/index.html')+'?next='+encodeURIComponent(next),true);
     link('Create account',W6Auth.sitePath('user/auth-actions.html')+'?mode=register');
   }
   const retry=document.createElement('button');retry.type='button';retry.textContent='Check access again';retry.onclick=check;actions.append(retry);
   const legal=document.createElement('a');legal.href=W6Auth.sitePath('legal.html');legal.textContent='Terms & privacy';actions.append(legal);
   document.body.append(screen);
 }
 function result(allowed,message,signedIn){
   window.__w6AccessResult={allowed};
   if(allowed){document.documentElement.classList.remove('w6-map-locked');if(screen){screen.remove();screen=null;}}
   else show(message,signedIn);
   window.dispatchEvent(new Event('w6-access-result'));
 }
 async function check(){
   if(checking)return;checking=true;
   try{
     if(!window.W6Auth||!W6Auth.getToken()){result(false,'Create an account or sign in. An active monthly membership is required.');return}
     const a=await W6Auth.request('/api/billing/access?source=map');
     if(a.access){result(true);return}
     result(false,'Your account needs an active monthly membership to open the map.',true);
   }catch(e){
     if(e.status===401){W6Auth.setSession(null,null);result(false,'Please sign in to continue.')}
     else result(false,'We could not verify access. Please try again.',!!W6Auth.getToken());
   }finally{checking=false}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',check);else check();
})();
