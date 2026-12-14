// Owner API used by map tracking and owner account pages.
window.W6_OWNER_API = 'https://water6-owner.onrender.com';
window.W6_PUBLIC_MAP = 'https://damonkeyser-ui.github.io/water6iswet/';
var w6Base = '';
if (/\.github\.io$/i.test(location.hostname)) {
  var w6Parts = location.pathname.split('/').filter(Boolean);
  if (w6Parts.length) w6Base = '/' + w6Parts[0];
}
window.W6_SITE_BASE = w6Base;
window.W6_OWNER_STUDIO = w6Base + '/owner/';
window.W6_USER_STUDIO = w6Base + '/user/';

