/** Approved production snapshots of author-designed artifact pages.
 * Design folder remains independent; future unpublished drafts are not automatically published.
 */
import { entries, type CodexEntry } from './codex';
import { getCharacterBadge, getCharacterBadgeMarkup } from './codex-character-badges';
import { characterEffectCss } from './codex-character-effects';
import loreCss from './codex-lore/lore.css?raw';
import loreRuntime from './codex-lore/lore.js?raw';
import loreArt from './codex-lore/art.js?raw';
import artifactLayout from './codex-lore/artifact-layout.js?raw';
import inaWeaponData from './codex-lore/ina-weapon-data.js?raw';

const publishedArtifactData: Record<string,string> = {
  // Author confirmed full text and both forms for this entry, 2026-12-24.
  's1-ina-weapon': inaWeaponData,
};
const script = (code: string) => '<script>' + code.replace(/<\/script/gi,'<\\/script') + '</script>';

export function renderCodexRelic(entry: CodexEntry) {
  if (!entry.unlocked || entry.category !== 'relic') return null;
  const data = publishedArtifactData[entry.id];
  if (!data) return null;
  const links: Record<string,string> = Object.create(null);
  for (const record of entries.filter(x=>x.unlocked && x.season===entry.season)) {
    for (const name of [record.name, ...(record.alias||[])]) {
      if (!links[name]) links[name]='/codex/entry/'+encodeURIComponent(record.id)+'/';
    }
  }
  const context = JSON.stringify({links,seasonHref:'/codex/'+encodeURIComponent(entry.season),currentQuality:entry.quality||'',badges:entry.id==='s1-ina-weapon'?{fire:getCharacterBadgeMarkup('fire','equipment'),none:getCharacterBadgeMarkup('none','equipment')}:{}}).replace(/</g,'\\u003c');
  const body = '<main id="app"></main>' +
    script('window.CODEX_LORE_CONTEXT='+context+';') +
    script(loreRuntime) + script(loreArt) + script(data) + script(artifactLayout) +
    script(getCharacterBadge('fire', false).script) +
    script("LORE.mount('artifact',document.getElementById('app'));");
  return { css:loreCss + "\n" + characterEffectCss, body };
}
