import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { buildPages } from '../../tools/build-pages.mjs';

test('Pages build excludes backend and private files', async () => {
  const root=await fs.mkdtemp(path.join(os.tmpdir(),'w6-pages-test-'));
  try {
    // Supply the public root files used by the build.
    for(const name of ['_headers','404.html','index.html','auth-client.js','legal.css','legal.html','legal.js','map-access.js','map-events.js','map-experience.js','master-access.html','owner-config.js','paia.html','profile-sync.js','shop-card-live.js','shop-feature.css','shop-feature.js','shop-preview.html','site-tools.js','site.webmanifest','smooth-map.js','sw.js','stores.json'])
      await fs.writeFile(path.join(root,name),'public');
    for(const dir of ['user','management','owner','shared','owner-backend','docs']){
      await fs.mkdir(path.join(root,dir));
      await fs.writeFile(path.join(root,dir,'example.js'),'public');
    }
    await fs.writeFile(path.join(root,'user','.env'),'private');
    await fs.writeFile(path.join(root,'user','server.mjs'),'private');
    await buildPages(root);
    await fs.access(path.join(root,'dist','user','example.js'));
    for(const file of ['owner-backend','docs','owner','user/.env','user/server.mjs'])
      await assert.rejects(fs.access(path.join(root,'dist',file)));
  } finally { await fs.rm(root,{recursive:true,force:true}); }
});

test('Pages build rejects recognizable credentials in public assets', async () => {
  const root=await fs.mkdtemp(path.join(os.tmpdir(),'w6-pages-secret-test-'));
  try {
    await fs.writeFile(path.join(root,'_headers'),'-----BEGIN PRIVATE KEY-----');
    await assert.rejects(buildPages(root),/Possible credential/);
  } finally { await fs.rm(root,{recursive:true,force:true}); }
});
