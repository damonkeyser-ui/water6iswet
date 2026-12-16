// Use the API host for static sites and the same origin on Render/local.
var w6IsGithubPages = /\.github\.io$/i.test(location.hostname);
var w6IsStaticHost = w6IsGithubPages || /\.pages\.dev$/i.test(location.hostname);
window.W6_OWNER_API = (window.W6_OWNER_API || (w6IsStaticHost ? 'https://water6-owner.onrender.com' : location.origin)).replace(/\/$/, '');
window.W6_PUBLIC_MAP = 'https://water6iswet.pages.dev/';
var w6Base = '';
if (w6IsGithubPages) {
  var w6Parts = location.pathname.split('/').filter(Boolean);
  if (w6Parts.length) w6Base = '/' + w6Parts[0];
}
window.W6_SITE_BASE = w6Base;
window.W6_OWNER_STUDIO = w6Base + '/owner/';
window.W6_USER_STUDIO = w6Base + '/user/';
