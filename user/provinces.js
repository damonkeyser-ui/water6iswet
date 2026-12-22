window.W6Provinces=['Eastern Cape','Free State','Gauteng','KwaZulu-Natal','Limpopo','Mpumalanga','Northern Cape','North West','Western Cape','Outside South Africa'];
window.w6ProvinceField=function(select,value){
  select.replaceChildren(new Option('Prefer not to say',''));
  for(const name of window.W6Provinces)select.add(new Option(name,name));
  select.value=window.W6Provinces.includes(value)?value:'';
};
