(function(){
 const status=document.getElementById('request-status'),list=document.getElementById('requests-list');
 async function load(){
   list.replaceChildren();status.textContent='Loading requests…';
   if(!W6Auth.getToken()){status.textContent='Sign in with your management account to continue.';const a=document.createElement('a');a.href='../user/index.html?next='+encodeURIComponent(location.pathname);a.textContent=' Sign in';status.append(a);return;}
   try{
     const data=await W6Auth.request('/api/admin/privacy-requests');
     status.textContent=data.requests.length+' request(s)';
     for(const r of data.requests){
       const card=document.createElement('article');card.className='legal-card';
       const title=document.createElement('h2');title.textContent=r.type+' · '+r.status;card.append(title);
       for(const value of [r.email,new Date(r.createdAt).toLocaleString(),r.message,'Reference '+r.id]){const p=document.createElement('p');p.textContent=value;card.append(p);}
       const form=document.createElement('form'),select=document.createElement('select');select.setAttribute('aria-label','Request status');
       for(const s of ['open','in-progress','closed']){const o=document.createElement('option');o.value=s;o.textContent=s;o.selected=r.status===s;select.append(o);}
       const button=document.createElement('button');button.textContent='Update status';form.append(select,button);card.append(form);list.append(card);
       form.onsubmit=async e=>{e.preventDefault();button.disabled=true;try{await W6Auth.request('/api/admin/privacy-requests/'+encodeURIComponent(r.id),{method:'PATCH',body:{status:select.value}});await load();}catch(err){status.textContent=err.message;button.disabled=false;}};
     }
   }catch(err){status.textContent=err.message;}
 }
 load();
})();