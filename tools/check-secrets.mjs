import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const patterns = [
  /\bbk_(?:us1|eu1)_[A-Za-z0-9_-]{20,}/,
  /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})/,
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----\r?\n[A-Za-z0-9+/=]{20,}/,
  /\b(?:sk_live_|sk_test_)[A-Za-z0-9]{20,}/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /postgres(?:ql)?:\/\/[^\s/:]+:[^\s@]+@/i
];
export function containsCredential(text) { return patterns.some(p=>p.test(text)); }

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const files=execFileSync('git',['ls-files','-z'],{encoding:'utf8',maxBuffer:20_000_000}).split('\0').filter(Boolean);
  const hits=[];
  for(const file of files){
    const stat=await fs.lstat(file).catch(()=>null);
    if(!stat?.isFile() || stat.size>10_000_000)continue;
    const bytes=await fs.readFile(file);
    if(bytes.includes(0))continue;
    if(containsCredential(bytes.toString('utf8')))hits.push(file);
  }
  if(hits.length){
    console.error('Possible credentials in tracked files. Rotate real credentials and review these paths:');
    for(const file of hits)console.error(file);
    process.exitCode=1;
  } else console.log('No recognizable credentials found in tracked text files.');
}
