import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import crypto from 'crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 8787;
const ADMIN_KEY = process.env.ADMIN_KEY || '';
const MASTER_EMAILS = (process.env.MASTER_EMAILS || '')
  .split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
if (!MASTER_EMAILS[0] || !process.env.MASTER_PASSWORD) throw new Error('Set MASTER_EMAILS and MASTER_PASSWORD in the Render environment.');
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '256kb' }));
app.use(express.static(path.join(__dirname, 'public')));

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
function monthFromNow() { return new Date(Date.now() + 30 * 864e5).toISOString(); }
function publicUser(u) {
  return {
    id: u.id, email: u.email, name: u.name, role: u.role,
    plan: u.plan || 'free', storeIds: u.storeIds || [],
    subscriptionStatus: u.subscriptionStatus || 'active',
    subscriptionEndsAt: u.subscriptionEndsAt || null,
  };
}
function refreshSubscription(u) {
  if (!u) return u;
  if (u.role === 'master') { u.subscriptionStatus = 'active'; return u; }
  if ((u.plan || 'free') === 'free') { u.subscriptionStatus = 'active'; return u; }
  const ends = u.subscriptionEndsAt ? Date.parse(u.subscriptionEndsAt) : 0;
  if (ends && ends > Date.now()) u.subscriptionStatus = 'active';
  else if (u.subscriptionStatus === 'active' || !u.subscriptionStatus) u.subscriptionStatus = 'past_due';
  else u.subscriptionStatus = 'expired';
  return u;
}
function emptyDb() { return { users: [], sessions: {}, claims: [], stores: {}, analytics: [], userData: {}, storeDeals: {} }; }
function loadDb() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    if (fs.existsSync(DB_FILE)) return { ...emptyDb(), ...JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) };
  } catch (e) { console.error('loadDb', e.message); }
  return emptyDb();
}
function saveDb() {
  try { fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(DB_FILE, JSON.stringify(db)); }
  catch (e) { console.error('saveDb', e.message); }
}
let db = loadDb();
function ensureMasterSeed() {
  const email = MASTER_EMAILS[0]; if (!email) return;
  if (db.users.some((u) => u.email === email)) return;
  const pass = process.env.MASTER_PASSWORD;
  db.users.push({ id: 'master-1', email, name: 'Master', role: 'master', plan: 'pro', passwordHash: hashPassword(pass), storeIds: [], subscriptionStatus: 'active', subscriptionEndsAt: null, createdAt: new Date().toISOString() });
  saveDb();
}
ensureMasterSeed();
function resolveRole(email) {
  return MASTER_EMAILS.includes(String(email || '').toLowerCase()) ? 'master' : 'user';
}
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

app.get('/api/health', (req, res) => res.json({ ok: true, auth: true, users: db.users.length }));

app.post('/api/auth/register', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const name = String(req.body?.name || '').trim() || email.split('@')[0];
  if (!email || !email.includes('@')) return res.status(400).json({ error: 'Valid email required' });
  if (password.length < 6) return res.status(400).json({ error: 'Password min 6 characters' });
  if (db.users.some((u) => u.email === email)) return res.status(400).json({ error: 'Email already registered' });
  const role = resolveRole(email);
  const user = {
    id: crypto.randomBytes(8).toString('hex'), email, name, role,
    plan: role === 'master' ? 'pro' : 'free',
    passwordHash: hashPassword(password), storeIds: [],
    subscriptionStatus: 'active',
    subscriptionEndsAt: role === 'master' ? null : monthFromNow(),
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  const token = newToken();
  db.sessions[token] = { userId: user.id, expiresAt: Date.now() + 30 * 864e5 };
  saveDb();
  res.json({ token, user: publicUser(user) });
});

app.post('/api/auth/register-owner', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const name = String(req.body?.name || '').trim();
  if (!email || !email.includes('@')) return res.status(400).json({ error: 'Valid email required' });
  if (!name) return res.status(400).json({ error: 'Your name is required' });
  if (password.length < 6) return res.status(400).json({ error: 'Password min 6 characters' });
  if (db.users.some((u) => u.email === email)) return res.status(400).json({ error: 'Email already registered' });
  const role = resolveRole(email) === 'master' ? 'master' : 'owner';
  const user = {
    id: crypto.randomBytes(8).toString('hex'), email, name, role,
    plan: role === 'master' ? 'pro' : 'free',
    passwordHash: hashPassword(password), storeIds: [],
    subscriptionStatus: 'active',
    subscriptionEndsAt: role === 'master' ? null : monthFromNow(),
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  const token = newToken();
  db.sessions[token] = { userId: user.id, expiresAt: Date.now() + 30 * 864e5 };
  saveDb();
  res.json({ token, user: publicUser(user) });
});

app.post('/api/auth/login', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const user = db.users.find((u) => u.email === email);
  if (!user || !checkPassword(password, user.passwordHash)) return res.status(401).json({ error: 'Invalid email or password' });
  if (MASTER_EMAILS.includes(email) && user.role !== 'master') user.role = 'master';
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

app.get('/api/auth/me', (req, res) => {
  const u = requireAuth(req, res); if (!u) return;
  refreshSubscription(u); saveDb();
  res.json({ user: publicUser(u) });
});

app.post('/api/billing/renew', (req, res) => {
  const u = requireAuth(req, res); if (!u) return;
  refreshSubscription(u);
  if ((u.plan || 'free') === 'free' || u.role === 'master') {
    u.subscriptionStatus = 'active'; saveDb();
    return res.json({ ok: true, user: publicUser(u), message: 'No payment required' });
  }
  if (req.body?.paid === true) {
    u.subscriptionEndsAt = monthFromNow(); u.subscriptionStatus = 'active'; saveDb();
    return res.json({ ok: true, user: publicUser(u), message: 'Subscription renewed' });
  }
  const gateway = process.env.PAYMENT_GATEWAY_URL || '';
  res.json({ ok: false, status: u.subscriptionStatus, renewUrl: gateway || null, message: gateway ? 'Complete payment to renew' : 'Attach PAYMENT_GATEWAY_URL on Render', user: publicUser(u) });
});

app.get('/api/billing/status', (req, res) => {
  const u = requireAuth(req, res); if (!u) return;
  refreshSubscription(u); saveDb();
  res.json({ user: publicUser(u), gateway: process.env.PAYMENT_GATEWAY_URL || null });
});

app.get('/api/user/data', (req, res) => {
  const u = requireAuth(req, res); if (!u) return;
  res.json(db.userData[u.id] || { visited: [], saved: [], prefs: {} });
});

app.put('/api/user/data', (req, res) => {
  const u = requireAuth(req, res); if (!u) return;
  const body = req.body || {};
  const cur = db.userData[u.id] || { visited: [], saved: [], prefs: {} };
  if (Array.isArray(body.visited)) cur.visited = body.visited.slice(0, 200);
  if (Array.isArray(body.saved)) cur.saved = body.saved.slice(0, 200);
  if (body.prefs && typeof body.prefs === 'object') cur.prefs = { ...cur.prefs, ...body.prefs };
  db.userData[u.id] = cur;
  if (body.prefs?.name) u.name = String(body.prefs.name).slice(0, 80);
  if (body.plan && ['free', 'plus', 'pro'].includes(body.plan) && u.role !== 'master') {
    u.plan = body.plan;
    if (body.plan === 'free') u.subscriptionStatus = 'active';
    else { u.subscriptionEndsAt = monthFromNow(); u.subscriptionStatus = 'active'; }
  }
  saveDb();
  res.json(cur);
});

app.patch('/api/user/profile', (req, res) => {
  const u = requireAuth(req, res); if (!u) return;
  if (req.body?.name) u.name = String(req.body.name).trim().slice(0, 80);
  saveDb();
  res.json({ user: publicUser(u) });
});

app.post('/api/claim', (req, res) => {
  const u = authUser(req);
  const { storeId, name, email, phone } = req.body || {};
  if (!storeId || !name) return res.status(400).json({ error: 'storeId and name required' });
  if (db.claims.find((c) => c.storeId === storeId && c.status !== 'rejected')) return res.status(400).json({ error: 'Already claimed or pending' });
  const claim = { id: Date.now().toString(), storeId: String(storeId), name: String(name), email: String(email || u?.email || '').toLowerCase(), phone: String(phone || ''), userId: u?.id || null, status: 'pending', createdAt: new Date().toISOString() };
  db.claims.push(claim); saveDb();
  res.json({ success: true, claim });
});

app.get('/api/admin/claims', (req, res) => {
  const key = req.headers['x-admin-key'] || req.query.key;
  const u = authUser(req);
  if (key !== ADMIN_KEY && u?.role !== 'master') return res.status(401).json({ error: 'Unauthorized' });
  res.json(db.claims.filter((c) => c.status === 'pending'));
});

app.post('/api/admin/approve', (req, res) => {
  const key = req.headers['x-admin-key'] || req.query.key;
  const u = authUser(req);
  if (key !== ADMIN_KEY && u?.role !== 'master') return res.status(401).json({ error: 'Unauthorized' });
  const claim = db.claims.find((c) => c.id === req.body?.claimId);
  if (!claim) return res.status(404).json({ error: 'Claim not found' });
  claim.status = 'approved'; db.stores[claim.storeId] = claim;
  const promote = (owner) => {
    if (!owner) return;
    if (owner.role === 'user') owner.role = 'owner';
    if (!owner.storeIds) owner.storeIds = [];
    if (!owner.storeIds.includes(claim.storeId)) owner.storeIds.push(claim.storeId);
  };
  if (claim.email) promote(db.users.find((x) => x.email === claim.email));
  if (claim.userId) promote(db.users.find((x) => x.id === claim.userId));
  saveDb();
  res.json({ success: true });
});

app.get('/api/store/:storeId', (req, res) => {
  const store = db.stores[req.params.storeId];
  if (!store) return res.status(404).json({ error: 'Not found' });
  res.json({ ...store, deals: db.storeDeals[String(req.params.storeId)] || [] });
});

app.get('/api/store/:storeId/deals', (req, res) => {
  const id = String(req.params.storeId);
  res.json({ deals: (db.storeDeals[id] || []).filter((deal) => !deal.endsAt || Date.parse(deal.endsAt) > Date.now()) });
});

app.post('/api/stores/:storeId/deals', (req, res) => {
  const owner = requireAuth(req, res); if (!owner) return;
  const storeId = String(req.params.storeId);
  if (owner.role !== 'master' && !(owner.storeIds || []).some((id) => String(id) === storeId)) return res.status(403).json({ error: 'Not your store' });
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
  if (owner.role !== 'master' && !(owner.storeIds || []).some((id) => String(id) === storeId)) return res.status(403).json({ error: 'Not your store' });
  const deals = db.storeDeals[storeId] || [], remaining = deals.filter((deal) => deal.id !== req.params.dealId);
  if (remaining.length === deals.length) return res.status(404).json({ error: 'Deal not found' });
  db.storeDeals[storeId] = remaining; saveDb(); res.json({ ok: true });
});

app.post('/api/analytics/track', (req, res) => {
  const { storeId, event, meta } = req.body || {};
  if (!storeId || !event) return res.status(400).json({ error: 'storeId and event required' });
  db.analytics.push({ storeId: Number(storeId) || storeId, event: String(event), meta: meta || null, at: new Date().toISOString() });
  if (db.analytics.length > 5000) db.analytics = db.analytics.slice(-4000);
  saveDb();
  res.json({ ok: true });
});

app.get('/api/analytics/summary', (req, res) => {
  const u = requireAuth(req, res); if (!u) return;
  let rows = db.analytics;
  if (u.role === 'owner') {
    const ids = (u.storeIds || []).map(String);
    rows = rows.filter((r) => ids.includes(String(r.storeId)));
  } else if (u.role !== 'master') return res.status(403).json({ error: 'Forbidden' });
  if (req.query.storeId) rows = rows.filter((r) => String(r.storeId) === String(req.query.storeId));
  const counts = {};
  for (const r of rows) counts[r.event] = (counts[r.event] || 0) + 1;
  res.json({ counts, total: rows.length, recent: rows.slice(-30).reverse() });
});

app.get('/', (req, res) => res.send('Water6 backend · auth + billing + analytics'));
app.listen(PORT, () => console.log(`Server on ${PORT}`));
