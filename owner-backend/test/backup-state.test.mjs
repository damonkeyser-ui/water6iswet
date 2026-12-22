import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const exec=promisify(execFile);
const tool=fileURLToPath(new URL('../tools/backup-state.mjs',import.meta.url));
test('encrypted snapshots round-trip, reject tampering, and never overwrite',async()=>{
  const dir=await mkdtemp(path.join(tmpdir(),'w6-backup-test-'));
  const env={...process.env,W6_BACKUP_PASSPHRASE:'test-only-long-passphrase'};
  const run=(...args)=>exec(process.execPath,[tool,...args],{env});
  try {
    const source=path.join(dir,'db.json'),archive=path.join(dir,'backup.enc'),restored=path.join(dir,'restored.json');
    const state=JSON.stringify({users:[{id:'test'}],sessions:{}});
    await writeFile(source,state);
    await run('encrypt',source,archive);
    const bytes=await readFile(archive);
    assert.equal(bytes.includes(Buffer.from(state)),false);
    await run('verify',archive);
    await run('decrypt',archive,restored);
    assert.equal(await readFile(restored,'utf8'),state);
    await assert.rejects(run('encrypt',source,archive));
    bytes[bytes.length-1]^=1;
    const damaged=path.join(dir,'damaged.enc');await writeFile(damaged,bytes);
    await assert.rejects(run('verify',damaged));
  } finally { await rm(dir,{recursive:true,force:true}); }
});
