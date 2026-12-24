/* Master-only listing editor. All writes go through the authenticated API. */
(function(){
  const node=(tag,text)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;return n};
  const button=(text,fn)=>{const b=node('button',text);b.type='button';b.onclick=fn;return b};
  const types=['Dispensary','Private Club','CBD Shop','Grow Shop','Headshop','Grow Facility','Processing Facility','Testing Lab','Farm'];
  let dialog,previous,body,status;
  function shell(title){
    if(dialog?.open)dialog.close();
    previous=document.activeElement;
    dialog=node('dialog');dialog.className='w6-listing-editor';dialog.setAttribute('aria-label',title);
    const style=node('style');style.textContent=`
      .w6-listing-editor{position:fixed;inset:0;margin:auto;box-sizing:border-box;background:#0d1612;color:#e8f0e9;border:1px solid #30483a;border-radius:16px;width:min(650px,calc(100% - 24px));max-height:calc(100dvh - 24px);padding:18px;font:15px/1.45 system-ui;overflow:auto;overscroll-behavior:contain}
      .w6-listing-editor::backdrop{background:#050a08bb}.w6-listing-editor header,.w6-listing-editor .actions{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
      .w6-listing-editor h2{font-size:21px;margin:0}.w6-listing-editor .editor-body,.w6-listing-editor form,.w6-listing-editor label{display:grid;gap:9px}
      .w6-listing-editor .editor-body{margin-top:14px}.w6-listing-editor label{font-weight:600;gap:4px;min-width:0}
      .w6-listing-editor input,.w6-listing-editor select,.w6-listing-editor textarea{width:100%;min-width:0;background:#101b15;color:#e8f0e9;border:1px solid #30483a;border-radius:8px;padding:10px;font:inherit}
      .w6-listing-editor button,.w6-editor-launch{background:#193324;color:#b6f7c9;border:1px solid #30483a;border-radius:9px;padding:9px 13px;font:600 14px system-ui;cursor:pointer}
      .w6-listing-editor a.google-link{display:inline-flex;align-items:center;gap:6px;color:#b9f9ce;background:#193324;border:1px solid #30483a;border-radius:9px;padding:9px 13px;text-decoration:none;font:600 14px system-ui}.w6-listing-editor button.primary{background:#22c55e;color:#052e16}.w6-listing-editor button.danger{background:#b91c1c;color:#fff;border-color:#ef4444}.w6-listing-editor button.danger:hover{background:#dc2626}.w6-listing-editor .actions{justify-content:flex-start;align-items:stretch;gap:8px}.w6-listing-editor .actions>button,.w6-listing-editor .actions>a{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-height:38px;line-height:1.25;text-align:center;border-radius:9px;padding:9px 13px;font:600 14px/1.25 system-ui}.w6-listing-editor .actions>*{margin:0}
      .w6-listing-editor .entry{display:grid;gap:5px;text-align:left;padding:12px}.w6-listing-editor small{color:#a0b8a7}
      .w6-listing-editor .fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.w6-listing-editor .wide{grid-column:1/-1}
      .w6-listing-editor [role=status]{color:#a9dfb8;overflow-wrap:anywhere}
      @media(max-width:430px){.w6-listing-editor .fields{grid-template-columns:1fr}}
    `;
    const header=node('header'),close=button('Close ✕',()=>dialog.close());
    header.append(node('h2',title),close);body=node('div');body.className='editor-body';status=node('p');status.setAttribute('role','status');
    dialog.append(style,header,body,status);document.body.append(dialog);
    const current=dialog,focus=previous;
    current.addEventListener('close',()=>{current.remove();if(focus?.isConnected)focus.focus({preventScroll:true})},{once:true});
    current.showModal();close.focus({preventScroll:true});
  }
  const request=(path,options)=>W6Auth.request(path,options);
  function search(initial=''){
    shell('Manage listings');
    const input=node('input');input.type='search';input.placeholder='Search name, address, city or ID';input.value=initial;input.setAttribute('aria-label','Search listings');
    const results=node('div');results.className='editor-body';
    let seq=0,timer;
    async function run(){
      const id=++seq;status.textContent='Searching…';
      try{
        const r=await request('/api/master/listings?q='+encodeURIComponent(input.value));
        if(id!==seq||!results.isConnected)return;
        results.replaceChildren();status.textContent=r.total+' matching listings'+(r.total>100?' · Refine your search to see more.':'');
        for(const s of r.listings||[]){
          const b=button('',()=>open(s.id));b.className='entry';
          b.append(node('strong',s.name+(s.removed?' · Removed':'')),node('small',[s.address||'No address',s.city,'ID '+s.id].filter(Boolean).join(' · ')));results.append(b);
        }
      }catch(e){status.textContent=e.message||'Could not load listings.'}
    }
    input.oninput=()=>{clearTimeout(timer);timer=setTimeout(run,250)};
    body.append(input,button('Search',run),results);run();input.focus({preventScroll:true});
  }
  async function open(id){
    shell('Listing details');status.textContent='Loading listing…';
    try{
      const r=await request('/api/master/listings?q='+encodeURIComponent(id));
      const s=r.listings?.[0];if(!s)throw Error('Listing not found.');
      if(!body.isConnected)return;
      edit(s);
    }catch(e){status.textContent=e.message||'Could not load listing.'}
  }
  function edit(s){
    body.replaceChildren();status.textContent='';
    body.append(node('small','Listing ID '+s.id+(s.removed?' · Removed from map':'')));
    const summary=node('section');summary.className='editor-body';
    summary.append(node('strong',s.name),node('span',[s.type,s.address,s.city,s.country].filter(Boolean).join(' · ')),
      node('small','Phone: '+(s.phone||'Missing')+' · Hours: '+(s.hours||'Missing')));
    const links=node('div');links.className='actions';
    const google=node('a','🔎 Google');google.className='google-link';
    google.href='https://www.google.com/search?q='+encodeURIComponent([s.name,s.address||s.city||'',s.country].filter(Boolean).join(' '));
    google.target='_blank';google.rel='noopener noreferrer';
    links.append(google,button('Leave unchanged',()=>dialog.close()));summary.append(links);body.append(summary);
    const form=node('form'),fields=node('div');fields.className='fields';
    const definitions=[['name','Name'],['type','Category'],['address','Street address'],['city','City'],['country','Country'],['phone','Phone'],['website','Website'],['hours','Opening hours'],['lat','Latitude'],['lng','Longitude'],['description','Description']];
    for(const [key,label] of definitions){
      const l=node('label',label);if(['address','website','description','hours'].includes(key))l.className='wide';
      let input;
      if(key==='type'){input=node('select');for(const t of types){const o=node('option',t);o.value=t;input.append(o)}if(s.type&&!types.includes(s.type)){const o=node('option',s.type);o.value=s.type;input.append(o)}}
      else input=node(key==='description'?'textarea':'input');
      input.name=key;input.value=s[key]??'';if(key==='name')input.required=true;
      if(['lat','lng'].includes(key)){input.type='number';input.step='any'}
      l.append(input);fields.append(l);
    }
    const save=node('button','Save changes');save.type='submit';save.className='primary';
    const actions=node('div');actions.className='actions';actions.append(save);
    const remove=button(s.removed?'Restore to map':'Remove from map',async()=>{
      if(!s.removed&&!confirm('Remove this listing from the map? You can restore it later.'))return;
      remove.disabled=true;
      try{await request('/api/master/listings/'+s.id,{method:'PUT',body:{removed:!s.removed}});window.dispatchEvent(new Event('w6-listings-changed'));dialog.close();locationNotification('Listing '+(s.removed?'restored':'removed')+'.')}
      catch(e){status.textContent=e.message;remove.disabled=false}
    });remove.className=s.removed?'primary':'danger';actions.append(remove);
    const review=button(s.reviewed?'Reopen review':'Mark reviewed',async()=>{
      if(!s.reviewed&&!confirm('Mark this listing reviewed? Its current issues will leave the review queue.'))return;
      review.disabled=true;
      try{await request('/api/master/listings/'+s.id,{method:'PUT',body:{reviewed:!s.reviewed}});
        window.dispatchEvent(new Event('w6-listings-changed'));dialog.close();locationNotification('Review status updated.');}
      catch(e){status.textContent=e.message;review.disabled=false}
    });actions.append(review);
    form.append(fields,actions);form.onsubmit=async e=>{
      e.preventDefault();save.disabled=true;status.textContent='Saving…';
      try{
        const data=Object.fromEntries(new FormData(form)),changes={};
        for(const [k,v] of Object.entries(data)){if(String(s[k]??'')===v)continue;if(['lat','lng'].includes(k)){if(v==='')throw Error('Coordinates cannot be cleared.');changes[k]=Number(v)}else changes[k]=v}
        await request('/api/master/listings/'+s.id,{method:'PUT',body:changes});
        window.dispatchEvent(new Event('w6-listings-changed'));dialog.close();locationNotification('Listing saved.');
      }catch(err){status.textContent=err.message||'Save failed.'}finally{save.disabled=false}
    };
    body.append(form,button('Compare possible matches',()=>search(s.name)),button('Search all listings',()=>search()));
  }
  function locationNotification(message){
    let n=document.getElementById('w6-editor-notice');if(!n){n=node('div');n.id='w6-editor-notice';n.setAttribute('role','status');n.style.cssText='position:fixed;bottom:16px;right:16px;background:#173623;color:#d7ffe2;padding:12px 16px;border-radius:10px;z-index:9999';document.body.append(n)}
    n.textContent=message;clearTimeout(n._timer);n._timer=setTimeout(()=>n.remove(),3500);
  }
  window.W6ListingEditor={open,search};
})();