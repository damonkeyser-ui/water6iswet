// Per-address safeguards complement the existing IP limits.
// Limits are per process. Use a shared store for multiple API instances.
import { createHash } from 'node:crypto';

export function createWindowLimiter({ maxEntries = 20000, now = Date.now } = {}) {
  const entries = new Map();
  return function consume(key, limit, windowMs) {
    const time = now();
    let entry = entries.get(key);
    if (!entry || entry.until <= time) {
      if (!entry && entries.size >= maxEntries) {
        for (const [id, value] of entries) if (value.until <= time) entries.delete(id);
        if (entries.size >= maxEntries) return { allowed: false, retryAfter: 60 };
      }
      entry = { count: 0, until: time + windowMs };
      entries.set(key, entry);
    }
    if (entry.count >= limit) return { allowed: false, retryAfter: Math.max(1, Math.ceil((entry.until - time) / 1000)) };
    entry.count++;
    return { allowed: true };
  };
}

export function accountAbuseGuard() {
  const consume = createWindowLimiter();
  const mailPaths = new Set(['/api/auth/register', '/api/account/forgot', '/api/account/resend']);
  return (req, res, next) => {
    if (req.method !== 'POST') return next();
    const isMail = mailPaths.has(req.path);
    const isLogin = req.path === '/api/auth/login';
    if (!isMail && !isLogin) return next();
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    // Invalid addresses are handled by the route and the existing IP limit.
    if (!email || email.length > 254) return next();
    const addressId = createHash('sha256').update(email).digest('hex');
    // Share the mail budget across registration, resend and reset requests.
    const result = consume((isMail ? 'mail:' + addressId : 'login:' + req.ip + ':' + addressId), isMail ? 3 : 15, 15 * 60 * 1000);
    if (!result.allowed) {
      res.setHeader('Retry-After', String(result.retryAfter));
      return res.status(429).json({ error: 'Too many requests. Please try again later.' });
    }
    return next();
  };
}
