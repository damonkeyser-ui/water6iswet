import crypto from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(crypto.scrypt);

// Bound expensive password checks so concurrent requests cannot exhaust the worker pool.
export function createLoginGuard({ maxConcurrent = 4, maxFailures = 8, windowMs = 600000, maxEntries = 10000 } = {}) {
  let active = 0;
  const failures = new Map();
  function prune(now) {
    for (const [key, entry] of failures) if (entry.until <= now) failures.delete(key);
  }
  async function verify({ ip, email, password, stored }) {
    const now = Date.now();
    const key = JSON.stringify([String(ip).slice(0, 128), String(email).slice(0, 254)]);
    const entry = failures.get(key);
    if (entry && entry.until > now && entry.count >= maxFailures)
      return { limited: true, retryAfter: Math.ceil((entry.until - now) / 1000) };
    if (active >= maxConcurrent) return { busy: true };
    if (!entry && failures.size >= maxEntries) {
      prune(now);
      if (failures.size >= maxEntries) return { busy: true };
    }
    active++;
    let valid = false;
    try {
      const parts = String(stored || '').split(':');
      const usable = parts.length === 2 && /^[a-f0-9]{32}$/i.test(parts[0]) && /^[a-f0-9]{64}$/i.test(parts[1]);
      const salt = usable ? parts[0] : '00000000000000000000000000000000';
      const expected = Buffer.from(usable ? parts[1] : '00'.repeat(32), 'hex');
      const actual = await derive(String(password), salt, 32);
      valid = crypto.timingSafeEqual(expected, actual) && usable;
    } finally { active--; }
    if (valid) failures.delete(key);
    else {
      const current = failures.get(key);
      if (!current || current.until <= now) failures.set(key, { count: 1, until: now + windowMs });
      else current.count++;
    }
    return { valid };
  }
  return { verify, prune };
}
