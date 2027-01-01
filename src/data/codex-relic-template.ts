/** Approved production snapshots of author-designed artifact pages.
 * Design folder remains independent; future unpublished drafts are not automatically published.
 */
import { rankSystemScript } from './codex-rank-system.mjs';
import { glitchMarkup, glitchCss } from './codex-character-glitch.mjs';
import { elementTextScript, elementTextCss } from './codex-element-text.mjs';
import { entries, type CodexEntry } from './codex';
import { getCharacterBadge, getCharacterBadgeMarkup, getRankFxMarkup } from './codex-character-badges';
import { characterEffectCss, elementPresets } from './codex-character-effects';
import loreCss from './codex-lore/lore.css?raw';
import loreRuntime from './codex-lore/lore.js?raw';
import loreArt from './codex-lore/art.js?raw';
import artifactLayout from './codex-lore/artifact-layout.js?raw';
import inaWeaponData from './codex-lore/ina-weapon-data.js?raw';
import akashaWeaponData from './codex-lore/akasha-weapon-data.js?raw';
import featherArtifact from './codex-lore/s1-haishihagiri-weapon.json';
import shizhuArtifact from './codex-lore/s1-shizhu-weapon.json';
import wumingShizhuArtifact from './codex-lore/s1-wuming-shizhu-weapon.json';
import wumingInaArtifact from './codex-lore/s1-wuming-ina-weapon.json';
import tianxingArtifact from './codex-lore/s1-sugawara-shun-tianxing-weapon.json';
import type { CharacterElement } from './codex-character-effects';

/** New artifacts can be pure JSON, with authored links and shared term references.
 * Older curated JS snapshots remain compatible with the same layout.
 */
function jsonArtifactScript(record: {entry: {name:string,summary?:string},states: unknown[],terms: Record<string,{desc:string}>}) {
  const json = JSON.stringify(record).replace(/</g,'\\u003c');
  return `(function(LORE){
    const record=${json};
    const terms=record.terms;
    const states=record.states.map(state=>({
      ...state,
      name:state.name??record.entry.name,
      epithet:state.epithet??record.entry.summary??'',
      rank:state.rank??window.CODEX_LORE_CONTEXT.currentQuality,
      rankNote:state.rankNote??window.CODEX_LORE_CONTEXT.qualityNote,
      facts:state.facts.map(([label,value])=>[label,typeof value==='object'&&value?.link?LORE.link(value.link):value]),
      passives:state.passives??(state.traitKeys??[]).map(term=>({term,note:terms[term].desc}))
    }));
    window.CODEX_RELIC_DATA={states,terms};
  })(window.LORE);`;
}

const publishedArtifactData: Record<string,{data:string, elements: CharacterElement[]}> = {
  // Author confirmed full text and both forms for this entry, 2026-12-24.
  's1-ina-weapon': {data:inaWeaponData,elements:['fire','none']},
  // Full source approved 2026-12-25 JST.
  's1-akasha-weapon': {data:akashaWeaponData,elements:['space']},
  // Author approved the full JSON record, 2026-12-25 JST.
  's1-haishihagiri-weapon': {data:jsonArtifactScript(featherArtifact),elements:featherArtifact.elements as CharacterElement[]},
  's1-shizhu-weapon': {data:jsonArtifactScript(shizhuArtifact),elements:shizhuArtifact.elements as CharacterElement[]},
  's1-wuming-shizhu-weapon': {data:jsonArtifactScript(wumingShizhuArtifact),elements:wumingShizhuArtifact.elements as CharacterElement[]},
  's1-wuming-ina-weapon': {data:jsonArtifactScript(wumingInaArtifact),elements:wumingInaArtifact.elements as CharacterElement[]},
  's1-sugawara-shun-tianxing-weapon': {data:jsonArtifactScript(tianxingArtifact),elements:tianxingArtifact.elements as CharacterElement[]},
};
const script = (code: string) => '<script>' + code.replace(/<\/script/gi,'<\\/script') + '</script>';

export function renderCodexRelic(entry: CodexEntry) {
  if (!entry.unlocked || entry.category !== 'relic') return null;
  const artifact = publishedArtifactData[entry.id];
  if (!artifact) return null;
  const {data,elements}=artifact;
  const badges=Object.fromEntries(elements.map(key=>[key,getCharacterBadgeMarkup(key,'equipment')]));
  const links: Record<string,string> = Object.create(null);
  for (const record of entries.filter(x=>x.unlocked && x.season===entry.season)) {
    for (const name of [record.name, ...(record.alias||[])]) {
      if (!links[name]) links[name]='/codex/entry/'+encodeURIComponent(record.id)+'/';
    }
  }
  const rankFx = Object.fromEntries((Object.keys(elementPresets) as CharacterElement[]).map(effect=>[effect,getRankFxMarkup('EX∞',effect)]));
  const context = JSON.stringify({links,seasonHref:'/codex/'+encodeURIComponent(entry.season),currentQuality:entry.quality||'',qualityNote:entry.qualityNote||'',qualityEffect:entry.qualityEffect||'',badges,rankFx}).replace(/</g,'\\u003c');
  const body = '<main id="app"></main>' +
    script(rankSystemScript+elementTextScript+'const glitchMarkup = '+glitchMarkup.toString()+';\n'+'window.CODEX_LORE_CONTEXT='+context+';') +
    script(loreRuntime) + script(loreArt) + script(data) + script(artifactLayout) +
    script(getCharacterBadge('fire', false).script) +
    script("LORE.mount('artifact',document.getElementById('app'));");
  return { css:loreCss + "\n" + elementTextCss + "\n" + characterEffectCss + "\n" + glitchCss, body };
}
