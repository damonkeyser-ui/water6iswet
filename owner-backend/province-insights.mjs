export const PROVINCES=['Eastern Cape','Free State','Gauteng','KwaZulu-Natal','Limpopo','Mpumalanga','Northern Cape','North West','Western Cape','Outside South Africa'];
export function normalizeProvince(value){
  if(value==null||value==='')return null;
  return typeof value==='string'&&PROVINCES.includes(value)?value:undefined;
}
export function provinceSnapshot(users,memberDays,days){
  const dates=new Set(days);
  const rows=[...PROVINCES,'Not specified'].map(name=>({name,accounts:0,signups:0,active:0}));
  const byName=new Map(rows.map(r=>[r.name,r]));
  for(const user of users){
    if(user.role==='master')continue;
    const row=byName.get(normalizeProvince(user.province)||'Not specified');
    row.accounts++;
    const created=Date.parse(user.createdAt);
    if(Number.isFinite(created)&&dates.has(new Date(created+7200000).toISOString().slice(0,10)))row.signups++;
    if((memberDays[user.id]||[]).some(day=>dates.has(day)))row.active++;
  }
  return rows;
}
