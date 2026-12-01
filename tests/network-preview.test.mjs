import test from 'node:test';
import assert from 'node:assert/strict';
import {access, readFile} from 'node:fs/promises';
import {assignments, geometry, profiles, portraitUrl, legacyProfiles} from '../blue-hour/profiles.js';
import {workspaceDashboard} from '../runtime/workspace-marketing-view.js';
import {emptyState} from '../workspace/domain.mjs';
const base = new URL('../', import.meta.url);

test('Network wall preserves all 31 channel identities and the two approved vacancies', async () => {
 assert.equal(geometry.length,31);
 assert.equal(assignments.length,31);
 assert.deepEqual(assignments.flatMap((id,i)=>id===null?[i+1]:[]),[9,25]);
 assert.equal(profiles.size,29);
 assert.equal(new Set(assignments.filter(Boolean)).size,29);
 for(const id of assignments.filter(Boolean)) {
  const person=profiles.get(id);
  assert.ok(person,id);
  assert.ok(person.name && person.discipline);
  await access(new URL(portraitUrl(person.media)));
 }
 assert.equal(new Set(legacyProfiles.map(p=>p.id)).size,6);
});

test('portrait references resolve only bundled approved assets', () => {
 for(const value of ['../outside','https://example.com/photo.jpg','data:image/svg+xml,x','__proto__','',null])assert.equal(portraitUrl(value),null);
 for(const person of profiles.values())assert.ok(portraitUrl(person.media).startsWith(new URL('blue-hour/assets/',base).href));
});

test('built Network page has no missing local resources or fragment destinations', async () => {
 const html=await readFile(new URL('network.html',base),'utf8');
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);
 assert.ok(html.includes('Preview · Fictional creators'));
 assert.ok(html.includes('Saved in this tab only.'));
 for(const [,ref] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  const target=new URL(ref,base);
  if(target.hash) {
   const page=ref.startsWith('#')?html:await readFile(new URL(target.pathname,target),'utf8');
   assert.ok(page.includes(`id="${target.hash.slice(1)}"`),ref);
  }
  target.hash='';target.search='';
  if(!ref.startsWith('#'))await access(target);
 }
 const css=await readFile(new URL('network-view.css',base),'utf8');
 for(const [,ref] of css.matchAll(/url\(([^)]+)\)/g))await access(new URL(ref,base));
 const landing=await readFile(new URL('index.html',base),'utf8');
 assert.equal([...landing.matchAll(/href="network.html"/g)].length,3);
});

test('workspace Network entry preserves exact draft scope and walkthrough isolation', () => {
 const scope='sample & q="<test>';const state=emptyState();const before=JSON.stringify(state);
 for(const demo of [false,true]) {
  const html=workspaceDashboard(state,scope,'all','',true,demo);
  const href=html.match(/href="(network\.html\?[^"]+)"/)[1].replaceAll('&amp;','&');
  const url=new URL(href,'https://example.com/');
  assert.equal(url.searchParams.get('draft'),scope);
  assert.equal(url.searchParams.get('demo'),demo?'walkthrough':null);
  assert.equal([...url.searchParams].length,demo?2:1);
 }
 assert.equal(JSON.stringify(state),before);
});
