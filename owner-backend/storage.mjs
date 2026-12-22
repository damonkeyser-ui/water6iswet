import fs from 'node:fs';
import path from 'node:path';

function emptyState() {
  return { users: [], sessions: {}, claims: [], stores: {}, analytics: [], analyticsCounts: null, userData: {}, storeDeals: {}, storeEvents: {} };
}

export async function openStore(directory) {
  const file = path.join(directory, 'db.json');
  function readFile() {
    if (!fs.existsSync(file)) return emptyState();
    return { ...emptyState(), ...JSON.parse(fs.readFileSync(file, 'utf8')) };
  }
  let pool = null;
  let db;
  let pending = Promise.resolve();
  if (process.env.DATABASE_URL) {
    const { Pool } = await import('pg');
    pool = new Pool({ connectionString: process.env.DATABASE_URL });
    await pool.query('CREATE TABLE IF NOT EXISTS water6_state (id integer PRIMARY KEY, data jsonb NOT NULL)');
    const result = await pool.query('SELECT data FROM water6_state WHERE id = 1');
    if (result.rows.length) db = { ...emptyState(), ...result.rows[0].data };
    else {
      // Never silently replace existing accounts with an empty database on deploy.
      if (process.env.W6_ALLOW_EMPTY_DATABASE_INIT !== '1')
        throw new Error('PostgreSQL is unseeded. Import the verified private backup before starting.');
      db = emptyState();
      await pool.query('INSERT INTO water6_state (id, data) VALUES (1, $1::jsonb) ON CONFLICT (id) DO NOTHING', [JSON.stringify(db)]);
    }
  } else db = readFile();

  function save() {
    const snapshot = JSON.stringify(db);
    if (pool) {
      pending = pending.catch(() => {}).then(() => pool.query('INSERT INTO water6_state (id, data) VALUES (1, $1::jsonb) ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data', [snapshot]));
      pending.catch(error => console.error('Database save failed:', error.message));
    } else {
      fs.mkdirSync(directory, { recursive: true });
      const temporary = file + '.tmp';
      fs.writeFileSync(temporary, snapshot, { mode: 0o600 });
      fs.renameSync(temporary, file);
    }
  }
  return { db, save, flush: () => pending, kind: pool ? 'postgres' : 'file' };
}
