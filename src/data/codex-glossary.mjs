// Public, author-approved glossary. Do not import private manuscripts or review notes.
import data from '../../public/codex/glossary.v1.json' with { type: 'json' };
import { combatIconRegistry, combatIconLookup } from './codex-combat-icons.mjs';

export const glossaryEntries = data.entries;
const names = new Set(glossaryEntries.map(x => x.name));
const lookup = Object.fromEntries(glossaryEntries.map(x => [x.name, x.name]));
const canonical = { resistance:'物理/魔法抗性', dodge:'闪避率', multi_skill:'多子技能（特殊技能）' };
for (const [id, entry] of Object.entries(combatIconRegistry)) {
  const key = canonical[id] || entry.label;
  if (!names.has(key)) {
    if (entry.iconOnly === true) continue;
    throw new Error('Missing public glossary entry for '+id);
  }
  for (const term of [entry.label, ...entry.aliases]) lookup[term] = key;
}
const extras = {
  '物抗':'物理/魔法抗性','魔抗':'物理/魔法抗性','施法速度':'释放速度','三速属性':'三速',
  '元素攻击力':'属性攻击力','闪避率':'闪避率','实际命中率':'命中率',
  '物理攻击力':'攻击力','物理攻击':'物理伤害','元素攻击':'元素伤害',
  '固定减伤':'固定减伤抗性','物理／魔法抗性':'物理/魔法抗性',
  '破甲攻击力':'破甲','伤害豁免':'豁免','伤害免疫':'免疫',
  '明属性':'明晦属性','晦属性':'明晦属性','明/晦属性':'明晦属性','明、晦属性':'明晦属性',
  '冻伤状态':'冻伤','灼烧状态':'灼烧','感电状态':'感电','中毒状态':'中毒',
  '流血状态':'流血','侵蚀状态':'侵蚀','时空定格':'凝滞',
  '多子技能':'多子技能（特殊技能）',
  '异常状态':'异常状态','异常':'异常状态',
  '冷却缩减':'冷却时间','固定减伤抗性':'固定减伤抗性'
};
for (const [term,key] of Object.entries(extras)) { if (!names.has(key)) throw new Error(key); lookup[term]=key; }
export const glossaryLookup = Object.freeze(lookup);
export const glossaryPattern = Object.keys(lookup).sort((a,b)=>b.length-a.length).map(s=>(s==='CD'||s==='DOT')?'(?<![A-Za-z])'+s+'(?![A-Za-z])':s.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&')).join('|');

// Match both approved glossary terms and explicitly icon-only authored mechanics, longest first.
export const inlineTermPattern = [...new Set([...Object.keys(lookup), ...Object.keys(combatIconLookup)])].sort((a,b)=>b.length-a.length).map(s=>(s==='CD'||s==='DOT')?'(?<![A-Za-z])'+s+'(?![A-Za-z])':s.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&')).join('|');
