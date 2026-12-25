/** Keep new character records as data, independent of the shared renderer. */
import palu from './codex-character/s1-palu.json';
import wuqing from './codex-character/s1-wuqing.json';
import type { CharacterElement } from './codex-character-effects';
import { characterThemes } from './codex-character-effects';

type CharacterData = {
  entry: { name: string };
  theme: string;
  effect: string;
  character: Record<string, unknown>;
  terms: Record<string, unknown>;
};
const scriptJSON = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c');
function parseCharacterData(data: CharacterData) {
  return {
    name: data.entry.name,
    element: data.effect as CharacterElement,
    effect: data.effect as CharacterElement,
    theme: data.theme as keyof typeof characterThemes,
    strikeEpithet: false,
    compactTerms: false,
    secondaryElements: [] as CharacterElement[],
    source: 'const CHARACTER = ' + scriptJSON(data.character) + ';\nconst TERMS = ' + scriptJSON(data.terms) + ';\n',
    artist: 'document.querySelector("#portraitWrap")?.insertAdjacentHTML("afterend",\x60<div class="artist-credit">画师：暂时没有预约画师，请等待后续更新</div>\x60)'
  };
}
const records = [palu, wuqing] as const;
export const jsonCharacterProfiles = Object.fromEntries(records.map(record => [record.entry.id, parseCharacterData(record)]));
/** An authored name/element may precede the full artifact dossier; no invented link or grade. */
export const jsonCharacterWeapons = Object.fromEntries(records.flatMap(record => record.weapon ? [[record.entry.id, record.weapon]] : [])) as Record<string, {name:string; element:CharacterElement}>;

