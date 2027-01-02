import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {readFileSync} from 'node:fs';
import {elementTextMarkup as markup,elementTextScript} from '../src/data/codex-element-text.mjs';
import {glossaryEntries,glossaryLookup} from '../src/data/codex-glossary.mjs';
const names=new Set(glossaryEntries.map(e=>e.name));
assert.equal(names.size,109);assert.equal(glossaryEntries.length,109);
for(const [alias,key] of Object.entries(glossaryLookup)){assert.ok(names.has(key),alias);assert.ok(markup(alias).includes('data-glossary='),alias);}
const wrath=glossaryEntries.find(e=>e.name==='嗔火');
assert.match(wrath.summary,/固定数值的真实伤害/);
assert.match(wrath.summary,/不受固定减伤影响/);
assert.match(wrath.summary,/可直接致死/);
assert.match(glossaryEntries.find(e=>e.name==='业障').summary,/仅双魂共鸣期间击杀敌人获得1点业障/);
assert.match(wrath.formula,/固定数值 × 实际结算次数/);
assert.match(glossaryEntries.find(e=>e.name==='固定减伤抗性').summary,/真实伤害不受影响/);
assert.match(glossaryEntries.find(e=>e.name==='固定减伤抗性').formula,/max\(0, 原始伤害 − 固定减伤\)/);
for(const label of ['业障','嗔火','无法选中','最终伤害','防反','瞬移'])assert.ok(markup(label).includes('data-glossary="'+label+'"'),label);
const annihilate=glossaryEntries.find(e=>e.name==='泯灭');
assert.match(annihilate.summary,/中型、大型普通精英/);
assert.match(annihilate.summary,/不代表必定击杀/);
assert.match(annihilate.formula,/目标等级 − 自身等级 ≤ 5/);
assert.match(markup('泯灭'),/data-skill-icon="annihilate"/);
for(const key of ['增益效果','负面效果','伤害提升','受到伤害增加','生命值消耗','免死','采集物','珍贵采集物获取概率','双倍采集物','铜钱','蓄力','武器／形态切换','换位'])assert.ok(markup(key).includes('data-glossary="'+key+'"'),key);
const targets=t=>[...markup(t).matchAll(/data-glossary="([^"]+)"/g)].map(m=>m[1]);
for(const t of ['治疗量','治疗效果','治疗强度']){
 assert.deepEqual(targets(t),['生命值回复']);
 assert.match(markup(t),/data-skill-icon="healing"/);
}
for(const t of ['异常状态','异常']){
 assert.deepEqual(targets(t),['异常状态']);
 assert.match(markup(t),/data-skill-icon="debuff"/);
}
assert.deepEqual(targets('异常状态抗性、负面效果持续时间、拥有异常的友方、治疗效果、治疗量'),['异常抗性','负面效果持续时间','异常状态','生命值回复','生命值回复']);
assert.deepEqual(targets('对拥有异常状态的队友造成的治疗效果增加20%'),['异常状态','生命值回复']);

assert.deepEqual(targets('免疫地火伤害'),['免疫','火属性']);
assert.deepEqual(targets('火属性攻击力、火元素精通、凝滞'),['属性攻击力','元素精通','凝滞']);
assert.deepEqual(targets('光元素精通、暗属性、毒元素精通'),['光属性','暗属性','毒属性']);
assert.deepEqual(targets('元素自适应力、暴击率、暴击伤害、二次暴击伤害'),['元素自适应力','暴击率','暴击伤害','二次暴击伤害']);
assert.deepEqual(targets('二次暴击、二次暴击伤害、二次暴伤、二次爆伤、暴击率、暴击伤害'),['二次暴击','二次暴击伤害','二次暴击伤害','二次暴击伤害','暴击率','暴击伤害']);
assert.match(markup('二次暴击'),/data-skill-icon="second_crit"/);
assert.match(markup('二次暴击伤害'),/data-skill-icon="second_crit_damage"/);
const second=glossaryEntries.find(e=>e.name==='二次暴击'),extra=glossaryEntries.find(e=>e.name==='二次暴击伤害');
assert.match(second.summary,/只有获得二次暴击效果或天赋/);assert.equal(second.formula,'二次暴击判定概率 = max(0, 当前总暴击率 − 100%)');assert.match(extra.formula,/基础伤害 × 暴击伤害倍率 \+ 基础伤害 × 150%/);
assert.match(extra.formula,/350%/);
assert.deepEqual(targets('普通持续伤害、晕眩、魅惑、缴械、净属性'),['普通持续伤害','晕眩','魅惑','缴械','净属性']);
assert.deepEqual(targets('火焰照亮天空，空间广阔，特殊技能，无效果'),[]);
assert.equal(markup('火属性',false).includes('data-glossary='),false);
assert.match(markup('<img onerror="x">凝滞'),/^&lt;img onerror=&quot;x&quot;&gt;/);
assert.equal(runInNewContext(elementTextScript+'elementTextMarkup("火属性精通、凝滞")'),markup('火属性精通、凝滞'));
assert.ok(!readFileSync('public/codex/glossary.v1.json','utf8').includes('规则战斗框架/'));
console.log('PASS: 109 public terms, alias targets, color/longest matching, no private source paths, escaping, equivalent runtime');
