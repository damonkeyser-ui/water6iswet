(function(){
 const q=new URLSearchParams(location.search),hash=new URLSearchParams(location.hash.slice(1));
 const mode=hash.has('verify')?'verify':hash.has('reset')?'reset':q.get('mode')||'register';
 const form=document.getElementById('action-form'),result=document.getElementById('result');
 const modes={register:['Create account','We will email you a confirmation link.','Create account'],forgot:['Reset password','Enter your account email to request a reset link.','Send reset link'],resend:['Confirm your email','Enter your email to request another confirmation link.','Send confirmation'],verify:['Confirm account','Confirm your email to continue to membership.','Confirm email'],reset:['Choose a password','Set a new password for your account.','Save password']};
 const info=modes[mode]||modes.register;document.getElementById('title').textContent=info[0];document.getElementById('intro').textContent=info[1];
 function field(name,label,type,autocomplete,min){const l=document.createElement('label');l.textContent=label;const i=document.createElement('input');i.name=name;i.type=type;i.required=true;i.autocomplete=autocomplete;if(min)i.minLength=min;l.append(i);form.append(l)}
 if(mode==='register')field('name','Display name','text','name');
 if(['register','forgot','resend'].includes(mode))field('email','Email address','email','email');
 if(['register','reset'].includes(mode))field('password','Password','password','new-password',8);
 const button=document.createElement('button');button.className='btn block';button.type='submit';button.textContent=info[2];form.append(button);
 form.onsubmit=async e=>{e.preventDefault();button.disabled=true;result.textContent='Please wait…';const d=Object.fromEntries(new FormData(form));
 try{
   const path=mode==='register'?'/api/auth/register':'/api/account/'+mode;
   if(mode==='verify'||mode==='reset')d.token=hash.get(mode);
   const r=await W6Auth.request(path,{method:'POST',body:d});
   if(mode==='verify'){W6Auth.setSession(r.token,r.user);history.replaceState(null,'',location.pathname);location.replace('plans.html');return}
   if(mode==='reset'){history.replaceState(null,'',location.pathname);result.textContent='Password updated. You can sign in now.'}
   else if(mode==='register')result.textContent='Check your email to confirm your account.';
   else result.textContent='If the account exists, an email has been sent.';
 }catch(err){result.textContent=err.message}finally{button.disabled=false}
 };
})();