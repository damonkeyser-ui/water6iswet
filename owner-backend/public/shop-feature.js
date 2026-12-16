/* Shared public shop offer and sponsored placement presentation. */
(function(){
  function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=String(text);return n}
  function render(host,{deals=[],promotion=null,preview=false}={}){
    host.replaceChildren();host.classList.add('w6-features');
    if(promotion){
      const box=el('article','w6-promotion');
      box.append(el('span','w6-feature-label',preview?'✨ Sponsored preview':'✨ Sponsored'),el('strong','',promotion.title||'Your promotion title'));
      if(promotion.detail)box.append(el('p','',promotion.detail));
      host.append(box);
    }
    if(deals.length){
      const section=el('section','w6-deal-section');section.append(el('h3','','🏷️ Shop deals'));
      for(const deal of deals){const box=el('article','w6-deal-item');box.append(el('strong','',deal.title||'Deal title'));if(deal.detail)box.append(el('p','',deal.detail));section.append(box)}
      host.append(section);
    }
    host.hidden=!host.childElementCount;
  }
  window.W6ShopFeature={render};
})();