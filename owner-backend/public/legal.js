(function(){
 const form=document.getElementById('privacy-form');if(!form)return;
 form.addEventListener('submit',async e=>{
   e.preventDefault();const status=document.getElementById('privacy-status'),button=form.querySelector('button');
   button.disabled=true;status.textContent='Submitting…';
   try{
     const body=Object.fromEntries(new FormData(form));
     const response=await fetch((window.W6_OWNER_API||'https://water6-owner.onrender.com')+'/api/privacy/requests',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
     const data=await response.json();
     if(!response.ok)throw Error(data.error||'Request failed.');
     status.textContent='Request received. Reference: '+data.reference;form.reset();
   }catch(err){status.textContent=err.message||'Unable to submit. Please try again later.';}
   finally{button.disabled=false;}
 });
})();