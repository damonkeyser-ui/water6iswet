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
 if(mode==='register'){
   const label=document.createElement('label'),select=document.createElement('select'),hint=document.createElement('small');
   label.textContent='Province (optional)';select.name='province';W6Provinces && w6ProvinceField(select,'');
   hint.textContent='Used for grouped signup and activity analytics. You can change it in your profile.';
   label.append(select,hint);form.append(label);
 }
 if(mode==='register'){
   const label=document.createElement('label'),check=document.createElement('input');label.style.cssText='display:flex;align-items:flex-start;gap:10px;font-size:14px;font-weight:400';check.type='checkbox';check.required=true;check.name='acceptTerms';check.style.cssText='width:20px;height:20px;flex:none';
   const words=document.createElement('span');words.append('I am at least 18 and agree to the ');const terms=document.createElement('a');terms.href='../legal.html#terms';terms.target='_blank';terms.rel='noopener';terms.textContent='terms';words.append(terms,' and acknowledge the ');const privacy=document.createElement('a');privacy.href='../legal.html#privacy';privacy.target='_blank';privacy.rel='noopener';privacy.textContent='privacy notice';words.append(privacy,'.');label.append(check,words);form.append(label);
 }
 const button=document.createElement('button');button.className='btn block';button.type='submit';button.textContent=info[2];form.append(button);
 form.onsubmit=async e=>{e.preventDefault();button.disabled=true;result.textContent='Please wait…';const d=Object.fromEntries(new FormData(form));
 try{
   if(mode==='register'){if(!d.acceptTerms)throw Error('Please confirm the terms.');delete d.acceptTerms;d.termsVersion='2026-12-18-v1';d.ageConfirmed=true;}
   const path=mode==='register'?'/api/auth/register':'/api/account/'+mode;
   if(mode==='verify'||mode==='reset')d.token=hash.get(mode);
   const r=await W6Auth.request(path,{method:'POST',body:d});
   if(mode==='verify'){W6Auth.setSession(r.token,r.user);history.replaceState(null,'',location.pathname);window.W6SoftNav?W6SoftNav.go(new URL('plans.html',location.href).href,{replace:true}):location.replace('plans.html');return}
   if(mode==='reset'){history.replaceState(null,'',location.pathname);result.textContent='Password updated. You can sign in now.'}
   else if(mode==='register')result.textContent='Check your email to confirm your account.';
   else result.textContent='If the account exists, an email has been sent.';
 }catch(err){result.textContent=err.message}finally{button.disabled=false}
 };
})();