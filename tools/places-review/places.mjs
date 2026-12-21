import { readFile, writeFile, rename } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const mask = 'places.id,places.displayName,places.formattedAddress,places.businessStatus,places.googleMapsUri,nextPageToken';
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const googleHost = host => /(^|\.)(google\.[a-z.]+|googleapis\.com|g\.page|goo\.gl|maps\.app\.goo\.gl)$/i.test(host);

export function validateSource(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !googleHost(url.hostname) && !url.username && !url.password;
  } catch { return false; }
}

export async function searchPlaces(queries, { key, limit = 5, fetcher = fetch, pause = sleep } = {}) {
  if (!key) throw new Error('Set GOOGLE_PLACES_API_KEY in your environment.');
  if (!Array.isArray(queries) || !queries.length || queries.some(q => typeof q !== 'string' || !q.trim()))
    throw new Error('Provide a nonempty array of search queries.');
  if (!Number.isInteger(limit) || limit < 1 || limit > 20) throw new Error('Request limit must be 1–20.');
  const results = [];
  let requests = 0;
  for (const query of queries) {
    if (requests >= limit) break;
    let response;
    for (let attempt = 0; attempt < 3 && requests < limit; attempt++) {
      if (requests) await pause(attempt ? 1000 * 2 ** attempt : 500);
      requests++;
      response = await fetcher('https://places.googleapis.com/v1/places:searchText', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': mask },
        body: JSON.stringify({ textQuery: query.trim(), pageSize: 20 }),
        signal: AbortSignal.timeout(20000)
      });
      if (response.status === 429) throw new Error('Google quota reached. Stop and check your quota before retrying.');
      if (response.status < 500) break;
    }
    if (!response?.ok) throw new Error(`Places request failed (HTTP ${response?.status ?? 'unknown'}). Check API setup and billing.`);
    const data = await response.json();
    results.push({ query, places: (data.places ?? []).map(p => ({
      id: p.id, name: p.displayName?.text, address: p.formattedAddress,
      status: p.businessStatus, mapsUrl: p.googleMapsUri
    })) });
  }
  return { attribution: 'Google Maps', requests, remainingQueries: queries.length - results.length, results };
}

const storePattern = /(<script id="w6-stores" type="application\/json">)([\s\S]*?)(<\/script>)/;
const clean = value => String(value ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const fields = ['name','type','province','city','suburb','address','lat','lng','phone','website','hours','description','tags','country'];

// Records must come from independently obtained, appropriately licensed sources.
export function applyReviewed(html, reviews) {
  const match = html.match(storePattern);
  if (!match) throw new Error('Full map store JSON was not found.');
  const stores = JSON.parse(match[2]);
  if (!Array.isArray(stores) || !stores.length || !Array.isArray(reviews))
    throw new Error('Invalid map or review file.');
  let nextId = Math.max(...stores.map(s => Number(s.id))) + 1;
  const added = [], updated = [];
  for (const review of reviews) {
    if (review.reviewed !== true || review.independentSource !== true || review.status !== 'OPERATIONAL' ||
      !Array.isArray(review.sourceUrls) || !review.sourceUrls.length || !review.sourceUrls.every(validateSource))
      throw new Error('Each entry requires reviewed, independentSource, OPERATIONAL and independent HTTPS sources.');
    const input = review.store;
    if (!input || !input.name || !input.city || !input.address || !input.type ||
      !['South Africa','United Kingdom'].includes(input.country))
      throw new Error('Store requires name, city, address, type and supported country.');
    if (!Number.isFinite(input.lat) || !Number.isFinite(input.lng) ||
      Math.abs(input.lat) > 90 || Math.abs(input.lng) > 180)
      throw new Error('Provide independently sourced valid coordinates.');
    const data = Object.fromEntries(fields.filter(k => Object.hasOwn(input, k)).map(k => [k, input[k]]));
    const byId = review.id === undefined ? undefined : stores.find(s => s.id === review.id);
    if (review.id !== undefined && !byId) throw new Error('Update ID not found.');
    const duplicate = stores.find(s => clean(s.name) === clean(data.name) && clean(s.city) === clean(data.city));
    if (duplicate && duplicate !== byId) throw new Error(`Possible duplicate: ${data.name}`);
    const evidence = { sourceUrls: review.sourceUrls, verificationCheckedAt: new Date().toISOString().slice(0,10), verified: true };
    if (byId) {
      Object.assign(byId, data, evidence);
      updated.push(byId.id);
    } else {
      const slug = clean(data.name).replace(/ /g, '-');
      const id = nextId++;
      stores.push({ ...data, ...evidence, id, slug: stores.some(s => s.slug === slug) ? `${slug}-${id}` : slug,
        category: 'Store', isNew: true, rating: null, reviews: 0, openNow: null });
      added.push(id);
    }
  }
  let output = html.replace(storePattern, (_, start, _json, end) => start + JSON.stringify(stores).replace(/</g, '\\u003c') + end);
  if (added.length) {
    if (!/const NEW_STORE_IDS = \[[^\]]*\]/.test(output)) throw new Error('NEW_STORE_IDS declaration missing.');
    output = output.replace(/const NEW_STORE_IDS = \[[^\]]*\]/, `const NEW_STORE_IDS = ${JSON.stringify(added)}`);
  }
  return { output, added, updated };
}

async function main(args) {
  const [command, file, target, ...flags] = args;
  if (command === 'scan') {
    if (!file || ![target, ...flags].includes('--live'))
      throw new Error('Usage: scan queries.json --live [--limit=N]');
    const options = [target, ...flags].filter(Boolean);
    const limit = Number(options.find(x => x.startsWith('--limit='))?.split('=')[1] ?? 5);
    const queries = JSON.parse(await readFile(file, 'utf8'));
    const result = await searchPlaces(queries, { key: process.env.GOOGLE_PLACES_API_KEY, limit });
    console.log(JSON.stringify(result, null, 2));
  } else if (command === 'apply') {
    if (!file || !target) throw new Error('Usage: apply reviewed.json path/to/index.html [--write]');
    const html = await readFile(target, 'utf8');
    const reviews = JSON.parse(await readFile(file, 'utf8'));
    const result = applyReviewed(html, reviews);
    if (flags.includes('--write')) {
      const backup = target + '.backup-' + Date.now();
      await writeFile(backup, html, { flag: 'wx' });
      const temp = target + '.tmp-' + Date.now();
      await writeFile(temp, result.output, { flag: 'wx' });
      await rename(temp, target);
      console.log('Backup:', backup);
    }
    console.log(JSON.stringify({ written: flags.includes('--write'), added: result.added, updated: result.updated }));
  } else throw new Error('Commands: scan queries.json --live [--limit=N] | apply reviewed.json index.html [--write]');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
}
