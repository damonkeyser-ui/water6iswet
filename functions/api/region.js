const provinces = new Set(['Eastern Cape','Free State','Gauteng','KwaZulu-Natal','Limpopo','Mpumalanga','Northern Cape','North West','Western Cape']);

export function onRequestGet({request}) {
  const country = request.cf?.country;
  const region = request.cf?.region;
  const province = country === 'ZA' && provinces.has(region) ? region : null;
  return Response.json({province}, {headers:{'Cache-Control':'private, no-store'}});
}
