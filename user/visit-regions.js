/* Group personal visits using the shop's recorded location. */
(function(){
  const provinces=['Eastern Cape','Free State','Gauteng','KwaZulu-Natal','Limpopo','Mpumalanga','Northern Cape','North West','Western Cape'];
  const key=v=>String(v||'').trim().toLowerCase().replace(/\s+/g,' ');
  const provinceMap=new Map(provinces.map(p=>[key(p),p]));
  const province=v=>provinceMap.get(key(v))||'';
  const country=v=>['south africa','za','rsa','republic of south africa'].includes(key(v))?'South Africa':String(v||'').trim();
  function isSouthAfrica(item){
    const c=country(item?.country);
    return c?c==='South Africa':!!province(item?.province)||key(item?.province)==='south africa';
  }
  // Keep these categories and colours in sync with the map legend.
  function categoryOf(s) {
      const type = String((s && s.type) || '').toLowerCase();
      const tags = ((s && s.tags) || []).map(x => String(x).toLowerCase());
      const name = String((s && s.name) || '').toLowerCase();
      const blob = type + ' ' + tags.join(' ') + ' ' + name;
      if (type === 'farm' || type === 'cannabis farm') return 'farm';
      // Facility subtypes (grow / processing / testing)
      if (type.includes('testing') || tags.includes('testing lab') || blob.includes('testing lab')) return 'testing';
      if (type.includes('processing') || tags.includes('processing facility') || blob.includes('processing facility')) return 'processing';
      if (type.includes('grow facility') || type.includes('facility') || tags.includes('grow facility') || blob.includes('cultivation facility')) return 'facility';


      // Explicit store types take precedence over older imported tags.
      const canonicalTypes = {
        'dispensary': 'dispensary', 'private club': 'club',
        'cbd shop': 'cbd', 'grow shop': 'grow', 'headshop': 'headshop'
      };
      if (Object.prototype.hasOwnProperty.call(canonicalTypes, type)) return canonicalTypes[type];

      // Private Club (blue)
      if (tags.includes('private club') || type === 'private club' ||
          /\bprivate club\b/.test(blob) || /\bmembers club\b/.test(name) ||
          /\bsocial club\b/.test(name) || /\bcannabis club\b/.test(name)) {
        return 'club';
      }
      if (/\bclub\b/.test(name) && !type.includes('night') &&
          (blob.includes('canna') || blob.includes('weed') || blob.includes('dagga') ||
           blob.includes('420') || blob.includes('thc') || blob.includes('herb'))) {
        return 'club';
      }

      // Headshop (red)
      if (blob.includes('head-shop') || blob.includes('headshop') || blob.includes('head shop')) return 'headshop';

      // Grow Facility (fuchsia) — SAHPRA/licensed cannabis cultivation only, not retail
      if (type === 'grow facility' || type === 'grow-facility' ||
          blob.includes('grow facility') || blob.includes('cultivation facility') ||
          tags.includes('grow facility')) {
        return 'facility';
      }
      if (/\bbioscience\b/.test(name) || /\bbiocann\b/.test(name) || /\balphaplant\b/.test(name) ||
          /\bbiotic\s*pharm\b/.test(name) || /\bchroni[-\s]?co\b/.test(name)) {
        return 'facility';
      }

      // Grow Shop (purple)
      if (blob.includes('grow-shop') || blob.includes('grow shop') || type === 'grow-shop' ||
          blob.includes('seedbank') || blob.includes('seed bank') || type === 'nursery' || blob.includes('nursery')) {
        return 'grow';
      }

      // CBD Shop (amber)
      if (type === 'cbd-store' || blob.includes('cbd-store') || blob.includes('cbd shop') ||
          tags.includes('cbd') || tags.includes('cbd-store') || /\bcbd\b/.test(name)) {
        return 'cbd';
      }

      // Dispensary (green)
      return 'dispensary';
    }
  const categories={
    dispensary:['Dispensary','#22c55e'],club:['Private Club','#2563eb'],
    cbd:['CBD Shop','#f59e0b'],grow:['Grow Shop','#9333ea'],headshop:['Headshop','#dc2626'],
    facility:['Grow Facility','#111827'],farm:['Farm','#111827'],
    processing:['Processing Facility','#4b5563'],testing:['Testing Lab','#06b6d4']
  };
  const idOf=item=>String(item?.storeId||item?.id||'');
  const base=new URL('../',document.currentScript.src);
  let lookup=new Map(),loading=null;
  function resolve(item,source=lookup){
    const shop=source?.get(idOf(item))||{};
    return {...item,name:shop.name||item.name||'',type:shop.type||item.type||'',tags:shop.tags||item.tags||[],address:shop.address||item.address||'',city:shop.city||item.city||'',province:province(shop.province)||province(item.province),
      country:country(shop.country||item.country||(province(shop.province)||province(item.province)?'South Africa':''))};
  }
  async function load(){
    if(loading)return loading;
    loading=(async()=>{
      // The map's embedded store data is the current source of truth.
      const r=await fetch(new URL('index.html',base));if(!r.ok)throw Error('Stores unavailable');
      const html=await r.text(),at=html.indexOf('id="w6-stores"'),start=html.indexOf('>',at)+1,end=html.indexOf('</script>',start);
      if(at<0||end<0)throw Error('Stores unavailable');
      const rows=JSON.parse(html.slice(start,end));
      if(!Array.isArray(rows))throw Error('Invalid stores');
      // Apply the same master listing edits that the map displays, when available.
      try{
        const api=(window.W6_OWNER_API||location.origin).replace(/\/$/,'');
        const response=await fetch(api+'/api/map/listing-overrides',{cache:'no-store',signal:AbortSignal.timeout(5000)});
        if(response.ok){
          const {overrides={}}=await response.json();
          for(const shop of rows){const patch=overrides[String(shop.id)];if(patch)Object.assign(shop,patch)}
        }
      }catch{}
      lookup=new Map(rows.map(s=>[String(s.id),s]));return lookup;
    })().catch(err=>{loading=null;throw err});
    return loading;
  }
  function render(host,items,options={}){
    const {source=lookup,query='',hrefFor,onOpen}=options;
    const q=key(query),groups=new Map();let total=0,unclassified=0;
    for(const original of items){
      const item=resolve(original,source);
      if(item.country&&item.country!=='South Africa')continue;
      if(q&&!key([item.name,item.city,item.province,item.address,categories[categoryOf(item)][0]].join(' ')).includes(q))continue;
      const name=item.province||'Province not recorded';
      if(!item.province)unclassified++;
      if(!groups.has(name))groups.set(name,[]);
      groups.get(name).push(item);total++;
    }
    host.replaceChildren();
    function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n}
    function typeBadge(category,count){
      const [label,color]=categories[category];
      const badge=el('span','w6-visit-type');badge.style.setProperty('--w6-type-color',color);
      const dot=el('i','w6-visit-type-dot');dot.setAttribute('aria-hidden','true');
      badge.append(dot,el('span','',label+(count==null?'':' · '+count)));return badge;
    }
    if(!total){host.append(el('p','w6-visits-empty',q?'No visits match your search.':'No visits yet. Mark a shop visited on the map to start your history.'));return}
    const ranked=[...groups].sort((a,b)=>a[0]==='Province not recorded'?1:b[0]==='Province not recorded'?-1:b[1].length-a[1].length||a[0].localeCompare(b[0]));
    const summary=el('div','w6-visits-summary');
    summary.append(el('strong','',total+' '+(total===1?'visit':'visits')),
      el('span','',String(groups.size-(unclassified?1:0))+' provinces explored'));
    host.append(summary);
    for(const [name,rows] of ranked){
      const group=el('details','w6-visit-region');group.open=true;
      const head=el('summary','w6-visit-region-head');
      const line=el('span','w6-visit-region-title');line.append(el('strong','',name),el('small','',rows.length+' '+(rows.length===1?'place':'places')));
      const bar=el('span','w6-visit-region-track');bar.setAttribute('aria-hidden','true');
      const fill=el('i','');fill.style.width=(rows.length/total*100)+'%';bar.append(fill);
      head.append(line,bar);group.append(head);
      const counts=new Map();
      for(const item of rows){const cat=categoryOf(item);counts.set(cat,(counts.get(cat)||0)+1)}
      const types=el('div','w6-visit-type-list');types.setAttribute('aria-label','Shop types in this province');
      for(const [cat,count] of counts)types.append(typeBadge(cat,count));
      group.append(types);
      for(const item of rows){
        const id=idOf(item),valid=/^\d+$/.test(id),href=valid&&hrefFor?hrefFor(id):null;
        const row=el(href?'a':valid&&onOpen?'button':'article','w6-visit-place');
        if(href)row.href=href;
        else if(valid&&onOpen){row.type='button';row.onclick=()=>onOpen(Number(id))}
        const copy=el('span','w6-visit-place-copy');copy.append(el('strong','',item.name||'Place'),typeBadge(categoryOf(item)));
        const date=new Date(item.when||item.date||'');
        const meta=[item.city,Number.isFinite(date.getTime())?date.toLocaleDateString():null].filter(Boolean).join(' · ');
        if(meta)copy.append(el('small','',meta));
        if(item.note)copy.append(el('small','',item.note));
        row.append(copy);if(href||valid&&onOpen)row.append(el('span','w6-visit-open','Map ↗'));
        group.append(row);
      }
      host.append(group);
    }
  }
  window.W6VisitRegions={isSouthAfrica,province,resolve,load,render};
})();