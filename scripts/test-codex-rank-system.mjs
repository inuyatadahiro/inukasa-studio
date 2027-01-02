import assert from 'node:assert/strict';
import {parseRank,rankPresentation} from '../src/data/codex-rank-system.mjs';
import {readFileSync} from 'node:fs';
import {Script,createContext,runInContext} from 'node:vm';
const plain=rankPresentation('A++'),finite=rankPresentation('A++超越！'),infinite=rankPresentation('EX♾️'),over=rankPresentation('EX∞超越！','lightning',{lightning:'<i>fx</i>'});
assert.equal(parseRank('EX 无限').base,'EX∞');
assert.equal(infinite.base,'EX∞');assert.equal(infinite.transcendent,false);
assert.equal(plain.variant,'');assert.equal(finite.base,'A++');assert.equal(finite.variant,'particles');
assert.equal(over.variant,'sweep');assert.equal(over.key,'lightning');
assert.match(over.content,/rank-transcendent-sweep/);assert.match(finite.content,/rank-transcendent-particles/);
for(const base of ['E-','E','D','C-','C','B-','B','A-','A','A+','A++','EX-','EX','EX++','E-EX','EX—未知']){
 assert.equal(rankPresentation(base+'超越!').base,base);assert.equal(rankPresentation(base+'超越！').variant,'particles');assert.equal(rankPresentation(base).variant,'');
}
assert.equal(rankPresentation('EX∞','dark',{dark:'<i>fx</i>'}).key,'dark');
assert.equal(rankPresentation('A++超越！','dark',{dark:'<i>fx</i>'}).key,'');
const raw=readFileSync('dist/codex/entry/s1-akasha-weapon/index.html','utf8');
const scripts=[...raw.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]).filter(s=>s.trim());
for(const s of scripts)new Script(s);
const ctx={window:null,document:{},console};ctx.window=ctx;createContext(ctx);
for(const s of scripts.slice(0,5))runInContext(s,ctx);
for(const effect of ['dark','fire','space','lightning','wind','water','earth','ice','light','psychic','minghui','none']){
 const a=ctx.LORE.rank('EX∞',effect),b=ctx.LORE.rank('EX∞超越！',effect);
 assert.ok(a.includes('data-rank-effect="'+effect+'"'));assert.ok(!a.includes('rank-transcendent-'));
 assert.ok(b.includes('data-rank-effect="'+effect+'"'));assert.ok(b.includes('rank-transcendent-sweep'));
}
const f=ctx.LORE.rank('A++超越！');assert.match(f,/data-rank="A\+\+" data-rank-transcendent="true"/);
assert.match(f,/rank-transcendent-particles/);
assert.doesNotMatch(f,/rank-transcendent-sweep/);
const css=readFileSync('dist/css/codex-ranks.css','utf8');
assert.match(css,/rank-observation-float/);assert.match(css,/rank-observation-sweep/);assert.match(css,/codexPrismGlint/);
for(const grade of ['EX-','EX','EX++','E-EX','EX—未知','EX∞']) assert.ok(css.includes(`#tip[data-rank="${grade}"] .th .rk`),`tooltip header must match actual DOM for ${grade}`);
assert.ok(css.includes('#tip[data-rank="A-"]')&&css.includes('#tip[data-rank="B-"]'));
for(const [grade,color] of Object.entries({'E-':'#62697a','C-':'#226a49','B-':'#24599d','A-':'#65379b'})){
 assert.ok(css.includes('[data-rank="'+grade+'"]{--rank-minus:'+color+'}'));
 const r=rankPresentation(grade);
 assert.equal(r.base,grade);
}
assert.match(css,/border:1px dashed var\(--rank-minus\)/);
assert.match(css,/outline:1px dashed rgba\(255,255,255,\.66\)/);
assert.match(readFileSync('dist/codex/entry/s1-wold/index.html','utf8'),/codex-ranks\.css\?v=13/);

const loreSource=readFileSync('src/data/codex-lore/lore.js','utf8');assert.doesNotMatch(loreSource,/tip\.style\.setProperty\('--c'/);assert.doesNotMatch(loreSource,/r\.base === 'EX' \?/);
const charSource=readFileSync('dist/codex/entry/s1-wuming/index.html','utf8');assert.doesNotMatch(charSource,/tip\.style\.setProperty\("--c"/);
for(const id of ['s1-tadataka','s1-xiaowu','s1-palu','s1-runa','s1-madagou']){
 const page=readFileSync('dist/codex/entry/'+id+'/index.html','utf8');
 const code=[...page.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]).filter(s=>s.trim());
 code.forEach(s=>new Script(s));
 assert.ok(page.includes('const rankFor'));assert.ok(page.includes('const rankPresentation ='));
}
console.log('PASS: independent base tiers, optional explicit attribute and transcend state, finite particles / infinite sweep, shared templates');
