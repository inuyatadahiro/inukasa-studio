/** Equipment is separate from the character's own attribute and uses the shared relic catalogue. */
import { rankPresentation } from './codex-rank-system.mjs';
import { getEntry } from './codex';
import { jsonCharacterWeapons } from './codex-character-data';
import type { CharacterElement } from './codex-character-effects';
import { getCharacterBadgeMarkup, getRankFxMarkup } from './codex-character-badges';

type Equipment = { relicId?: string; name?: string; element?: CharacterElement; secondaryElements?: readonly CharacterElement[]; state?: 'lost' };
const characterEquipment: Record<string, readonly Equipment[]> = {
  's1-tadataka': [{ relicId: 's1-ina-weapon', element: 'fire' }],
  's1-xiaowu': [{ relicId: 's1-akasha-weapon', element: 'space' }],
  's1-madagou': [{ relicId: 's1-haishihagiri-weapon', element: 'lightning' }],
  's1-wuqing': [{ relicId: 's1-shizhu-weapon', element: 'minghui' }],
};
const esc = (s: string) => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));

export function renderCharacterEquipment(characterId: string) {
  // An ordered JSON record can link one completed artifact while another is still pending.
  const definitions: readonly Equipment[] = characterEquipment[characterId] || jsonCharacterWeapons[characterId] || [];
  const slots = definitions.flatMap(slot => {
    const keys = [...new Set([slot.element, ...(slot.secondaryElements || [])].filter((key): key is CharacterElement => !!key))];
    const attributes = keys.length > 1 ? '<div class="profile-attribute-group equipment-attribute-group" aria-label="神器属性">'+keys.map(key => getCharacterBadgeMarkup(key,'equipment')).join('')+'</div>' : keys.length ? getCharacterBadgeMarkup(keys[0],'equipment') : '';
    const relic = slot.relicId ? getEntry(slot.relicId) : undefined;
    // Lost denotes the holder's relationship, never a change to the relic's actual quality.
    if (slot.state === 'lost') {
      const available = relic?.category === 'relic' && relic.unlocked;
      const name = available ? relic.name : slot.name;
      if (!name || !attributes) return [];
      const copy = `<span class="equipment-copy"><span class="equipment-kind">武器 / 神器</span><span class="equipment-name-line"><strong>${esc(name)}</strong><span class="equipment-lost-label">已遗失</span></span>${available ? '<span class="equipment-link-label">查看神器设定集 <span aria-hidden="true">›</span></span>' : ''}</span>${attributes}`;
      const label = `aria-label="${esc(name)}，已遗失${available ? '，查看武器／神器设定' : ''}"`;
      return [available ? `<a class="equipment-slot" data-equipment-state="lost" href="/codex/entry/${encodeURIComponent(relic.id)}/" ${label}>${copy}</a>` : `<div class="equipment-slot" data-equipment-state="lost" ${label}>${copy}</div>`];
    }
    if (!relic || relic.category !== 'relic' || !relic.unlocked) {
      if (!slot.name || !attributes) return [];
      return [`<div class="equipment-slot" data-equipment-pending="true" aria-label="${esc(slot.name)}，神器档案待补充"><span class="equipment-copy"><span class="equipment-kind">武器 / 神器</span><span class="equipment-name-line"><strong>${esc(slot.name)}</strong></span><span class="equipment-rank-note">神器档案待补充</span></span>${attributes}</div>`];
    }
    const rankFx = relic.quality ? getRankFxMarkup(relic.quality,relic.qualityEffect) : '';
    const r = rankPresentation(relic.quality,relic.qualityEffect,rankFx&&relic.qualityEffect?{[relic.qualityEffect]:rankFx}:{});
    const quality = relic.quality ? `<span class="equipment-quality" ${r.attrs} aria-label="品质 ${esc(r.label)}${r.observation?'，'+r.observation:''}"><small>品质</small><b>${r.content}</b></span>` : '';
    return [`<a class="equipment-slot" href="/codex/entry/${encodeURIComponent(relic.id)}/" aria-label="${esc(relic.name)}${relic.quality ? ": 品质 "+esc(relic.quality) : ""}，查看武器／神器设定"><span class="equipment-copy"><span class="equipment-kind">武器 / 神器</span><span class="equipment-name-line"><strong>${esc(relic.name)}</strong>${quality}</span>${relic.qualityNote ? `<span class="equipment-rank-note">${esc(relic.qualityNote)}</span>` : ''}<span class="equipment-link-label">查看神器设定集 <span aria-hidden="true">›</span></span></span>${attributes}</a>`];
  });
  // Keep empty character profiles clean; add entries to this shared table when authored.
  return slots.length ? '<div class="profile-equipment" aria-label="武器与神器">'+slots.join('')+'</div>' : '';
}
