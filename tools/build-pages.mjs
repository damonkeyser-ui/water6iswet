import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Cloudflare receives only browser assets. Backend source, reports and tools stay out.
const rootFiles = [
  '_headers','404.html','index.html','auth-client.js','legal.css','legal.html','legal.js',
  'map-access.js','map-events.js','map-experience.js','master-access.html',
  'owner-config.js','paia.html','profile-sync.js','shop-card-live.js',
  'shop-feature.css','shop-feature.js','shop-preview.html','site-tools.js',
  'site.webmanifest','smooth-map.js','sw.js','stores.json'
];
const publicDirectories = ['user','management','owner','shared'];
const extensions = new Set(['.html','.js','.css','.svg','.png','.jpg','.jpeg','.webp','.ico','.webmanifest','.woff','.woff2']);
const secretPatterns = [
  /\bbk_(?:us1|eu1)_[A-Za-z0-9_-]{20,}/,
  /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})/,
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /postgres(?:ql)?:\/\/[^\s"'<>]+/i
];

export async function buildPages(root) {
  root=path.resolve(root);
  const out=path.join(root,'dist');
  const existing=await fs.lstat(out).catch(e=>{if(e.code==='ENOENT')return null;throw e});
  if(existing?.isSymbolicLink())throw Error('Refusing symlink output directory.');
  if(existing)await fs.rm(out,{recursive:true,force:true});
  await fs.mkdir(out,{recursive:true});
  let count=0;
  async function copy(relative) {
    const source=path.join(root,relative), stat=await fs.lstat(source);
    if(stat.isSymbolicLink())throw Error('Refusing symbolic link in public assets.');
    if(stat.isDirectory()){
      await fs.mkdir(path.join(out,relative),{recursive:true});
      for(const entry of await fs.readdir(source,{withFileTypes:true})){
        if(entry.name.startsWith('.') || /(?:secret|credential|password|private[-_]?key)/i.test(entry.name))continue;
        if(entry.isDirectory() || extensions.has(path.extname(entry.name).toLowerCase()))
          await copy(path.join(relative,entry.name));
      }
      return;
    }
    if(!stat.isFile())throw Error('Unexpected public asset type.');
    if(stat.size<=10_000_000){
      const text=await fs.readFile(source,'utf8');
      if(secretPatterns.some(pattern=>pattern.test(text)))throw Error('Possible credential in public asset: '+relative);
    }
    const dest=path.join(out,relative);
    await fs.mkdir(path.dirname(dest),{recursive:true});
    await fs.copyFile(source,dest);count++;
  }
  for(const f of rootFiles)await copy(f);
  for(const dir of publicDirectories)await copy(dir);
  return count;
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const root=fileURLToPath(new URL('..',import.meta.url));
  console.log('Prepared '+await buildPages(root)+' public files.');
}
