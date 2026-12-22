import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import { openStore } from './storage.mjs';
import { createListingCache } from './listings.mjs';
import { registerPromotions } from './promotions.mjs';
import { registerBilling, entitled } from './billing.mjs';
import { registerAccountFlows } from './account-flows.mjs';
import { registerMasterListings } from './master-listings.mjs';
import { installSecurity } from './security.mjs';
import { createServerMonitor } from './server-monitor.mjs';
import { createServiceInsights } from './service-insights.mjs';
import { registerPrivacy } from './privacy.mjs';
import { createAnalyticsInsights } from './analytics-insights.mjs';
import { createExperienceInsights } from './experience-insights.mjs';
import { registerSupportReports } from './support-reports.mjs';
import { createAdvancedInsights, deviceClass, resolveReportRange } from './advanced-insights.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 8787;
const ADMIN_KEY = process.env.ADMIN_KEY || '';
const MASTER_EMAILS = (process.env.MASTER_EMAILS || '')
  .split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
if (!MASTER_EMAILS[0] || !process.env.MASTER_PASSWORD) throw new Error('Set MASTER_EMAILS and MASTER_PASSWORD in the Render environment.');
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');

app.set('trust proxy', 1);
installSecurity(app, cors);
app.use(express.json({ limit: '256kb' }));
app.use(express.static(path.join(__dirname, 'public')));
// Record only aggregate login outcomes; never capture credentials or addresses.
app.use('/api/auth/login',(req,res,next)=>{
  if(req.method==='POST')res.once('finish',()=>{insights.auth(res.statusCode);advanced.auth(res.statusCode)});
  next();
});
const authAttempts = new Map();
app.use(['/api/auth/login', '/api/auth/register', '/api/auth/register-owner'], (req, res, next) => {
  if (req.method !== 'POST') return next();
  const key = req.ip, now = Date.now(), entry = authAttempts.get(key);
  if (!entry || now - entry.since > 600000) authAttempts.set(key, { since: now, count: 1 });
  else if (++entry.count > 30) return res.status(429).json({ error: 'Too many attempts. Please try again later.' });
  next();
});
setInterval(() => {
  const cutoff = Date.now() - 600000;
  for (const [key, entry] of authAttempts) if (entry.since < cutoff) authAttempts.delete(key);
}, 600000).unref();

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 32).toString('hex');
  return `${salt}:${hash}`;
}
function checkPassword(password, stored) {
  const [salt, hash] = String(stored || '').split(':');
  if (!salt || !hash) return false;
  const next = crypto.scryptSync(String(password), salt, 32).toString('hex');
  try { return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(next, 'hex')); }
  catch { return false; }
}
function newToken() { return crypto.randomBytes(24).toString('hex'); }
function monthFromNow() { return new Date(Date.now() + 90 * 864e5).toISOString(); }
function publicUser(u) {
  return {
    id: u.id, email: u.email, name: u.name, role: u.role, emailVerified: !!u.emailVerified || u.role==='master',
    plan: u.plan || 'free', storeIds: u.storeIds || [],
    subscriptionStatus: u.subscriptionStatus || 'active',
    subscriptionEndsAt: u.subscriptionEndsAt || null,
  };
}
function refreshSubscription(u) {
  if(!u)return u;
  if(u.role==='master'){u.subscriptionStatus='active';return u}
  if(u.subscriptionStatus==='active'&&(!u.subscriptionEndsAt||Date.parse(u.subscriptionEndsAt)<=Date.now()))u.subscriptionStatus='expired';
  return u;
}
const storage = await openStore(DATA_DIR);
const db = storage.db;
const saveDb = storage.save;
const insights=createAnalyticsInsights(db,saveDb);
const advanced=createAdvancedInsights(db,saveDb);
const experience=createExperienceInsights(db,saveDb);
const serviceInsights=createServiceInsights();
const serverMonitor = createServerMonitor({ getUserId: req => authUser(req)?.id });
app.use(serverMonitor.middleware);
function checkOperations(){
  try{advanced.sampleBilling();advanced.evaluate(serverMonitor.snapshot(db,storage.kind));}
  catch(error){console.error('Operations check failed:',error.message);}
}
setTimeout(checkOperations,15000).unref();
setInterval(checkOperations,60000).unref();
async function checkProviders(){
  try{advanced.providers(await serviceInsights.health());}
  catch(error){console.error('Provider check failed:',error.message);}
}
setTimeout(checkProviders,30000).unref();
setInterval(checkProviders,600000).unref();
const getListings = createListingCache(__dirname);
const getAllListings = createListingCache(__dirname,true);
registerMasterListings(app, db, saveDb, requireAuth, getAllListings);
if (!db.analyticsCounts) {
  db.analyticsCounts = {};
  for (const row of db.analytics) {
    if (!['pin_open', 'directions', 'website', 'phone'].includes(row.event)) continue;
    const key = String(row.storeId);
    if (!/^[1-9]\d{0,8}$/.test(key)) continue;
    const counts = db.analyticsCounts[key] ||= {};
    counts[row.event] = (counts[row.event] || 0) + 1;
  }
  saveDb();
}
// Wait for queued database writes before acknowledging API responses.
app.use((req, res, next) => {
  const json = res.json.bind(res);
  res.json = body => {
    if (storage.kind === 'file') return json(body);
    storage.flush().then(() => json(body), () => {
      res.status(503);
      json({ error: 'Storage unavailable. Please try again.' });
    });
    return res;
  };
  next();
});
registerSupportReports(app,db,saveDb,requireAuth);
function ensureMasterSeed() {
  const pass = process.env.MASTER_PASSWORD;
  let changed = false;
  for (const email of MASTER_EMAILS) {
    let user = db.users.find(u => u.email === email);
    if (!user) {
      user = { id: crypto.randomUUID(), email, name: 'Master', role: 'master', plan: 'pro', passwordHash: hashPassword(pass), storeIds: [], subscriptionStatus: 'active', subscriptionEndsAt: null, createdAt: new Date().toISOString() };
      db.users.push(user);
      changed = true;
    } else {
      if (user.role !== 'master') { user.role = 'master'; changed = true; }
      if (!checkPassword(pass, user.passwordHash)) {
        user.passwordHash = hashPassword(pass);
        for (const [token, session] of Object.entries(db.sessions)) if (session.userId === user.id) delete db.sessions[token];
        changed = true;
      }
    }
  }
  for (const user of db.users) {
    if (user.role === 'master' && !MASTER_EMAILS.includes(user.email)) {
      user.role = 'user';
      for (const [token, session] of Object.entries(db.sessions)) if (session.userId === user.id) delete db.sessions[token];
      changed = true;
    }
  }
  if (changed) saveDb();
}
ensureMasterSeed();
function resolveRole() { return 'user'; }
function authUser(req) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : req.headers['x-session-token'];
  if (!token) return null;
  const sess = db.sessions[token];
  if (!sess) return null;
  if (sess.expiresAt && Date.now() > sess.expiresAt) { delete db.sessions[token]; return null; }
  return db.users.find((u) => u.id === sess.userId) || null;
}
function requireAuth(req, res) {
  const u = authUser(req);
  if (!u) { res.status(401).json({ error: 'Login required' }); return null; }
  return u;
}

app.get('/api/ops/services', async (req,res,next) => {
  const user=requireAuth(req,res);if(!user)return;
  if(user.role!=='master')return res.status(403).json({error:'Master access required.'});
  try{return res.json(await serviceInsights.snapshot());}catch(error){return next(error);}
});
app.get('/api/ops/insights',async(req,res,next)=>{
  const user=requireAuth(req,res);if(!user)return;
  if(user.role!=='master')return res.status(403).json({error:'Master access required.'});
  let range=null;
  if(req.query.start||req.query.end){try{range=resolveReportRange(req.query.start,req.query.end)}catch(error){return res.status(400).json({error:error.message})}}
  try{const listings=await getListings(),base=insights.snapshot(req.query.days,listings,range);
    return res.json({...base,advanced:advanced.snapshot(base.series.map(d=>d.date),listings),experience:experience.snapshot(base.series.map(d=>d.date),await getAllListings())});
  }catch(error){return next(error);}
});
app.get('/api/ops/overview', (req,res) => {
  const user=requireAuth(req,res); if(!user)return;
  if(user.role!=='master')return res.status(403).json({error:'Master access required.'});
  res.json(serverMonitor.snapshot(db,storage.kind));
});

app.use(['/api/owner'],(req,res,next)=>{
  const u=requireAuth(req,res);if(!u)return;
  if(u.role!=='master')return res.status(403).json({error:'Management access required.'});
  next();
});
// Aggregate management metrics. No member identities are returned.
db.activitySeen ||= {};
app.post('/api/activity/heartbeat',(req,res)=>{
  const u=requireAuth(req,res);if(!u)return;
  const now=Date.now();
  const newDay=u.role!=='master'&&insights.heartbeat(u.id);
  const newDevice=u.role!=='master'&&advanced.device(u.id,deviceClass(req.headers['user-agent']));
  if(now-(db.activitySeen[u.id]||0)>55000||newDay||newDevice){db.activitySeen[u.id]=now;saveDb();}
  res.json({ok:true});
});
app.get('/api/admin/site-analytics',(req,res)=>{
  const u=requireAuth(req,res);if(!u)return;
  if(u.role!=='master')return res.status(403).json({error:'Management access required.'});
  const now=Date.now(),members=db.users.filter(x=>x.role!=='master');
  const counts={};
  for(const values of Object.values(db.analyticsCounts||{}))
    for(const [event,n] of Object.entries(values))counts[event]=(counts[event]||0)+n;
  const active=members.filter(x=>now-(db.activitySeen[x.id]||0)<300000).length;
  const saved=Object.values(db.userData||{}).reduce((n,d)=>n+(Array.isArray(d.saved)?d.saved.length:0),0);
  const visits=Object.values(db.userData||{}).reduce((n,d)=>n+(Array.isArray(d.visited)?d.visited.length:0),0);
  const dayKey=t=>new Date(t+2*3600000).toISOString().slice(0,10);
  const series=Array.from({length:7},(_,i)=>({date:dayKey(now-(6-i)*86400000),actions:0,registrations:0}));
  const buckets=new Map(series.map(x=>[x.date,x]));
  for(const row of db.analytics||[]){
    const time=Date.parse(row.at);if(Number.isFinite(time)){const bucket=buckets.get(dayKey(time));if(bucket)bucket.actions++;}
  }
  for(const member of members){
    const time=Date.parse(member.createdAt);if(Number.isFinite(time)){const bucket=buckets.get(dayKey(time));if(bucket)bucket.registrations++;}
  }
  res.json({updatedAt:new Date(now).toISOString(),members:members.length,verified:members.filter(x=>x.emailVerified).length,
    subscribers:members.filter(x=>entitled(x)).length,active,saved,visits,counts,series,
    new24h:members.filter(x=>Date.parse(x.createdAt)>now-86400000).length});
});
registerBilling(app, db, saveDb, requireAuth, advanced);
app.use('/api/stores', (req,res,next)=>{
  if(!['POST','DELETE'].includes(req.method)||!/^\/[^/]+\/(deals|events|promotions)(\/|$)/.test(req.path))return next();
  const user=requireAuth(req,res);if(!user)return;
  if(!entitled(user,'owner'))return res.status(403).json({error:'An active Owner subscription is required.'});
  next();
});
registerPromotions(app, db, saveDb, requireAuth, canManageStore, getListings);

app.get('/api/health', (req, res) => res.json({ ok: true, auth: true, storage: storage.kind }));

registerAccountFlows(app, db, saveDb, {hashPassword,checkPassword,newToken,publicUser,requireAuth});
registerPrivacy(app, db, saveDb, requireAuth, storage);
app.post('/api/auth/register-owner',(req,res)=>res.status(410).json({error:'Owner registration is closed.'}));
app.post('/api/auth/login', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (email.length > 254 || password.length > 256) return res.status(401).json({error:'Invalid email or password'});
  const user = db.users.find((u) => u.email === email);
  if (!user || !checkPassword(password, user.passwordHash)) return res.status(401).json({ error: 'Invalid email or password' });
  if (user.role!=='master' && !user.emailVerified) return res.status(403).json({error:'Confirm your email before signing in.',code:'EMAIL_UNVERIFIED'});
  refreshSubscription(user);
  const token = newToken();
  db.sessions[token] = { userId: user.id, expiresAt: Date.now() + 30 * 864e5 };
  saveDb();
  res.json({ token, user: publicUser(user) });
});

app.post('/api/auth/logout', (req, res) => {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : req.headers['x-session-token'];
  if (token) delete db.sessions[token];
  saveDb();
  res.json({ ok: true });
});

app.post('/api/auth/owner-access', (req, res) => {
  const user = requireAuth(req, res); if (!user) return;
  if (user.role !== 'master') return res.status(410).json({error:'Owner studio is closed.'});
  res.json({ user: publicUser(user) });
});

app.get('/api/auth/me', (req, res) => {
  const u = requireAuth(req, res); if (!u) return;
  refreshSubscription(u); saveDb();
  res.json({ user: publicUser(u) });
});

app.post('/api/billing/renew',(req,res)=>{
  const u=requireAuth(req,res);if(!u)return;
  if(u.role==='master')return res.json({ok:true,user:publicUser(u),message:'Master access is included.'});
  res.status(503).json({error:'Stitch billing is on hold.'});
});
app.get('/api/billing/status',(req,res)=>{
  const u=requireAuth(req,res);if(!u)return;
  refreshSubscription(u);saveDb();res.json({user:publicUser(u),gateway:null});
});

app.get('/api/user/data', (req, res) => {
  const u = requireAuth(req, res); if (!u) return;
  res.json(db.userData[u.id] || { visited: [], saved: [], prefs: {} });
});

const searchLimits=new Map();
app.post('/api/analytics/search',(req,res)=>{
  const u=requireAuth(req,res);if(!u)return;
  if(u.role==='master')return res.json({ok:true});
  const now=Date.now(),l=searchLimits.get(u.id);
  if(l&&now-l.start<60000&&l.count>=60)return res.status(429).json({error:'Too many requests.'});
  if(!l||now-l.start>=60000){if(searchLimits.size>10000)searchLimits.clear();searchLimits.set(u.id,{start:now,count:1})}else l.count++;
  if(!experience.search(req.body?.category,req.body?.bucket))return res.status(400).json({error:'Invalid search summary.'});
  res.json({ok:true});
});
app.put('/api/user/data', (req, res) => {
  const u = requireAuth(req, res); if (!u) return;
  const body = req.body || {};
  const cur = db.userData[u.id] || { visited: [], saved: [], prefs: {} };
  const previous={visited:cur.visited,saved:cur.saved};
  if (Array.isArray(body.visited)) cur.visited = body.visited.slice(0, 200);
  if (Array.isArray(body.saved)) cur.saved = body.saved.slice(0, 200);
  if (body.prefs && typeof body.prefs === 'object') cur.prefs = { ...cur.prefs, ...body.prefs };
  if(u.role!=='master')experience.collection(previous,cur);
  db.userData[u.id] = cur;
  if (body.prefs?.name) u.name = String(body.prefs.name).slice(0, 80);
  saveDb();
  res.json(cur);
});

app.patch('/api/user/places/:kind/:id/note',async(req,res)=>{
  const u=requireAuth(req,res);if(!u)return;
  const {kind,id}=req.params;
  if(!['saved','visited'].includes(kind)||!/^[1-9]\d{0,8}$/.test(id)||typeof req.body?.note!=='string'||req.body.note.length>500)
    return res.status(400).json({error:'Enter a note of up to 500 characters.'});
  const items=db.userData[u.id]?.[kind];
  const item=Array.isArray(items)&&items.find(x=>String(x?.storeId||x?.id)===id);
  if(!item)return res.status(404).json({error:'Place not found in your profile.'});
  const previous=item.note;
  try{
    item.note=req.body.note.trim();saveDb();await storage.flush();
    res.json({item});
  }catch{
    if(previous===undefined)delete item.note;else item.note=previous;
    try{saveDb();await storage.flush()}catch{}
    res.status(503).json({error:'Could not save your note. Please try again.'});
  }
});

app.patch('/api/user/profile', (req, res) => {
  const u = requireAuth(req, res); if (!u) return;
  if (req.body?.name) u.name = String(req.body.name).trim().slice(0, 80);
  saveDb();
  res.json({ user: publicUser(u) });
});

app.use(['/api/claim','/api/auth/owner-access'], (req,res,next)=>{
  if(req.method==='POST')return res.status(410).json({error:'Owner registration is closed.'});
  next();
});
app.post('/api/claim', async (req, res) => {
  const u = requireAuth(req, res); if (!u) return;
  const storeId = String(req.body?.storeId || '').trim();
  if (!/^[1-9]\d{0,8}$/.test(storeId)) return res.status(400).json({ error: 'Enter a valid listing ID' });
  const listing = (await getListings()).get(storeId);
  if (!listing) return res.status(404).json({ error: 'Shop listing not found' });
  if (db.stores[storeId]) return res.status(409).json({ error: 'Listing already claimed' });
  if (db.claims.some(c => c.storeId === storeId && c.userId === u.id && c.status === 'pending')) return res.status(409).json({ error: 'Your claim is already pending' });
  const claim = { id: crypto.randomUUID(), storeId, listingName: listing.name, listingAddress: listing.address, name: u.name, email: u.email, phone: String(req.body?.phone || '').slice(0, 40), userId: u.id, status: 'pending', createdAt: new Date().toISOString() };
  db.claims.push(claim); saveDb();
  res.status(201).json({ success: true, claim });
});

app.get('/api/owner/claims', (req, res) => {
  const u = requireAuth(req, res); if (!u) return;
  res.json({ claims: db.claims.filter(c => c.userId === u.id) });
});

app.get('/api/owner/listings', async (req, res) => {
  const user = requireAuth(req, res); if (!user) return;
  if (!['owner', 'master'].includes(user.role)) return res.status(403).json({ error: 'Owner access required' });
  const listings = await getListings();
  res.json({ listings: user.role === 'master' ? [...listings.values()] : (user.storeIds || []).map(id => listings.get(String(id))).filter(Boolean) });
});

function isAdmin(req) {
  const user = authUser(req);
  if (user?.role === 'master') return true;
  const key = req.headers['x-admin-key'];
  if (!ADMIN_KEY || typeof key !== 'string') return false;
  const supplied = Buffer.from(key), expected = Buffer.from(ADMIN_KEY);
  return supplied.length === expected.length && crypto.timingSafeEqual(supplied, expected);
}
app.get('/api/admin/claims', (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: 'Unauthorized' });
  res.json(db.claims.filter((c) => c.status === 'pending'));
});

app.post('/api/admin/approve', (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: 'Unauthorized' });
  const claim = db.claims.find((c) => c.id === req.body?.claimId);
  if (!claim || claim.status !== 'pending') return res.status(404).json({ error: 'Pending claim not found' });
  if (db.stores[claim.storeId]) return res.status(409).json({ error: 'Listing already claimed' });
  const owner = db.users.find(x => x.id === claim.userId);
  if (!owner) return res.status(400).json({ error: 'Claim has no authenticated account. Ask the owner to resubmit.' });
  claim.status = 'approved'; db.stores[claim.storeId] = claim;
  if (owner.role === 'user') owner.role = 'owner';
  owner.storeIds ||= [];
  if (!owner.storeIds.map(String).includes(claim.storeId)) owner.storeIds.push(claim.storeId);
  saveDb();
  res.json({ success: true });
});

app.post('/api/admin/reject', (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: 'Unauthorized' });
  const claim = db.claims.find(c => c.id === req.body?.claimId && c.status === 'pending');
  if (!claim) return res.status(404).json({ error: 'Pending claim not found' });
  claim.status = 'rejected'; saveDb(); res.json({ success: true });
});

app.get('/api/store/:storeId', (req, res) => {
  const storeId = String(req.params.storeId);
  res.json({ storeId, deals: db.storeDeals[storeId] || [] });
});

app.get('/api/store/:storeId/deals', (req, res) => {
  const id = String(req.params.storeId);
  res.json({ deals: (db.storeDeals[id] || []).filter((deal) => !deal.endsAt || Date.parse(deal.endsAt) > Date.now()) });
});

app.post('/api/stores/:storeId/deals', (req, res) => {
  const owner = requireAuth(req, res); if (!owner) return;
  const storeId = String(req.params.storeId);
  if (!canManageStore(owner, storeId)) return res.status(403).json({ error: 'Not your store' });
  const title = String(req.body?.title || '').trim().slice(0, 100);
  const detail = String(req.body?.detail || '').trim().slice(0, 500);
  if (!title) return res.status(400).json({ error: 'Deal title required' });
  const deals = db.storeDeals[storeId] || [];
  const deal = { id: crypto.randomUUID(), storeId, title, detail, createdAt: new Date().toISOString() };
  deals.unshift(deal); db.storeDeals[storeId] = deals.slice(0, 50); saveDb();
  res.status(201).json({ deal });
});

app.delete('/api/stores/:storeId/deals/:dealId', (req, res) => {
  const owner = requireAuth(req, res); if (!owner) return;
  const storeId = String(req.params.storeId);
  if (!canManageStore(owner, storeId)) return res.status(403).json({ error: 'Not your store' });
  const deals = db.storeDeals[storeId] || [], remaining = deals.filter((deal) => deal.id !== req.params.dealId);
  if (remaining.length === deals.length) return res.status(404).json({ error: 'Deal not found' });
  db.storeDeals[storeId] = remaining; saveDb(); res.json({ ok: true });
});

function canManageStore(user, storeId) {
  return user.role === 'master';
}
function todayInSouthAfrica() {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Johannesburg', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const part = type => parts.find(p => p.type === type).value;
  return part('year') + '-' + part('month') + '-' + part('day');
}
function allEvents() { return Object.values(db.storeEvents).flat(); }
function validWebUrl(value) {
  if (!value) return '';
  try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url.href.slice(0, 500) : null; }
  catch { return null; }
}
app.get('/api/events', (req, res) => {
  res.json({ events: allEvents().filter(e => e.date >= todayInSouthAfrica()) });
});
app.get('/api/owner/events', (req, res) => {
  const user = requireAuth(req, res); if (!user) return;
  if (!['owner', 'master'].includes(user.role)) return res.status(403).json({ error: 'Owner access required' });
  res.json({ events: allEvents().filter(e => e.date >= todayInSouthAfrica() && canManageStore(user, String(e.storeId))) });
});
app.post('/api/stores/:storeId/events', (req, res) => {
  const user = requireAuth(req, res); if (!user) return;
  const storeId = String(req.params.storeId);
  if (!/^[1-9]\d{0,8}$/.test(storeId) || !canManageStore(user, storeId)) return res.status(403).json({ error: 'Not your store' });
  const title = String(req.body?.title || '').trim().slice(0, 100);
  const date = String(req.body?.date || '');
  const parsed = new Date(date + 'T00:00:00Z');
  if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(parsed.getTime()) ||
      parsed.toISOString().slice(0, 10) !== date || date < todayInSouthAfrica()) {
    return res.status(400).json({ error: 'Enter a title and a valid date today or later' });
  }
  const website = validWebUrl(String(req.body?.website || '').trim());
  if (website === null) return res.status(400).json({ error: 'Enter a valid website URL' });
  const events = db.storeEvents[storeId] || [];
  if (events.length >= 100) return res.status(409).json({ error: 'Event limit reached' });
  let id;
  do { id = crypto.randomInt(1000000000, 2000000000); } while (allEvents().some(e => e.id === id));
  const event = { id, storeId, title, date, details: String(req.body?.details || '').trim().slice(0, 500), time: String(req.body?.time || '').slice(0, 40), website, createdAt: new Date().toISOString() };
  db.storeEvents[storeId] = [...events, event]; saveDb();
  res.status(201).json({ event });
});
app.delete('/api/stores/:storeId/events/:eventId', (req, res) => {
  const user = requireAuth(req, res); if (!user) return;
  const storeId = String(req.params.storeId);
  if (!canManageStore(user, storeId)) return res.status(403).json({ error: 'Not your store' });
  const events = db.storeEvents[storeId] || [];
  const remaining = events.filter(e => String(e.id) !== req.params.eventId);
  if (remaining.length === events.length) return res.status(404).json({ error: 'Event not found' });
  db.storeEvents[storeId] = remaining; saveDb(); res.json({ ok: true });
});

const trackingLimits=new Map();
setInterval(()=>trackingLimits.clear(),60000).unref();
app.post('/api/analytics/track', async (req, res, next) => {
  const key=req.ip, hits=trackingLimits.get(key)||0;
  if(hits>=120||(!trackingLimits.has(key)&&trackingLimits.size>=20000))return res.status(429).json({error:'Too many requests.'});
  trackingLimits.set(key,hits+1);
  const { storeId, event } = req.body || {};
  if (!/^[1-9]\d{0,8}$/.test(String(storeId)) || !['pin_open', 'directions', 'website', 'phone'].includes(event)) {
    return res.status(400).json({ error: 'Valid listing and activity required' });
  }
  try {
    if(String(storeId)!=='999999999'&&!(await getListings()).has(String(storeId)))return res.status(404).json({error:'Listing not found.'});
  } catch(error){return next(error);}
  insights.action(storeId,event);
  if(String(storeId)==='999999999'&&event==='website')advanced.placement(req.body?.placement);
  insights.live(event,storeId);
  const counts = db.analyticsCounts[String(storeId)] ||= {};
  counts[event] = (counts[event] || 0) + 1;
  db.analytics.push({ storeId: Number(storeId), event, at: new Date().toISOString() });
  if (db.analytics.length > 5000) db.analytics = db.analytics.slice(-4000);
  saveDb();
  res.json({ ok: true });
});

app.get('/api/analytics/summary', (req, res) => {
  const u = requireAuth(req, res); if (!u) return;
  let rows = db.analytics;
  let ids = Object.keys(db.analyticsCounts);
  if (u.role === 'owner') {
    ids = (u.storeIds || []).map(String);
    rows = rows.filter((r) => ids.includes(String(r.storeId)));
  } else if (u.role !== 'master') return res.status(403).json({ error: 'Forbidden' });
  if (req.query.storeId) {
    ids = ids.filter(id => id === String(req.query.storeId));
    rows = rows.filter((r) => String(r.storeId) === String(req.query.storeId));
  }
  const counts = {};
  for (const id of ids) for (const [event, count] of Object.entries(db.analyticsCounts[id] || {})) counts[event] = (counts[event] || 0) + count;
  res.json({ counts, total: Object.values(counts).reduce((a, b) => a + b, 0), recent: rows.slice(-30).reverse() });
});

app.get('/', (req, res) => res.send('Water6 backend · auth + billing + analytics'));
app.use((err,req,res,next)=>{
  if(res.headersSent)return next(err);
  const status=err.status===400||err.status===413?err.status:500;
  res.status(status).json({error:status===413?'Request too large.':status===400?'Invalid request.':'Service error. Please try again.'});
});
await storage.flush();
app.listen(PORT, () => console.log(`Server on ${PORT} using ${storage.kind} storage`));

