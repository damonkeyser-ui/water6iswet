/* Isolated preview. No account tokens or authenticated APIs are used. */
(function(){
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