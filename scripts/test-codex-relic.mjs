// Run after npm run build: check the actual artifact route is not the generic placeholder.
import {readFileSync} from 'node:fs';
import {Script, createContext, runInContext} from 'node:vm';
import assert from 'node:assert/strict';
const html=readFileSync('dist/codex/entry/s1-ina-weapon/index.html','utf8');
assert(html.includes('<main id="app"></main>'));
assert(html.includes('/css/codex-ranks.css'));
const scripts=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(x=>x[1]).filter(s=>s.trim());
for(const code of scripts)new Script(code);
const ctx={window:null,document:{},console};ctx.window=ctx;createContext(ctx);
for(const code of scripts.slice(0,5))runInContext(code,ctx);
const {states,terms}=ctx.CODEX_RELIC_DATA;
assert.equal(states.length,2);
assert.deepEqual(Array.from(states,x=>x.name),['伊那真炎','伊那正铭']);
assert.deepEqual(Array.from(states,x=>x.rank),['EX++','A-']);
assert(states[0].epithet.includes('祸斗')&&terms.chenhuo.desc.includes('直至宿主死亡'));
for(const state of states){
 const page=ctx.LORE.pages.artifact.html(state);
 for(const heading of ['形制与异能','铸造与传说','所用素材','相关设定'])assert(page.includes(heading));
 assert(page.includes('href="/codex/entry/s1-tadataka/"'));
 assert(!page.includes('href="#"'));
 assert(page.includes('data-rank="'+state.rank+'"'));
}
console.log('PASS: real relic route, approved source data, EX++/A- switch states, true backlink, all original sections');
