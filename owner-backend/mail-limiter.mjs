import { createHash } from 'node:crypto';

// Process-local guard for transactional email. Add a shared limiter at the edge
// before running multiple replicas. Never store raw addresses in limiter keys.
export function createMailLimiter({ now = Date.now, maxPerRecipient = 3,
  recipientWindowMs = 15 * 60_000, maxGlobal = 60,
  globalWindowMs = 60 * 60_000, maxRecipients = 10_000 } = {}) {
  const recipients = new Map();
  let globalStart = now(), globalCount = 0, nextCleanup = globalStart;
  return function consume(address) {
    const time = now();
    if (time - globalStart >= globalWindowMs) { globalStart = time; globalCount = 0; }
    if (time >= nextCleanup) {
      for (const [key, entry] of recipients) if (time >= entry.until) recipients.delete(key);
      nextCleanup = time + Math.min(60_000, recipientWindowMs);
    }
    const normalized = String(address || '').trim().toLowerCase();
    if (normalized.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized))
      return { allowed: true }; // Invalid addresses are rejected by the route.
    const key = createHash('sha256').update(normalized).digest('hex');
    let entry = recipients.get(key);
    if (entry && time >= entry.until) { recipients.delete(key); entry = undefined; }
    const retryMs = Math.max(
      entry && entry.count >= maxPerRecipient ? entry.until - time : 0,
      globalCount >= maxGlobal ? globalStart + globalWindowMs - time : 0,
      !entry && recipients.size >= maxRecipients ? recipientWindowMs : 0
    );
    if (retryMs > 0) return { allowed: false, retryAfter: Math.max(1, Math.ceil(retryMs / 1000)) };
    if (entry) entry.count++;
    else recipients.set(key, { count: 1, until: time + recipientWindowMs });
    globalCount++;
    return { allowed: true };
  };
}
