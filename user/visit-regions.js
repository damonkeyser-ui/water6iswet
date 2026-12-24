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
  const idOf=item=>String(item?.storeId||item?.id||'');
  const base=new URL('../',document.currentScript.src);
  let lookup=new Map(),loading=null;
  function resolve(item,source=lookup){
    const shop=source?.get(idOf(item))||{};
    return {...item,city:shop.city||item.city||'',province:province(shop.province)||province(item.province),
      country:country(shop.country||item.country||(province(shop.province)||province(item.province)?'South Africa':''))};
  }
  async function load(){
    if(loading)return loading;
    loading=(async()=>{
      let rows;
      try{
        const r=await fetch(new URL('stores.json',base));if(!r.ok)throw Error('Stores unavailable');
        rows=await r.json();if(!Array.isArray(rows)||!rows.length)throw Error('Invalid stores');
      }catch{
        const r=await fetch(new URL('index.html',base));if(!r.ok)throw Error('Stores unavailable');
        const html=await r.text(),at=html.indexOf('id="w6-stores"'),start=html.indexOf('>',at)+1,end=html.indexOf('</script>',start);
        if(at<0||end<0)throw Error('Stores unavailable');rows=JSON.parse(html.slice(start,end));
      }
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
      if(q&&!key([item.name,item.city,item.province,item.address].join(' ')).includes(q))continue;
      const name=item.province||'Province not recorded';
      if(!item.province)unclassified++;
      if(!groups.has(name))groups.set(name,[]);
      groups.get(name).push(item);total++;
    }
    host.replaceChildren();
    function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n}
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
      for(const item of rows){
        const id=idOf(item),valid=/^\d+$/.test(id),href=valid&&hrefFor?hrefFor(id):null;
        const row=el(href?'a':valid&&onOpen?'button':'article','w6-visit-place');
        if(href)row.href=href;
        else if(valid&&onOpen){row.type='button';row.onclick=()=>onOpen(Number(id))}
        const copy=el('span','w6-visit-place-copy');copy.append(el('strong','',item.name||'Place'));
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