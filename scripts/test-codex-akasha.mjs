import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script,createContext,runInContext} from 'node:vm';
const raw=readFileSync('dist/codex/entry/s1-akasha-weapon/index.html','utf8');
const scripts=[...raw.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(x=>x[1]).filter(s=>s.trim());
for(const s of scripts)new Script(s);
const ctx={window:null,document:{},console};ctx.window=ctx;createContext(ctx);
for(const s of scripts.slice(0,5))runInContext(s,ctx);
const {states,terms}=ctx.CODEX_RELIC_DATA;
assert.equal(states.length,1);const d=states[0],page=ctx.LORE.pages.artifact.html(d);
assert.equal(d.name,'无界·虚空万藏（Ākāśagarbha）');
assert.equal(d.kana,'アーカーシャ・ガルバ');
assert.equal(d.rank,'EX—未知');
assert.equal(d.rankNote,'无法判定的阶级');
assert.equal(d.element,'space');
assert.deepEqual(Array.from(d.timeline, x=>x.name),['见川拓','马基里','小武']);
assert.equal(d.legend.length,0);
assert.equal(d.image,'');
assert(!page.includes('data-state-idx'));
for(const x of ['data-effect="space"','data-effect="dark"','EX∞超越！','EX—未知','无法判定的阶级','画师：暂时没有预约画师','href="/codex/entry/s1-xiaowu/"','铸造与传说暂无资料','永夜之灾兽原核','宝树劫波的树干']) {
 assert(page.includes(x),x);
}
assert(page.includes('东之国（疑似）'));
assert.deepEqual(Array.from(Object.values(terms), x=>x.rank), ['EX++','E-EX','E-']);
ctx.LORE.registerTerms(terms);
assert(ctx.LORE.term('shilun').includes('data-rank="E-EX"'));
assert(ctx.LORE.term('unknownVision').includes('¿¿¿视界???'));
assert(page.includes('¿¿¿未知???'));
const css=readFileSync('dist/css/codex-ranks.css','utf8');
assert(css.includes('--rank-range-spectrum')&&css.includes('rank-dark-vortex')&&css.includes('.codex-rank-fx-source .profile-badge-fx canvas'));
assert(scripts.some(s=>s.includes('root.querySelectorAll(\'.profile-badge-fx\')')&&s.includes('float dFrame = length(rel)')));
assert.equal((page.match(/data-effect="dark"/g)||[]).length,1);
assert.equal(d.materials[0][3],'dark');
assert(page.includes('data-rank="EX∞超越！" data-rank-effect="dark"'));
const effects=['dark','fire','space','lightning','wind','water','earth','ice','light','psychic','minghui','none'];
for (const effect of effects) {
 const rank=ctx.LORE.rank('EX∞超越！',effect);
 assert(rank.includes('data-rank-effect="'+effect+'"') && rank.includes('data-effect="'+effect+'"'));
 assert.equal(rank.includes('codex-rank-dark-source'),effect==='dark');
 ctx.LORE.registerTerms({testInfinity:{name:'测试',rank:'EX∞超越！',rankEffect:effect}});
 assert(ctx.LORE.term('testInfinity').includes('data-effect="'+effect+'"'));
}
for(const effect of [undefined,'unknown','toString']) assert(!ctx.LORE.rank('EX∞超越！',effect).includes('profile-badge-fx'));
assert(!ctx.LORE.rank('EX++','fire').includes('profile-badge-fx'));
console.log('PASS: single artifact form, authored data, real holder link, special ranks, shared dark FX renderer');
