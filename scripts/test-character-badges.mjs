// Run after npm run build. Verify generated page integration, including shared FX and mandatory sweep.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { Script } from 'node:vm';

const css = readFileSync('dist/css/codex-ranks.css','utf8');
const glint = css.match(/([^{}]*\.equipment-quality\[data-rank="EX\+\+"\] b::after[^{}]*)\{([^{}]+)\}/);
assert(glint?.[1].includes('.term[data-rank="EX++"] .rk::after'));
assert(glint[1].includes('.rkb[data-rank="EX++"]::after'));
assert(glint[2].includes('codexPrismGlint 2.8s ease-in-out infinite'));
assert(glint[2].includes('linear-gradient(118deg'));
assert(css.includes('prefers-reduced-motion:reduce') && css.includes('display:none'));
const keys = ['dark','earth','fire','ice','light','lightning','minghui','none','psychic','space','water','wind'];
assert.deepEqual(readdirSync('dist/codex/attribute-icons').filter(x=>x.endsWith('.svg')).sort(),keys.map(k=>k+'.svg'));

for (const [id,count] of [['s1-tadataka',2],['s1-xiaowu',2],['s1-runa',1]]) {
  const html=readFileSync('dist/codex/entry/'+id+'/index.html','utf8');
  assert(html.includes('/css/codex-ranks.css'));
  assert.equal((html.match(/class="codex-element-fx profile-badge-fx"/g)||[]).length,count);
  const inline=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]).filter(s=>s.trim());
  for (const code of inline) new Script(code);
  const renderers=inline.filter(x=>x.includes("root.querySelectorAll('.profile-badge-fx')"));
  assert.equal(renderers.length,1);
  assert(!renderers[0].includes("const layer = document.querySelector('.codex-element-fx')"));
  assert(renderers[0].includes('float dFrame = length(rel)'));
  if (id==='s1-tadataka' || id==='s1-xiaowu') {
    assert(html.includes('["年龄","14"]'), '忠孝与小武年龄均为 14');
  }
  if (id==='s1-xiaowu') {
    assert(html.includes('href="/codex/entry/s1-akasha-weapon/"'));
    assert(/class="equipment-quality" data-rank="EX—未知"/.test(html));
    assert(html.includes('无法判定的阶级'));
    assert(/class="profile-attribute equipment-attribute" data-element="space"/.test(html));
  }
  if (id==='s1-tadataka') {
    assert(/class="equipment-quality" data-rank="EX\+\+"/.test(html));
    assert(/class="profile-attribute equipment-attribute" data-element="fire"[\s\S]*?class="codex-element-fx profile-badge-fx" data-effect="fire"/.test(html));
    assert(html.includes('href="/codex/entry/s1-ina-weapon/"'));
  }
}
console.log('PASS: 12 icons, shared EX++ sweep across terms/equipment/relic ranks, character+equipment FX instances, unique renderer, three profile builds');
