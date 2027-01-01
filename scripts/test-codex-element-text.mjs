import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script,runInNewContext as vmRun} from 'node:vm';
import {elementTextMarkup as linkedMarkup,elementTextScript,elementTextCss} from '../src/data/codex-element-text.mjs';
import {combatIconRegistry,combatIconLookup} from '../src/data/codex-combat-icons.mjs';
// Preserve prior semantic/color/icon regression assertions independently of the new interactive wrapper.
const stripGlossary=value=>typeof value==='string'?value.replace(/<button type="button" class="codex-glossary-link"[^>]*>/g,'').replace(/<\/button>/g,''):value;
const markup=(...args)=>stripGlossary(linkedMarkup(...args));
const runInNewContext=(...args)=>stripGlossary(vmRun(...args));
const span=(label,key)=>'<span class="codex-element-text" data-element-text="'+key+'">'+label+'</span>';
const damage=(label,type)=>'<span class="codex-inline-damage"><i class="codex-skill-icon" data-skill-icon="'+type+'" aria-hidden="true"></i>'+label+'</span>';
const combat=(label,type)=>'<span class="codex-inline-combat"><i class="codex-skill-icon" data-skill-icon="'+type+'" aria-hidden="true"></i>'+label+'</span>';
for(const [label,key] of [['火属性','fire'],['火焰元素精通','fire'],['雷属性元素精通','lightning'],['净属性','pure'],['明·晦属性','minghui'],['无属性','none'],['风元素精通','wind'],['冰伤承受','ice'],['火攻击力','fire']])assert.equal(markup(label),span(label.endsWith('元素精通')?combat(label,'mastery'):label.endsWith('攻击力')?combat(label,'atk'):label,key));
assert.equal(markup('火焰照亮空间，雷电划过天空；元素精通、元素伤害。'),'火焰照亮空间，雷电划过天空；'+combat('元素精通','mastery')+'、'+damage('元素伤害','elemental')+'。');
assert.equal(markup('当元素精通（雷与火）总和 >100，取雷与火中最大者'), '当'+combat('元素精通','mastery')+'（'+span('雷','lightning')+'与'+span('火','fire')+'）总和 &gt;100，取'+span('雷','lightning')+'与'+span('火','fire')+'中最大者');
assert.equal(markup('<img onerror="x">净属性&'), '&lt;img onerror=&quot;x&quot;&gt;'+span('净属性','pure')+'&amp;');
assert.equal(markup('未知属性，黑猫与狗'), '未知属性，黑猫与狗');
assert.equal(runInNewContext(elementTextScript+'elementTextMarkup("净属性")'),span('净属性','pure'));
assert.equal(markup('物理伤害'),span(damage('物理伤害','physical'),'physical'));
assert.equal(markup('视为物理、可暴击'),'视为'+span(damage('物理','physical'),'physical')+'、可'+combat('暴击','crit'));
assert.equal(markup('物理学与无属性'),'物理学与'+span('无属性','none'));
for(const [label,key] of [['毒属性伤害','poison'],['净属性伤害','pure'],['火属性伤害','fire'],['火焰伤害','fire'],['地火伤害','fire'],['雷电伤害','lightning'],['雷攻击','lightning']])assert.equal(markup(label),span(damage(label,'elemental'),key));
assert.equal(markup('元素攻击力，物理攻击力，火属性，火抗性'),combat('元素攻击力','atk')+'，'+span(combat('物理攻击力','atk'),'physical')+'，'+span('火属性','fire')+'，'+span(combat('火抗性','resistance'),'fire'));
assert.equal(markup('元素伤害、物理伤害'),damage('元素伤害','elemental')+'、'+span(damage('物理伤害','physical'),'physical'));
assert.equal(markup('元素攻击'),damage('元素攻击','elemental'));
assert.match(elementTextCss,/width:min\(1em,16px\)/);
for(const type of ['passive','active','ultimate','special','physical','elemental','hidden-passive']){
 const svg=readFileSync('public/codex/skill-icons/'+type+'.svg','utf8');
 assert.match(svg,/viewBox="0 0 64 64"/);assert.match(svg,/fill="currentColor"/);assert.doesNotMatch(svg,/<(?:script|image|text|foreignObject)|(?:fill|stroke)="#/i);
 assert.ok(elementTextCss.includes('/codex/skill-icons/'+type+'.svg'));
}
assert.equal(Object.keys(combatIconRegistry).length,89);
for(const [id,{label,aliases}] of Object.entries(combatIconRegistry)){
 const svg=readFileSync('public/codex/combat-icons/'+id+'.svg','utf8');
 assert.match(svg,/viewBox="0 0 64 64"/);assert.match(svg,/fill="currentColor"/);assert.doesNotMatch(svg,/<(?:script|image|text|foreignObject)|(?:href|on\w+)=/i);
 assert.doesNotMatch(svg.replace(/<mask\b[\s\S]*?<\/mask>/g,''),/(?:fill|stroke)="#/i);
 assert.ok(elementTextCss.includes('/codex/combat-icons/'+id+'.svg'));
 for(const term of [label,...aliases]){
  assert.equal(combatIconLookup[term],id);
  const rendered=markup(term);
  assert.ok(rendered.includes('data-skill-icon="'+id+'"'),term);
  assert.equal((rendered.match(/data-skill-icon=/g)||[]).length,1,term);
  assert.equal(rendered.replace(/<[^>]*>/g,''),term);
 }
}
assert.equal(markup('幸运、闪避、免疫、净属性、毒属性'),combat('幸运','luck')+'、'+combat('闪避','dodge')+'、'+combat('免疫','immune')+'、'+span('净属性','pure')+'、'+span('毒属性','poison'));
assert.equal(markup('幸运+15，闪避率额外增加5%，免疫／豁免／无敌'),combat('幸运','luck')+'+15，'+combat('闪避率','dodge')+'额外增加5%，'+combat('免疫','immune')+'／'+combat('豁免','immunity')+'／'+combat('无敌','invincible'));
assert.equal(markup('50 点元素自适应力，元素自适应'), '50 点'+combat('元素自适应力','adaptability')+'，'+combat('元素自适应','adaptability'));
assert.equal(markup('免疫地火伤害，无法被火焰伤害致死'),combat('免疫','immune')+span(damage('地火伤害','elemental'),'fire')+'，无法被'+span(damage('火焰伤害','elemental'),'fire')+'致死');
assert.equal(markup('地火涌动，地面火光'),'地火涌动，地面火光');
assert.equal(markup('传导伤害、连锁伤害、连锁'),combat('传导伤害','conducted')+'、'+combat('连锁伤害','conducted')+'、'+combat('连锁','conducted'));
assert.equal(markup('暴击伤害+5%, 暴击率+10%'),combat('暴击伤害','crit_damage')+'+5%, '+combat('暴击率','crit')+'+10%');
assert.equal(markup('无敌、豁免、传导伤害、恐惧、畏惧'),combat('无敌','invincible')+'、'+combat('豁免','immunity')+'、'+combat('传导伤害','conducted')+'、'+combat('恐惧','fear')+'、'+combat('畏惧','dread'));
// V3: common aliases, semantic boundaries and original terminology.
assert.equal(markup('三速 +5%，移动速度 +10%，攻击速度 +10%，施放速度 +4%'),combat('三速','triple_speed')+' +5%，'+combat('移动速度','move_speed')+' +10%，'+combat('攻击速度','attack_speed')+' +10%，'+combat('施放速度','cast_speed')+' +4%');
assert.equal(markup('CD0 秒，架势冷却时间 0 秒，ABCD），精神属性与精神力'),combat('CD','cooldown')+'0 秒，'+combat('架势','multi_skill')+combat('冷却时间','cooldown')+' 0 秒，ABCD），'+span('精神属性','psychic')+'与'+combat('精神力','spirit'));
assert.equal(markup('生命值回复、生命值、护甲削弱、负面效果的持续时间、投掷范围'),combat('生命值回复','healing')+'、'+combat('生命值','hp')+'、'+combat('护甲削弱','armor_weaken')+'、'+combat('负面效果的持续时间','debuff_duration')+'、'+combat('投掷范围','attack_range'));
assert.equal(markup('雷电反弹、伤害反弹、反弹雷电'), '雷电反弹、'+combat('伤害反弹','reflect')+'、反弹雷电');
assert.equal(runInNewContext(elementTextScript+'elementTextMarkup("命中率、精神力、三速")'),combat('命中率','accuracy')+'、'+combat('精神力','spirit')+'、'+combat('三速','triple_speed'));
assert.equal(markup('暴击率、暴击伤害、暴伤、破甲、护甲削弱'),combat('暴击率','crit')+'、'+combat('暴击伤害','crit_damage')+'、'+combat('暴伤','crit_damage')+'、'+combat('破甲','armor_break')+'、'+combat('护甲削弱','armor_weaken'));
assert.equal(markup('所有物理伤害永久削弱敌人 2% 护甲（最多叠加至 16%）'),'所有'+span(damage('物理伤害','physical'),'physical')+'永久'+combat('削弱','armor_weaken')+'敌人 2% 护甲（最多叠加至 16%）');
assert.equal(markup('降低目标的 10% 护甲；削弱敌人攻击力，降低速度'),combat('降低','armor_weaken')+'目标的 10% 护甲；削弱敌人'+combat('攻击力','atk')+'，降低速度');
assert.equal(markup('削弱敌人 2% 护甲',false),'削弱敌人 2% 护甲');
assert.equal(runInNewContext(elementTextScript+'elementTextMarkup("削弱敌人 2% 护甲、暴击伤害")'),combat('削弱','armor_weaken')+'敌人 2% 护甲、'+combat('暴击伤害','crit_damage'));
assert.equal(markup('伤害减免、护盾、格挡、招架、架势、特殊技能、多子技能'),combat('伤害减免','damage_reduction')+'、'+combat('护盾','shield')+'、'+combat('格挡','block')+'、'+combat('招架','parry')+'、'+combat('架势','multi_skill')+'、特殊技能、'+combat('多子技能','multi_skill'));
assert.equal(markup('架势（特殊类，CD0 秒）：长摁触发四大分支'),combat('架势','multi_skill')+'（特殊类，'+combat('CD','cooldown')+'0 秒）：长摁触发四大分支');
assert.equal(markup('特殊技能、护甲削弱、架势',false),'特殊技能、护甲削弱、架势');
assert.equal(runInNewContext(elementTextScript+'elementTextMarkup("护盾、格挡、招架、架势")'),combat('护盾','shield')+'、'+combat('格挡','block')+'、'+combat('招架','parry')+'、'+combat('架势','multi_skill'));
assert.equal(markup('暴击之章',false),'暴击之章');
assert.equal(markup('雷属性元素精通',false),span('雷属性元素精通','lightning'));
assert.equal(runInNewContext(elementTextScript+'elementTextMarkup("暴击率")'),combat('暴击率','crit'));

// Author-supplied batch: distinct icons and linked public glossary for new mechanics.
for(const [label,id] of [['灼烧','burn'],['中毒','poison'],['冻伤','frostbite'],['感电','shock'],['流血','bleed'],['侵蚀','corrosion'],['逃脱','escape'],['固定减伤抗性','flat_reduction']]){
 assert.match(linkedMarkup(label),new RegExp('data-glossary="'+label+'"'));
 assert.equal(markup(label),combat(label,id));
}
for(const [label,id] of [['业障','karma_small'],['嗔火','wrath_fire'],['无法选中','untargetable'],['最终伤害','final_damage'],['防反','counter'],['瞬移','blink']]){
 assert.equal(markup(label),combat(label,id));
 assert.match(linkedMarkup(label),new RegExp('data-glossary="'+label+'"'));
 assert.equal(runInNewContext(elementTextScript+'elementTextMarkup('+JSON.stringify(label)+')'),combat(label,id));
 assert.equal(markup(label,false),label);
}
assert.equal(markup('每点业障提升5%最终伤害'), '每点'+combat('业障','karma_small')+'提升5%'+combat('最终伤害','final_damage'));
assert.equal(markup('斩杀、残忍击杀、泯灭'),combat('斩杀','execute')+'、'+combat('残忍击杀','brutal_kill')+'、'+combat('泯灭','annihilate'));
assert.match(linkedMarkup('泯灭'),/data-glossary="泯灭"/);
assert.equal(markup('免疫、逃脱、无法选中、招架、防反'),combat('免疫','immune')+'、'+combat('逃脱','escape')+'、'+combat('无法选中','untargetable')+'、'+combat('招架','parry')+'、'+combat('防反','counter'));
for(const id of ['karma','collapse','attribute_reverse','thunder_armor','construct']){
 assert.ok(readFileSync('public/codex/combat-icons/'+id+'.svg','utf8').includes('viewBox="0 0 64 64"'));
 assert.ok(!Object.hasOwn(combatIconRegistry,id));
}

const incoming=linkedMarkup('承受空间属性伤害时增加20%（负面效果）');
assert.match(incoming,/data-skill-icon="vulnerability"/);
assert.match(incoming,/data-element-text="space"/);
assert.match(incoming,/data-skill-icon="debuff"/);
assert.doesNotMatch(incoming,/data-skill-icon="damage_bonus"/);
const fiery=linkedMarkup('受到的火焰伤害增加20%');
assert.match(fiery,/data-skill-icon="vulnerability"/);
assert.doesNotMatch(fiery,/data-skill-icon="damage_bonus"/);
assert.match(linkedMarkup('火焰伤害提高10%'),/data-skill-icon="damage_bonus"/);
assert.match(linkedMarkup('面对无增益效果的敌人时，造成的伤害提升50%'),/data-skill-icon="buff".*data-skill-icon="damage_bonus"/);
assert.match(linkedMarkup('扣除最大生命值5%的生命值'),/data-skill-icon="hp_cost"/);
assert.doesNotMatch(linkedMarkup('减少300点生命值'),/data-skill-icon="hp_cost"/);
assert.match(linkedMarkup('受到致命伤害时，为其保存 1 点生命值'),/data-skill-icon="death_prevention"/);
assert.doesNotMatch(linkedMarkup('保留1点生命值'),/data-skill-icon="death_prevention"/);
assert.match(linkedMarkup('获得珍贵采集物的概率提升，获得双倍采集物，铜钱'),/data-skill-icon="rare_gathering".*data-skill-icon="double_yield".*data-skill-icon="coin"/);
assert.match(linkedMarkup('换位、蓄力、切换为势竹主武器'),/data-skill-icon="swap".*data-skill-icon="charge".*data-skill-icon="weapon_switch"/);
assert.match(linkedMarkup('受DOT影响'),/data-skill-icon="dot"/);
assert.equal(markup('DOTS、ADOT、定身'),'DOTS、ADOT、定身');
for(const phrase of ['承受空间属性伤害时增加20%（负面效果）','受到的火焰伤害增加20%','火焰伤害提高10%','扣除最大生命值5%的生命值','受到致命伤害时，为其保存 1 点生命值','获得珍贵采集物的概率提升，获得双倍采集物，铜钱','换位、蓄力、切换为势竹主武器','受DOT影响']){
 assert.equal(markup(phrase).replace(/<[^>]*>/g,''),phrase);
 assert.equal(runInNewContext(elementTextScript+'elementTextMarkup('+JSON.stringify(phrase)+')'),markup(phrase));
}

const luminance=hex=>{const rgb=hex.match(/../g).slice(-3).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;};
const contrast=(a,b)=>(Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05);
const pure=[...elementTextCss.matchAll(/data-element-text="pure"\]\{--element-text-color:#([0-9a-f]{6})\}/g)].map(x=>x[1]);
assert.equal(pure[0],'185bbf');assert.equal(pure[1],'85d9ff');assert.ok(contrast(pure[0],'f3f5fa')>=4.5);assert.ok(contrast(pure[1],'161a34')>=4.5);
const physical=[...elementTextCss.matchAll(/data-element-text="physical"\]\{--element-text-color:#([0-9a-f]{6})\}/g)].map(x=>x[1]);
assert.equal(physical[0],'59646e');assert.equal(physical[1],'e0e7ef');assert.ok(contrast(physical[0],'f3f5fa')>=4.5);assert.ok(contrast(physical[1],'161a34')>=4.5);
// Exercise the actual shared template's classification and button builder without a browser.
const profileTemplate=readFileSync('src/data/codex-character-template.ts','utf8');
const runtimeSource=JSON.parse(profileTemplate.match(/const runtime = ("(?:\\.|[^"\\\\])*");/)[1]);
// Explicit multi_skill subtype uses the selected B glyph, distinct from regular special skills.
assert.match(runtimeSource,/special:"特殊技能",multi_skill:"特殊技能 · 多子技能"/);
assert.match(elementTextCss,/data-skill-icon="multi_skill"/);
const renderSkillSection=runtimeSource.slice(runtimeSource.indexOf('function renderSkills(){'),runtimeSource.indexOf('function renderLikes(){'));
const subtypeCards=runInNewContext('const box={};const $=()=>box;const CHARACTER={skills:[{name:"架势",kind:"例",skillType:"multi_skill",desc:"例"},{name:"普通特殊",kind:"例",skillType:"special",desc:"例"},{name:"主动",kind:"例",desc:"例"}]};const esc=s=>s;const elementTextMarkup=s=>s;const termBtn=()=>"";const renderEffectRows=()=>"";'+renderSkillSection+';renderSkills();box.innerHTML');
assert.match(subtypeCards,/data-skill-type="multi_skill"[\s\S]*?aria-label="特殊技能 · 多子技能"[\s\S]*?data-skill-icon="multi_skill"/);
assert.match(subtypeCards,/data-skill-type="special"[\s\S]*?aria-label="特殊技能"[\s\S]*?data-skill-icon="special"/);
assert.match(subtypeCards,/data-skill-type="active"[\s\S]*?aria-label="主动技能"/);

const hiddenRuntime=runtimeSource.slice(runtimeSource.indexOf('function hiddenPassive('),runtimeSource.indexOf('function renderPassives('));
const hiddenTest=runInNewContext('const CHARACTER={passives:[{term:"hotei"},{term:"normal"},{term:"override"},{term:"optout"}]}; const TERMS={hotei:{name:"布袋尊的恩宠",kind:"特殊能力",rank:"EX"},normal:{name:"EX++恩宠",kind:"天赋",rank:"EX++"},override:{name:"额外",kind:"天赋",rank:"A",hiddenPassive:true},optout:{name:"特殊",kind:"特殊能力",rank:"A",hiddenPassive:false},notPassive:{name:"非被动",kind:"特殊能力",rank:"EX"}}; const PROFILE={compactTerms:false};const rankFor=t=>({attrs:"",content:t.rank}); const elementTextMarkup=s=>s;const esc=s=>s;'+hiddenRuntime+';({hotei:termBtn("hotei"),normal:termBtn("normal"),override:termBtn("override"),optout:termBtn("optout"),notPassive:termBtn("notPassive")})');
assert.match(hiddenTest.hotei,/data-skill-icon="hidden-passive"/);
assert.match(hiddenTest.override,/data-skill-icon="hidden-passive"/);
for(const key of ['normal','optout','notPassive'])assert.doesNotMatch(hiddenTest[key],/data-skill-icon="hidden-passive"/);
for(const id of ['s1-tadataka','s1-madagou','s1-wuqing','s1-shizhu-weapon','s1-palu']){
 const html=readFileSync('dist/codex/entry/'+id+'/index.html','utf8');assert.match(html,/const elementTextMarkup/);assert.match(html,/const CODEX_COMBAT_LOOKUP/);assert.match(html,/data-element-text="pure"/);
 for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(m[1].trim())new Script(m[1]);
 if(!id.includes('weapon')){assert.match(html,/data-skill-icon="passive"/);assert.match(html,/data-skill-type=/);assert.match(html,/s\.skillType/);}
 assert.match(html,id.includes('weapon')?/LORE\.elementText\(p.note\)/:/elementTextMarkup\(p.note/);
}
console.log('PASS: semantic whitelist, safe escape, explicit combinations, pure light/dark contrast, all shared routes');
