import { readFile, writeFile, rename } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { searchWeb } from './discovery.mjs';

const googleHost = host => /(^|\.)(google\.[a-z.]+|googleapis\.com|g\.page|goo\.gl|maps\.app\.goo\.gl)$/i.test(host);

export function validateSource(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !googleHost(url.hostname) && !url.username && !url.password;
  } catch { return false; }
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

const eventPattern = /const EVENTS = (\[[\s\S]*?\]);/;
const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export function applyEvents(html, reviews, today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Africa/Johannesburg' })) {
  const match = html.match(eventPattern);
  if (!match || !Array.isArray(reviews)) throw new Error('Missing events or invalid review file.');
  const events = JSON.parse(match[1]);
  let nextId = Math.max(0, ...events.map(e => Number(e.id))) + 1;
  const added = [];
  for (const review of reviews) {
    const e = review.event;
    if (review.reviewed !== true || review.status !== 'SCHEDULED' ||
      !Array.isArray(review.sourceUrls) || !review.sourceUrls.length || !review.sourceUrls.every(validateSource))
      throw new Error('Events require scheduled status, review and independent HTTPS sources.');
    if (!e || !e.title || !e.city || !e.loc || !['South Africa','United Kingdom'].includes(e.country) ||
      !Number.isFinite(e.lat) || !Number.isFinite(e.lng) || Math.abs(e.lat) > 90 || Math.abs(e.lng) > 180)
      throw new Error('Event requires title, location, supported country and coordinates.');
    const month = months.indexOf(e.month);
    const day = Number(e.day), year = Number(e.year);
    const date = new Date(Date.UTC(year, month, day));
    if (month < 0 || !Number.isInteger(year) || !Number.isInteger(day) ||
      date.getUTCFullYear() !== year || date.getUTCMonth() !== month || date.getUTCDate() !== day ||
      date.toISOString().slice(0,10) < today) throw new Error('Event date is invalid or in the past.');
    if (events.some(x => clean(x.title) === clean(e.title) && clean(x.city) === clean(e.city) && Number(x.year) === year))
      throw new Error('Possible duplicate event: ' + e.title);
    const keys = ['day','month','year','title','desc','details','loc','city','country','type','time','entry','website','tickets','lat','lng'];
    const data = Object.fromEntries(keys.filter(k => Object.hasOwn(e,k)).map(k => [k,e[k]]));
    const id = nextId++;
    events.push({ ...data, id, sourceUrls: review.sourceUrls, verificationCheckedAt: today });
    added.push(id);
  }
  return { output: html.replace(eventPattern, () => 'const EVENTS = ' + JSON.stringify(events).replace(/</g, '\\u003c') + ';'), added, updated: [] };
}

async function main(args) {
  const [command, file, target, ...flags] = args;
  if (command === 'scan') {
    if (!file || ![target, ...flags].includes('--live'))
      throw new Error('Usage: scan queries.json --live [--limit=N]');
    const options = [target, ...flags].filter(Boolean);
    const limit = Number(options.find(x => x.startsWith('--limit='))?.split('=')[1] ?? 5);
    const year = new Date().toLocaleDateString('sv-SE', { timeZone: 'Africa/Johannesburg' }).slice(0,4);
    const queries = JSON.parse(await readFile(file, 'utf8')).map(q => q.replaceAll('{year}', year));
    const provider = options.find(x => x.startsWith('--provider='))?.split('=')[1] ?? 'tavily';
    const key = { brave: process.env.BRAVE_SEARCH_API_KEY, tavily: process.env.TAVILY_API_KEY, exa: process.env.EXA_API_KEY }[provider];
    const result = await searchWeb(queries, { key, limit, provider });
    console.log(JSON.stringify(result, null, 2));
  } else if (command === 'apply' || command === 'apply-events') {
    if (!file || !target) throw new Error('Usage: apply|apply-events reviewed.json path/to/index.html [--write]');
    const html = await readFile(target, 'utf8');
    const reviews = JSON.parse(await readFile(file, 'utf8'));
    const result = command === 'apply-events' ? applyEvents(html, reviews) : applyReviewed(html, reviews);
    if (flags.includes('--write')) {
      const backup = target + '.backup-' + Date.now();
      await writeFile(backup, html, { flag: 'wx' });
      const temp = target + '.tmp-' + Date.now();
      await writeFile(temp, result.output, { flag: 'wx' });
      await rename(temp, target);
      console.log('Backup:', backup);
    }
    console.log(JSON.stringify({ written: flags.includes('--write'), added: result.added, updated: result.updated }));
  } else throw new Error('Commands: scan queries.json --live [--limit=N] [--provider=tavily|brave|exa] | apply|apply-events reviewed.json index.html [--write]');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
}
