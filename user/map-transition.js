/* Slide only between the map and account dashboard. */
(function(){
  const key='w6_map_account_slide', path=location.pathname;
  const scriptUrl=document.currentScript?.src;
  const mapPath=new URL('../index.html',scriptUrl||location.href).pathname;
  const rootPath=mapPath.slice(0,-'index.html'.length);
  const accountPath=new URL('dashboard.html',scriptUrl||location.href).pathname;
  const isAccount=p=>p===accountPath;
  const isMap=p=>p===mapPath||p===rootPath;
  function consume(){
    try{
      const marker=JSON.parse(sessionStorage.getItem(key)||'null');sessionStorage.removeItem(key);
      if(!marker||Date.now()-marker.at>10000||marker.path!==location.pathname||!(marker.to==='account'&&isAccount(location.pathname)||marker.to==='map'&&isMap(location.pathname))||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      document.documentElement.classList.add(marker.to==='account'?'w6-slide-account':'w6-slide-map');
      setTimeout(clear,450);
    }catch{}
  }
  function clear(){document.documentElement.classList.remove('w6-slide-account','w6-slide-map')}
  consume();
  const style=document.createElement('style');
  style.textContent=`
    @keyframes w6EnterAccount{from{opacity:.96;transform:translateX(18px)}to{opacity:1;transform:none}}
    @keyframes w6EnterMap{from{opacity:.96;transform:translateX(-18px)}to{opacity:1;transform:none}}
    html.w6-slide-account body{animation:w6EnterAccount 180ms cubic-bezier(.2,.7,.2,1) both}
    html.w6-slide-map body{animation:w6EnterMap 180ms cubic-bezier(.2,.7,.2,1) both}
    @media(prefers-reduced-motion:reduce){html.w6-slide-account body,html.w6-slide-map body{animation:none}}
  `;document.head.append(style);
  document.addEventListener('click',e=>{
    const a=e.target.closest?.('a[href]');if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==='_blank')return;
    const u=new URL(a.href,location.href);if(u.origin!==location.origin)return;
    let to=null;if(isMap(path)&&isAccount(u.pathname))to='account';
    else if(isAccount(path)&&isMap(u.pathname))to='map';
    if(to)try{sessionStorage.setItem(key,JSON.stringify({to,path:u.pathname,at:Date.now()}))}catch{}
  },true);
  window.addEventListener('pageshow',e=>{if(e.persisted){clear();consume()}});
})();