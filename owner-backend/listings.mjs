import fs from 'node:fs';
import path from 'node:path';

function parseMap(html, all = false) {
  const marker = html.indexOf('id="w6-stores"');
  if (marker < 0) throw new Error('Store data missing');
  const start = html.indexOf('>', marker) + 1, end = html.indexOf('</script>', start);
  const rows = JSON.parse(html.slice(start, end));
  if (!Array.isArray(rows) || rows.length < 1000) throw new Error('Incomplete map data');
  return new Map(rows.filter(s => all || /^(dispensary|private club|cbd shop|cbd|grow shop|headshop)$/i.test(s.type || ''))
    .map(s => [String(s.id), all ? { id:s.id, name:s.name, type:s.type, address:s.address, city:s.city, country:s.country, lat:s.lat, lng:s.lng, phone:s.phone, website:s.website, hours:s.hours, description:s.description } : { id: s.id, name: s.name, type:s.type, tags:s.tags||[], address: s.address, city: s.city, country: s.country, lat: s.lat, lng: s.lng }]));
}

export function createListingCache(directory, all = false) {
  let listings = parseMap(fs.readFileSync(path.join(directory, 'public', 'index.html'), 'utf8'), all);
  let checked = 0, pending = null;
  return async function getListings() {
    if (Date.now() - checked < 300000) return listings;
    if (!pending) pending = (async () => {
      try {
        const response = await fetch('https://raw.githubusercontent.com/damonkeyser-ui/water6iswet/main/index.html', { signal: AbortSignal.timeout(5000) });
        if (!response.ok) throw new Error('Map unavailable');
        listings = parseMap(await response.text(), all);
      } catch (error) { console.warn('Using bundled map listings:', error.message); }
      finally { checked = Date.now(); pending = null; }
      return listings;
    })();
    return pending;
  };
}
