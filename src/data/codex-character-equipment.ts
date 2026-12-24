/** Equipment is separate from the character's own attribute and uses the shared relic catalogue. */
import { getEntry } from './codex';
import { elementPresets, type CharacterElement } from './codex-character-effects';

type Equipment = { relicId: string; element?: CharacterElement };
const characterEquipment: Record<string, readonly Equipment[]> = {
  's1-tadataka': [{ relicId: 's1-ina-weapon', element: 'fire' }],
};
const esc = (s: string) => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));

export function renderCharacterEquipment(characterId: string) {
  const slots = (characterEquipment[characterId] || []).flatMap(slot => {
    const relic = getEntry(slot.relicId);
    if (!relic || relic.category !== 'relic' || !relic.unlocked) return [];
    const key = slot.element;
    const elementLabel = key ? (key === 'none' ? '无属性' : elementPresets[key].label + '属性') : '';
    const attribute = key ? `<span class="equipment-attribute" data-element="${key}"><img src="/codex/attribute-icons/${key}.svg" alt="" width="72" height="72" /><span>${esc(elementLabel)}</span></span>` : '';
    const quality = relic.quality ? `<span class="equipment-quality" data-rank="${esc(relic.quality)}" aria-label="品质 ${esc(relic.quality)}"><small>品质</small><b>${esc(relic.quality)}</b></span>` : '';
    return [`<a class="equipment-slot" href="/codex/entry/${encodeURIComponent(relic.id)}/" aria-label="${esc(relic.name)}${relic.quality ? ": 品质 "+esc(relic.quality) : ""}，查看武器／神器设定"><span class="equipment-copy"><span class="equipment-kind">武器 / 神器</span><span class="equipment-name-line"><strong>${esc(relic.name)}</strong>${quality}</span><span class="equipment-link-label">查看神器设定集 <span aria-hidden="true">›</span></span></span>${attribute}</a>`];
  });
  // Keep empty character profiles clean; add entries to this shared table when authored.
  return slots.length ? '<div class="profile-equipment" aria-label="武器与神器">'+slots.join('')+'</div>' : '';
}
