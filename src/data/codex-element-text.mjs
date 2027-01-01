import { bindCodexTermTip } from './codex-term-tip.mjs';
import { glossaryLookup as CODEX_GLOSSARY_LOOKUP, inlineTermPattern as CODEX_GLOSSARY_PATTERN } from './codex-glossary.mjs';
import { combatIconRegistry, combatIconLookup as CODEX_COMBAT_LOOKUP, combatIconPattern as CODEX_COMBAT_PATTERN } from './codex-combat-icons.mjs';
/** Semantic inline element colors, independent from rank plaques and portrait/weapon badges.
 * The renderer receives plain authored text, escapes it, and only wraps explicit mechanical terms.
 */
function renderElementText(value, includeCombat, combatLookup, combatPattern, glossaryLookup, glossaryPattern) {
  const text=String(value??'');
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const keys={
    '火':'fire','火焰':'fire','地火':'fire','雷':'lightning','雷电':'lightning','风':'wind','水':'water','冰':'ice',
    '光':'light','暗':'dark','空间':'space','土':'earth','精神':'psychic','无':'none',
    '明晦':'minghui','明·晦':'minghui','明・晦':'minghui','明、晦':'minghui','明':'ming','晦':'hui',
    '净':'pure','毒':'poison'
  };
  const names=Object.keys(keys).sort((a,b)=>b.length-a.length).join('|');
  const explicit='(?:'+names+')[ \\t]*(?:属性(?:[ \\t]*(?:元素精通|精通|伤害|攻击力|攻击|抗性))?|元素精通|精通)';
  // Only known short forms of mechanical stats; ordinary story nouns like 火焰、雷电、空间 remain plain.
  const short='(?:火|雷|冰|风|水|土|光|暗|空间|精神|净|毒)(?:攻击力|攻击|伤害|伤承受|抗性)|(?:地火|火焰|雷电)伤害';
  const list='(?:'+names+')(?:[ \\t]*(?:与|和|、|＋|\\+|/)[ \\t]*(?:'+names+'))+';
  const masteryList='元素精通[ \\t]*[（(]'+list+'[）)]';
  const chooseList=text.includes('元素精通')?'|取'+list+'中最大者':'';
  // Physical damage is a damage class, not the none element; only explicit mechanical uses are colored.
  const physical='物理(?:伤害|攻击力|攻击|抗性|伤承受)|视为物理(?!伤害|攻击|抗性|伤承受)';
  // Preserve authored word order: only mark the verb when its explicit object is armour.
  const armorContext='(?:削弱|降低)(?=[ \\t]*(?:(?:敌人|目标|对方|敌方)的?[ \\t]*)?(?:[+-]?\\d+(?:\\.\\d+)?[ \\t]*[%％]?[ \\t]*)?护甲)';
  // Context-only markers preserve element names, wording and numbers. Receiving
  // increased damage is not the same as increasing outgoing damage.
  const inboundTail='[ \\t]*的?[ \\t]*(?:(?:敌人|目标|对方|敌方)的?[ \\t]*)?(?:(?:'+names+'|物理|元素|真实|最终)(?:属性)?[ \\t]*)?伤害(?:[ \\t]*时)?[ \\t]*(?:增加|提升|提高|[+＋])';
  const inboundContext='(?:承受|受到|受)(?='+inboundTail+')';
  const damageIncreaseContext='(?<=伤害)(?:提升|提高|增加)';
  const hpCostContext='(?:扣除|消耗)(?=[ \\t]*(?:[+-]?\\d+(?:\\.\\d+)?[ \\t]*(?:点|[%％])?[ \\t]*的?[ \\t]*)?(?:最大)?生命值)';
  const saveLifeContext='(?:保存|保留)(?=[ \\t]*1[ \\t]*点[ \\t]*生命值)';
  const switchContext='切换(?=为[^，。；！？\\n]{1,12}主武器)';
  const re=new RegExp(masteryList+chooseList+'|'+explicit+'|'+short+'|'+physical+'|元素(?:伤害|攻击(?!力))'+(includeCombat?'|(?:'+glossaryPattern+')|'+armorContext+'|'+inboundContext+'|'+damageIncreaseContext+'|'+hpCostContext+'|'+saveLifeContext+'|'+switchContext:''),'gu');
  const damageLabel=(word,type)=>'<span class="codex-inline-damage"><i class="codex-skill-icon" data-skill-icon="'+type+'" aria-hidden="true"></i>'+esc(word)+'</span>';
  const combatLabel=(word,type)=>'<span class="codex-inline-combat"><i class="codex-skill-icon" data-skill-icon="'+type+'" aria-hidden="true"></i>'+esc(word)+'</span>';
  const glossaryRef=(word,key,markup)=>includeCombat&&key?'<button type="button" class="codex-glossary-link" data-glossary="'+esc(key)+'" data-glossary-label="'+esc(word)+'" aria-haspopup="dialog">'+markup+'</button>':markup;
  const termsForElement={fire:'火属性',lightning:'雷属性',wind:'风属性',water:'水属性',ice:'冰属性',light:'光属性',dark:'暗属性',space:'空间属性',earth:'土属性',psychic:'精神属性',none:'无属性',minghui:'明晦属性',ming:'明晦属性',hui:'明晦属性',pure:'净属性',poison:'毒属性',physical:'物理伤害'};
  const glossaryElement=(word,key)=>{
    if (/(?:元素精通|精通)$/.test(word)) return ['light','dark','poison','psychic'].includes(key)?termsForElement[key]:'元素精通';
    if (/攻击力$/.test(word)) return key==='physical'?'攻击力':'属性攻击力';
    if (/抗性$/.test(word)) return '物理/魔法抗性';
    return termsForElement[key];
  };
  const isDamage=word=>/(?:伤害|攻击)$/.test(word);
  const mark=(word,key,forceDamage=false)=>{
    const stat=includeCombat?(/(?:元素精通|精通)$/.test(word)?'mastery':word.endsWith('攻击力')?'atk':word.endsWith('抗性')?'resistance':null):null;
    return '<span class="codex-element-text" data-element-text="'+key+'">'+glossaryRef(word,glossaryElement(word,key),forceDamage||isDamage(word)?damageLabel(word,key==='physical'?'physical':'elemental'):stat?combatLabel(word,stat):esc(word))+'</span>';
  };
  const nameRe=new RegExp('^(?:'+names+')','u'), listRe=new RegExp(names,'gu');
  const markList=(part)=>{
    let out='',i=0;
    // For list expressions the prefix/suffix are generic mechanics, only element names are colored.
    for(const token of part.matchAll(listRe)){
      out+=esc(part.slice(i,token.index))+mark(token[0],keys[token[0]]);
      i=token.index+token[0].length;
    }
    return out+esc(part.slice(i));
  };
  let result='',start=0,inboundEnd=-1;
  for(const m of text.matchAll(re)){
    result+=esc(text.slice(start,m.index));
    const term=m[0];
    if(term.startsWith('元素精通')&&term!=='元素精通'){
      const listMarkup=markList(term);
      result+=includeCombat?listMarkup.replace('元素精通',glossaryRef('元素精通','元素精通',combatLabel('元素精通','mastery'))):listMarkup;
    }
    else if(term.startsWith('取'))result+=markList(term);
    else if(term==='视为物理')result+='视为'+mark('物理','physical',true);
    else if(term.startsWith('物理') && !/[／/与]/.test(term))result+=mark(term,'physical');
    else if(term==='元素伤害'||term==='元素攻击')result+=glossaryRef(term,'元素伤害',damageLabel(term,'elemental'));
    else if(includeCombat && (term==='削弱'||term==='降低'))result+=glossaryRef(term,'护甲削弱',combatLabel(term,'armor_weaken'));
    else if(includeCombat && /^(?:承受|受到|受)$/.test(term)){
      const tail=text.slice(m.index+term.length).match(new RegExp('^'+inboundTail,'u'));
      if(tail)inboundEnd=m.index+term.length+tail[0].length;
      result+=glossaryRef(term,'受到伤害增加',combatLabel(term,'vulnerability'));
    }
    else if(includeCombat && /^(?:提升|提高|增加|伤害提升|伤害提高)$/.test(term) && m.index<inboundEnd)result+=esc(term);
    else if(includeCombat && /^(?:提升|提高|增加)$/.test(term)){
      result+=text.slice(0,m.index).endsWith('最终伤害')?esc(term):glossaryRef(term,'伤害提升',combatLabel(term,'damage_bonus'));
    }
    else if(includeCombat && /^(?:扣除|消耗)$/.test(term))result+=glossaryRef(term,'生命值消耗',combatLabel(term,'hp_cost'));
    else if(includeCombat && /^(?:保存|保留)$/.test(term)){
      result+=/(?:致命伤害|免死|避免死亡|免疫死亡)/.test(text.slice(Math.max(0,m.index-50),m.index))?glossaryRef(term,'免死',combatLabel(term,'death_prevention')):esc(term);
    }
    else if(includeCombat && term==='切换')result+=glossaryRef(term,'武器／形态切换',combatLabel(term,'weapon_switch'));
    else if(includeCombat && Object.prototype.hasOwnProperty.call(combatLookup,term))result+=glossaryRef(term,glossaryLookup[term],combatLabel(term,combatLookup[term]));
    else {
      const name=term.match(nameRe)?.[0];
      if(name && /^(?:属性|元素精通|精通|攻击力|攻击|伤害|伤承受|抗性)/.test(term.slice(name.length).trim())) result+=mark(term,keys[name]);
      else if(includeCombat && Object.prototype.hasOwnProperty.call(glossaryLookup,term)){
        const ref=glossaryLookup[term], icon=combatLookup[ref];
        result+=glossaryRef(term,ref,icon?combatLabel(term,icon):esc(term));
      } else result+=esc(term);
    }
    start=m.index+term.length;
  }
  return result+esc(text.slice(start));
}
export function elementTextMarkup(value, includeCombat=true) {
  return renderElementText(value,includeCombat,CODEX_COMBAT_LOOKUP,CODEX_COMBAT_PATTERN,CODEX_GLOSSARY_LOOKUP,CODEX_GLOSSARY_PATTERN);
}
const palette = {
  fire:['#aa302b','#ff9690'],lightning:['#6844b9','#c8aeff'],wind:['#16715c','#83e3b4'],
  water:['#1266a2','#80c8ff'],ice:['#116b83','#9de9ff'],light:['#8d6206','#ffe08b'],
  dark:['#59338e','#d4a7ff'],space:['#5146a5','#aebdff'],earth:['#835327','#e9bc84'],
  psychic:['#8f3975','#f0a9db'],none:['#5f687b','#c4c9dd'],minghui:['#4d536e','#d3d6ef'],
  ming:['#735d31','#fff1c3'],hui:['#57436c','#c6b3e8'],pure:['#185bbf','#85d9ff'],poison:['#49721d','#b8e888'],physical:['#59646e','#e0e7ef']
};
const rules = i=>Object.entries(palette).map(([key,colors])=>'.codex-element-text[data-element-text="'+key+'"]{--element-text-color:'+colors[i]+'}').join('\n');
const skillIconCss = `
.codex-skill-icon{display:inline-block;flex:none;width:1em;height:1em;background-color:currentColor;-webkit-mask:var(--skill-icon) center/contain no-repeat;mask:var(--skill-icon) center/contain no-repeat}
`+['passive','active','ultimate','special','physical','elemental','hidden-passive'].map(key=>'.codex-skill-icon[data-skill-icon="'+key+'"]{--skill-icon:url("/codex/skill-icons/'+key+'.svg")}').join('\n')+Object.keys(combatIconRegistry).map(key=>'.codex-skill-icon[data-skill-icon="'+key+'"]{--skill-icon:url("/codex/combat-icons/'+key+'.svg")}').join('\n')+`
.codex-inline-damage,.codex-inline-combat{white-space:nowrap}
.codex-inline-damage .codex-skill-icon,.codex-inline-combat .codex-skill-icon{width:min(1em,16px);height:min(1em,16px);vertical-align:-.12em;margin-inline-end:.22em}
@media(forced-colors:active){.codex-skill-icon{forced-color-adjust:none;background-color:CanvasText}}
`;
export const elementTextCss = skillIconCss + '.codex-element-text{color:var(--element-text-color,currentColor);font-weight:600}\n'+rules(0)
  +'\n@media(prefers-color-scheme:dark){:root:not([data-theme="light"]) .codex-element-text{color:var(--element-text-color,currentColor)}'+rules(1).replaceAll('.codex-element-text',':root:not([data-theme="light"]) .codex-element-text')+'}\n'
  +rules(1).replaceAll('.codex-element-text',':root[data-theme="dark"] .codex-element-text')
  +'\n@media(forced-colors:active){.codex-element-text{color:CanvasText;font-weight:700}}\n';
export const elementTextScript='const bindCodexTermTip = '+bindCodexTermTip.toString()+';\n'+'const CODEX_COMBAT_LOOKUP = '+JSON.stringify(CODEX_COMBAT_LOOKUP)+';\nconst CODEX_COMBAT_PATTERN = '+JSON.stringify(CODEX_COMBAT_PATTERN)+';\nconst CODEX_GLOSSARY_LOOKUP = '+JSON.stringify(CODEX_GLOSSARY_LOOKUP)+';\nconst CODEX_GLOSSARY_PATTERN = '+JSON.stringify(CODEX_GLOSSARY_PATTERN)+';\nconst renderElementText = '+renderElementText.toString()+';\nconst elementTextMarkup = (value, includeCombat=true) => renderElementText(value, includeCombat, CODEX_COMBAT_LOOKUP, CODEX_COMBAT_PATTERN, CODEX_GLOSSARY_LOOKUP, CODEX_GLOSSARY_PATTERN);\n';
