// Encrypt and verify a privately obtained Water6iswet file-store snapshot.
// Never place plaintext snapshots in the repository or public hosting.
import { readFile, writeFile } from 'node:fs/promises';
import { randomBytes, scryptSync, createCipheriv, createDecipheriv } from 'node:crypto';

const magic=Buffer.from('W6BK1');
function validate(bytes) {
  const data=JSON.parse(bytes.toString('utf8'));
  if(!data || !Array.isArray(data.users) || !data.sessions ||
     typeof data.sessions!=='object' || Array.isArray(data.sessions))
    throw Error('Invalid Water6iswet state');
}
function key(salt) {
  const pass=process.env.W6_BACKUP_PASSPHRASE||'';
  if(pass.length<16)throw Error('A backup passphrase of at least 16 characters is required');
  return scryptSync(pass,salt,32);
}
function decrypt(bytes) {
  if(bytes.length<49 || !bytes.subarray(0,5).equals(magic))throw Error('Invalid backup');
  const salt=bytes.subarray(5,21),iv=bytes.subarray(21,33),tag=bytes.subarray(33,49);
  const cipher=createDecipheriv('aes-256-gcm',key(salt),iv);
  cipher.setAuthTag(tag);
  const plain=Buffer.concat([cipher.update(bytes.subarray(49)),cipher.final()]);
  validate(plain);
  return plain;
}
async function main() {
  const [mode,input,output]=process.argv.slice(2);
  if(!['encrypt','verify','decrypt'].includes(mode)||!input||(mode!=='verify'&&!output))
    throw Error('Usage: encrypt|decrypt input output, or verify input');
  const bytes=await readFile(input);
  if(mode==='encrypt') {
    validate(bytes);
    const salt=randomBytes(16),iv=randomBytes(12);
    const cipher=createCipheriv('aes-256-gcm',key(salt),iv);
    const encrypted=Buffer.concat([cipher.update(bytes),cipher.final()]);
    const archive=Buffer.concat([magic,salt,iv,cipher.getAuthTag(),encrypted]);
    if(!decrypt(archive).equals(bytes))throw Error('Backup verification failed');
    await writeFile(output,archive,{flag:'wx',mode:0o600});
    const saved=await readFile(output);
    if(!decrypt(saved).equals(bytes))throw Error('Saved backup verification failed');
    console.log('Encrypted backup saved and verified.');
  } else {
    const plain=decrypt(bytes);
    if(mode==='decrypt')await writeFile(output,plain,{flag:'wx',mode:0o600});
    console.log(mode==='verify'?'Backup verified.':'Restored to a new private file.');
  }
}
main().catch(()=>{console.error('Backup operation failed. Check inputs, passphrase, and output permissions. Existing files are never overwritten.');process.exitCode=1});
