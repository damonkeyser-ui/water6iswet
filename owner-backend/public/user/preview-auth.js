/* Isolated preview. No account tokens or authenticated APIs are used. */
(function(){
  if(new URLSearchParams(location.search).get('mode')==='guest'){
    const key='w6_guest_profile_v1';
    const read=()=>{try{return {saved:[],visited:[],prefs:{},...JSON.parse(localStorage.getItem(key)||'{}')}}catch{return {saved:[],visited:[],prefs:{}}}};
    window.W6Auth={
      me:async()=>({name:read().prefs?.name||'Guest',email:'On this device',role:'user',plan:'free'}),
      getUserData:async()=>read(),logout:async()=>{},
      request:async(path,options={})=>{
        if(path!=='/api/user/profile')throw Error('Sign in to access this feature.');
        const data=read();data.prefs={...data.prefs,name:options.body.name};localStorage.setItem(key,JSON.stringify(data));
        return {user:{name:options.body.name,email:'On this device',role:'user'}};
      }
    };
    document.addEventListener('DOMContentLoaded',()=>{
      const banner=document.querySelector('.preview-banner');
      if(banner){banner.querySelector('span').textContent='👤 Guest profile · Saved on this device';const a=document.createElement('a');a.href='../index.html?w6open=1';a.textContent='📍 Map';banner.querySelector('div').prepend(a);const master=document.createElement('a');master.href='../master-access.html';master.textContent='👑 Master sign in';banner.querySelector('div').append(master)}
    });
    return;
  }
  const master=new URLSearchParams(location.search).get('mode')==='master';
  const user={name:master?'Master Preview':'Alex Morgan',email:'preview@example.invalid',role:master?'master':'user',plan:'free'};
  const data={visited:[{id:1,name:'Example Green Shop',city:'Cape Town',date:'2026-12-12'},{id:2,name:'Example Grow Shop',city:'Stellenbosch',date:'2026-12-08'}],saved:[{id:3,name:'Example CBD Shop',city:'Johannesburg'}],prefs:{}};
  const listings=[{id:1,name:'Example Green Shop',type:'Dispensary',city:'Cape Town',country:'South Africa',address:'Example Street',lat:-33.92,lng:18.42},{id:2,name:'Example Grow Facility',type:'Grow Facility',city:'Pretoria',country:'South Africa',address:'Example Road',lat:-25.74,lng:28.19},{id:3,name:'Example Testing Lab',type:'Testing Lab',city:'Johannesburg',country:'South Africa',address:'Example Avenue',lat:-26.2,lng:28.04},{id:4,name:'Example Processing Facility',type:'Processing Facility',city:'Durban',country:'South Africa',address:'Example Road',lat:-29.86,lng:31.02},{id:5,name:'Example Farm',type:'Farm',city:'Paarl',country:'South Africa',address:'Example Lane',lat:-33.73,lng:18.96}];
  window.W6Auth={
    me:async()=>({...user}),getUserData:async()=>({...data}),logout:async()=>{},
    request:async(path,options={})=>{
      if(path==='/api/user/profile'){user.name=options.body.name;return {user:{...user}}}
      if(!master)throw Error('Master preview only');
      if(path.startsWith('/api/master/listings?')){
        const q=(new URLSearchParams(path.split('?')[1]).get('q')||'').toLowerCase();
        const rows=listings.filter(x=>[x.id,x.name,x.city,x.type,x.address].join(' ').toLowerCase().includes(q));
        return {listings:rows.map(x=>({...x})),total:rows.length};
      }
      if(path.startsWith('/api/master/listings/')&&options.method==='PUT'){
        const row=listings.find(x=>String(x.id)===path.split('/').pop());if(!row)throw Error('Example listing not found');
        Object.assign(row,options.body);return {listing:{...row}};
      }
      throw Error('Unavailable in preview');
    }
  };
})();