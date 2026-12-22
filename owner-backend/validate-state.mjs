import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

export function validateState(state) {
  const object = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  if (!object(state) || !Array.isArray(state.users) || !object(state.sessions) ||
      !Array.isArray(state.claims) || !object(state.userData)) throw Error('Invalid state shape.');
  const ids = new Set(), emails = new Set();
  for (const user of state.users) {
    if (!object(user) || typeof user.id !== 'string' || !user.id ||
        typeof user.email !== 'string' || !user.email || ids.has(user.id) ||
        emails.has(user.email.toLowerCase())) throw Error('Invalid or duplicate account.');
    ids.add(user.id); emails.add(user.email.toLowerCase());
  }
  for (const session of Object.values(state.sessions)) {
    if (!object(session) || !ids.has(session.userId)) throw Error('Invalid session reference.');
  }
  return { users: ids.size, sessions: Object.keys(state.sessions).length,
    claims: state.claims.length, userData: Object.keys(state.userData).length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    if (!process.argv[2]) throw Error('Provide a private snapshot path.');
    const bytes = await readFile(process.argv[2]);
    const counts = validateState(JSON.parse(bytes.toString('utf8')));
    console.log(JSON.stringify({ sha256: createHash('sha256').update(bytes).digest('hex'), counts }));
  } catch {
    console.error('Snapshot could not be validated. Keep the original private backup unchanged.');
    process.exitCode = 1;
  }
}
