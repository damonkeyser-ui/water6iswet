// Run only in a trusted environment with a private backup and DATABASE_URL.
import fs from 'node:fs';
import {Pool} from 'pg';

const file=process.argv[2];
if(!file||!process.env.DATABASE_URL){
  console.error('Provide a private backup path and DATABASE_URL.');process.exit(1);
}
let pool,client;
try{
  const state=JSON.parse(fs.readFileSync(file,'utf8'));
  if(!state||!Array.isArray(state.users)||!state.sessions||typeof state.sessions!=='object'||Array.isArray(state.sessions)||!Array.isArray(state.claims)||!state.userData||typeof state.userData!=='object')
    throw Error('Invalid backup shape');
  pool=new Pool({connectionString:process.env.DATABASE_URL});
  client=await pool.connect();
  await client.query('BEGIN');
  await client.query('CREATE TABLE IF NOT EXISTS water6_state (id integer PRIMARY KEY, data jsonb NOT NULL)');
  await client.query('LOCK TABLE water6_state IN EXCLUSIVE MODE');
  const existing=await client.query('SELECT id FROM water6_state WHERE id=1');
  if(existing.rows.length)throw Error('Target already contains state');
  const json=JSON.stringify(state);
  await client.query('INSERT INTO water6_state (id,data) VALUES (1,$1::jsonb)',[json]);
  const check=await client.query('SELECT data = $1::jsonb AS same FROM water6_state WHERE id=1',[json]);
  if(!check.rows[0]?.same)throw Error('Verification failed');
  await client.query('COMMIT');
  console.log('Private state imported and verified. Users:',state.users.length);
}catch{
  if(client)try{await client.query('ROLLBACK')}catch{}
  console.error('Import failed or target already contains state. No existing state was overwritten.');
  process.exitCode=1;
}finally{client?.release();if(pool)await pool.end()}
