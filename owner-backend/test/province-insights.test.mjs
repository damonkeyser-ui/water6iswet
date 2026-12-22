import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeProvince,provinceSnapshot,PROVINCES} from '../province-insights.mjs';
test('province choices are optional and validated',()=>{
  assert.equal(normalizeProvince('Gauteng'),'Gauteng');
  assert.equal(normalizeProvince(''),null);
  assert.equal(normalizeProvince('not a province'),undefined);
  assert.equal(normalizeProvince({}),undefined);
  assert.equal(PROVINCES.length,10);
});
test('counts distinct active members and signups without exposing identities',()=>{
  const users=[{id:'a',role:'user',province:'Gauteng',createdAt:'2026-12-22T12:00:00Z'},
    {id:'b',role:'user',createdAt:'2026-12-20T12:00:00Z'},
    {id:'m',role:'master',province:'Gauteng',createdAt:'2026-12-22T12:00:00Z'}];
  const rows=provinceSnapshot(users,{a:['2026-12-22','2026-12-23'],m:['2026-12-22']},['2026-12-22','2026-12-23']);
  assert.deepEqual(rows.find(r=>r.name==='Gauteng'),{name:'Gauteng',accounts:1,signups:1,active:1});
  assert.deepEqual(rows.find(r=>r.name==='Not specified'),{name:'Not specified',accounts:1,signups:0,active:0});
});
