(function(){
  const api = () => (window.W6_OWNER_API || 'https://water6-owner.onrender.com').replace(/\/$/,'');
  async function request(path,body) {
    const token = localStorage.getItem('w6_auth_token') || '';
    const r = await fetch(api()+path,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(body)});
    const j = await r.json(); if (!r.ok) throw Error(j.error || 'Request failed'); return j;
  }
  window.w6IsMasterSearch = function(){try{return JSON.parse(localStorage.getItem('w6_auth_user') || '{}').role === 'master';}catch{return false;}};
  window.w6OpenStoreSearch = function(){
    if (!window.w6IsMasterSearch()) return;
    let d = document.getElementById('w6-store-search');
    if (!d) {
      d = document.createElement('dialog'); d.id='w6-store-search';
      d.style.cssText='background:#101a14;color:#e7f2e9;border:1px solid #34523b;border-radius:16px;width:min(92vw,540px);max-height:85vh;overflow:auto;padding:20px;font:inherit';
      d.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center"><h3>🔎 Find new stores</h3><button type="button" data-close>Close</button></div><p>Search public sources, review the details, then publish a confirmed listing.</p><form data-search><label>Country<select name="country"><option>South Africa</option><option>United Kingdom</option></select></label><label>City<input name="city" required placeholder="e.g. Durban"></label><label>Category<select name="type"><option>Dispensary</option><option>Private Club</option><option>CBD Shop</option><option>Grow Shop</option><option>Headshop</option></select></label><button>Search sources</button></form><p data-status role="status"></p><div data-results></div><form data-publish hidden><h4>Review listing</h4><label>Store name<input name="name" required></label><label>Street address<input name="address" required></label><label>Province / region<input name="province"></label><label>Latitude<input name="lat" type="number" step="any" required></label><label>Longitude<input name="lng" type="number" step="any" required></label><label>Phone<input name="phone"></label><label>Website<input name="website" type="url"></label><label>Hours<input name="hours"></label><label>Evidence URL<input name="sourceUrl" type="url" required></label><label><input name="confirmed" type="checkbox" required> I verified the physical address, coordinates and category.</label><button>Publish to map</button></form>';
      document.body.append(d);
      d.querySelector('[data-close]').onclick=()=>d.close();
      const search=d.querySelector('[data-search]'), publish=d.querySelector('[data-publish]'), status=d.querySelector('[data-status]'), results=d.querySelector('[data-results]');
      function busy(form,on){form.querySelector('button').disabled=on;}
      search.onsubmit=async e=>{e.preventDefault();const params=Object.fromEntries(new FormData(search));busy(search,true);status.textContent='Searching…';results.replaceChildren();publish.hidden=true;
        try{const j=await request('/api/master/store-search',params);status.textContent='Review search results. '+(j.warnings||[]).join(' ');
          for(const x of j.results){const row=document.createElement('p'), link=document.createElement('a'), pick=document.createElement('button');link.href=x.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent=x.title||x.url;link.style.color='#58da85';pick.type='button';pick.textContent='Review';pick.onclick=()=>{publish.hidden=false;publish.elements.name.value=x.title||'';publish.elements.sourceUrl.value=x.url;publish.elements.confirmed.checked=false;publish.scrollIntoView({block:'nearest'});};row.append(link,' ',pick,document.createElement('br'),document.createTextNode(x.snippet||''));results.append(row);}
        }catch(err){status.textContent=err.message;}finally{busy(search,false);}
      };
      publish.onsubmit=async e=>{e.preventDefault();if(!confirm('Publish this reviewed listing to the public map?'))return;const data={...Object.fromEntries(new FormData(search)),...Object.fromEntries(new FormData(publish)),confirmed:publish.elements.confirmed.checked};busy(publish,true);status.textContent='Publishing…';
        try{const j=await request('/api/master/store-search/publish',data);status.textContent=j.message;publish.hidden=true;}catch(err){status.textContent=err.message;}finally{busy(publish,false);}
      };
    }
    d.showModal();
  };
})();