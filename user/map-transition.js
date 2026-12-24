/* Transitions between the map and account dashboard only. */
(function(){
  const markerKey='w6_map_account_slide',lastKey='w6_slide_last_page';
  const script=document.currentScript?.src||location.href;
  const canonical=p=>p.replace(/\/index\.html$/i,'/').replace(/\.html$/i,'').replace(/\/+$/,'')||'/';
  const map=canonical(new URL('../index.html',script).pathname);
  const account=canonical(new URL('dashboard.html',script).pathname);
  const here=canonical(location.pathname);
  const direction=(from,to)=>from===map&&to===account?'account':from===account&&to===map?'map':null;
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root=document.documentElement;
  const style=document.createElement('style');
  style.textContent=`
    html.w6-slide-cover-account::after,html.w6-slide-cover-map::after,
    html.w6-slide-reveal-account::after,html.w6-slide-reveal-map::after,
    html.w6-slide-leave-account::after,html.w6-slide-leave-map::after{
      content:"";position:fixed;inset:0;z-index:2147483647;pointer-events:none;
      background:#0b140e;box-shadow:0 0 24px #13271a;
    }
    html.w6-slide-leave-account::after{animation:w6CoverFromRight 180ms cubic-bezier(.22,.7,.2,1) both}
    html.w6-slide-leave-map::after{animation:w6CoverFromLeft 180ms cubic-bezier(.22,.7,.2,1) both}
    html.w6-slide-reveal-account::after{animation:w6RevealToLeft 220ms cubic-bezier(.22,.7,.2,1) both}
    html.w6-slide-reveal-map::after{animation:w6RevealToRight 220ms cubic-bezier(.22,.7,.2,1) both}
    @keyframes w6CoverFromRight{from{transform:translateX(100%)}to{transform:translateX(0)}}
    @keyframes w6CoverFromLeft{from{transform:translateX(-100%)}to{transform:translateX(0)}}
    @keyframes w6RevealToLeft{from{transform:translateX(0)}to{transform:translateX(-100%)}}
    @keyframes w6RevealToRight{from{transform:translateX(0)}to{transform:translateX(100%)}}
    @media(prefers-reduced-motion:reduce){html[class*="w6-slide-"]::after{display:none!important;animation:none!important}}
  `;
  document.head.append(style);
  const classes=['cover-account','cover-map','leave-account','leave-map','reveal-account','reveal-map'].map(x=>'w6-slide-'+x);
  const clear=()=>root.classList.remove(...classes);
  let leaving=false,revealing=false;
  function reveal(to){
    if(reduced()||revealing)return;
    revealing=true;clear();root.classList.add('w6-slide-cover-'+to);
    let started=false;
    function start(){
      if(started)return;started=true;
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        clear();root.classList.add('w6-slide-reveal-'+to);
        setTimeout(()=>{clear();revealing=false},260);
      }));
    }
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
    setTimeout(start,800);
  }
  function consume(backForward){
    let marker=null,last=null;
    try{
      marker=JSON.parse(sessionStorage.getItem(markerKey)||'null');
      sessionStorage.removeItem(markerKey);
      last=sessionStorage.getItem(lastKey);
    }catch{}
    if(marker&&Date.now()-marker.at<10000&&marker.path===here&&
       ((marker.to==='account'&&here===account)||(marker.to==='map'&&here===map))){
      reveal(marker.to);return;
    }
    if(backForward){const to=direction(last,here);if(to)reveal(to)}
  }
  const nav=performance.getEntriesByType?.('navigation')?.[0];
  consume(nav?.type==='back_forward');
  document.addEventListener('click',event=>{
    if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||reduced()||leaving)return;
    const link=event.target.closest?.('a[href]');
    if(!link||link.hasAttribute('download')||(link.target&&link.target!=='_self'))return;
    let url;try{url=new URL(link.href,location.href)}catch{return}
    if(url.origin!==location.origin)return;
    const to=direction(here,canonical(url.pathname));if(!to)return;
    event.preventDefault();leaving=true;clear();root.classList.add('w6-slide-leave-'+to);
    try{sessionStorage.setItem(markerKey,JSON.stringify({to,path:canonical(url.pathname),at:Date.now()}))}catch{}
    setTimeout(()=>location.assign(url.href),190);
    setTimeout(()=>{if(!document.hidden){clear();leaving=false}},2500);
  });
  window.addEventListener('pagehide',()=>{
    try{sessionStorage.setItem(lastKey,here)}catch{}
    clear();leaving=false;revealing=false;
  });
  window.addEventListener('pageshow',event=>{
    if(event.persisted){clear();leaving=false;revealing=false;consume(true)}
  });
})();