/** Keep new character records as data, independent of the shared renderer. */
import blackPharos from './codex-character/s1-black-pharos.json';
import sergei from './codex-character/s1-sergei.json';
import makiri from './codex-character/s1-makiri.json';
import wold from './codex-character/s1-wold.json';
import shuiyue from './codex-character/s1-shuiyue.json';
import haida from './codex-character/s1-haida.json';
import bofuke from './codex-character/s1-bofuke.json';
import palu from './codex-character/s1-palu.json';
import wuqing from './codex-character/s1-wuqing.json';
import wuming from './codex-character/s1-wuming.json';
import tarou from './codex-character/s1-tarou.json';
import jirou from './codex-character/s1-jirou.json';
import sugawaraShun from './codex-character/s1-sugawara-shun.json';
import type { CharacterElement } from './codex-character-effects';
import { characterThemes, elementPresets } from './codex-character-effects';

type CharacterData = {
  entry: { name: string };
  theme: string;
  effect: string;
  character: Record<string, unknown>;
  terms: Record<string, unknown>;
  secondaryElements?: string[];
  tiantan?: boolean;
  artist?: {name:string; url?:string};
};
const scriptJSON = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c');
const esc = (s:string) => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
function parseCharacterData(data: CharacterData) {
  const artist = data.artist;
  const credit = artist ? '画师：'+esc(artist.name)+(artist.url && artist.url.startsWith('https://') ? '<br><a href="'+esc(artist.url)+'" target="_blank" rel="noopener noreferrer">@ '+esc(artist.url)+'</a>' : '') : '画师：暂时没有预约画师，请等待后续更新';
  return {
    name: data.entry.name,
    element: data.effect as CharacterElement,
    effect: data.effect as CharacterElement,
    theme: data.theme as keyof typeof characterThemes,
    strikeEpithet: false,
    compactTerms: false,
    tiantan: data.tiantan === true,
    secondaryElements: (data.secondaryElements || []).filter((key): key is CharacterElement => Object.prototype.hasOwnProperty.call(elementPresets,key)),
    source: 'const CHARACTER = ' + scriptJSON(data.character) + ';\nconst TERMS = ' + scriptJSON(data.terms) + ';\n',
    artist: 'document.querySelector("#portraitWrap")?.insertAdjacentHTML("afterend",'+scriptJSON('<div class="artist-credit">'+credit+'</div>')+')'
  };
}
const records = [palu, wuqing, sugawaraShun, jirou, tarou, wuming, bofuke, haida, shuiyue, wold, makiri, sergei, blackPharos] as const;
export const jsonCharacterProfiles = Object.fromEntries(records.map(record => [record.entry.id, parseCharacterData(record)]));
/** An authored name/element may precede the full artifact dossier; no invented link or grade. */
export const jsonCharacterWeapons = Object.fromEntries(records.flatMap(record => {
  const weapons = 'weapons' in record ? record.weapons : ('weapon' in record && record.weapon ? [record.weapon] : []);
  return weapons.length ? [[record.entry.id, weapons]] : [];
})) as Record<string, {name:string; element:CharacterElement; secondaryElements?:CharacterElement[]; relicId?:string; state?:'lost'}[]>;

