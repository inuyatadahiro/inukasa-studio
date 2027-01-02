/**
 * 设定集数据。
 * 季 → 五类词条。词条状态分「已解锁 / 未解锁」，未解锁只在列表里露名字。
 * 时间线随季变化：主角会长大，所以每季有自己的年份。
 */

import blackPharosCharacter from './codex-character/s1-black-pharos.json';
import sergeiCharacter from './codex-character/s1-sergei.json';
import makiriCharacter from './codex-character/s1-makiri.json';
import woldCharacter from './codex-character/s1-wold.json';
import shuiyueCharacter from './codex-character/s1-shuiyue.json';
import haidaCharacter from './codex-character/s1-haida.json';
import bofukeCharacter from './codex-character/s1-bofuke.json';
import paluCharacter from './codex-character/s1-palu.json';
import wuqingCharacter from './codex-character/s1-wuqing.json';
import wumingCharacter from './codex-character/s1-wuming.json';
import tarouCharacter from './codex-character/s1-tarou.json';
import jirouCharacter from './codex-character/s1-jirou.json';
import sugawaraShunCharacter from './codex-character/s1-sugawara-shun.json';
import featherArtifact from './codex-lore/s1-haishihagiri-weapon.json';
import shizhuArtifact from './codex-lore/s1-shizhu-weapon.json';
import wumingShizhuArtifact from './codex-lore/s1-wuming-shizhu-weapon.json';
import wumingInaArtifact from './codex-lore/s1-wuming-ina-weapon.json';
import tianxingArtifact from './codex-lore/s1-sugawara-shun-tianxing-weapon.json';
import type { CharacterElement } from './codex-character-effects';

export type CodexCategory = 'character' | 'event' | 'relic' | 'place' | 'faction';

export type CodexEntry = {
  id: string;
  /** 所属季 */
  season: string;
  category: CodexCategory;
  name: string;
  /** 别名 / 称号，搜索也会命中 */
  alias?: string[];
  /** 列表里显示的一句话，未解锁时不展示 */
  summary?: string;
  /** 未解锁：列表只露名字，点开提示 */
  unlocked: boolean;
  /** 神器当前状态的品质（可选，与角色等级独立） */
  quality?: string;
  qualityNote?: string;
  /** EX∞ quality visual only; explicit authored source attribute, separate from item/holder. */
  qualityEffect?: CharacterElement;
  /** 额外标签，搜索用 */
  tags?: string[];
};

export type CodexSeason = {
  id: string;
  name: string;
  part: string;
  /** 元历纪年，主角随季长大 */
  year: number;
  unlocked: boolean;
};

export const CATEGORY_LABEL: Record<CodexCategory, string> = {
  character: '人物',
  event: '事件',
  relic: '神器',
  place: '地理',
  faction: '势力',
};

export const CATEGORY_ORDER: CodexCategory[] = ['character', 'event', 'relic', 'place', 'faction'];

export const seasons: CodexSeason[] = [
  { id: 's1', name: '第一季', part: '启航篇', year: 529, unlocked: true },
  { id: 'x1', name: '幕间', part: '奥之细道', year: 529, unlocked: false },
];

/** 词条。等你把数据灌进来，页面自动出内容。 */
export const entries: CodexEntry[] = [
  { id: 's1-tadataka', season: 's1', category: 'character', name: '忠孝', alias: ['チュウコウ'], summary: '东之国将军府的少年。', unlocked: true, tags: ['人物', '将军府'] },
  { id: 's1-xiaowu', season: 's1', category: 'character', name: '小武', alias: ['ショウブ', '武小太郎'], summary: '忠孝的玩伴，从小在将军府生活。', unlocked: true, tags: ['人物', '将军府'] },
  { id: 's1-madagou', season: 's1', category: 'character', name: '间田刚', alias: ['マダゴウ','侠貉流创始人'], summary: '山魁的神秘忍者少年，对自己的种族有着莫名的维护欲。', unlocked: true, tags: ['人物','风','雷','山魁'] },
  paluCharacter.entry as CodexEntry,
  wuqingCharacter.entry as CodexEntry,
  sugawaraShunCharacter.entry as CodexEntry,
  jirouCharacter.entry as CodexEntry,
  tarouCharacter.entry as CodexEntry,
  haidaCharacter.entry as CodexEntry,
  shuiyueCharacter.entry as CodexEntry,
  wumingCharacter.entry as CodexEntry,
  bofukeCharacter.entry as CodexEntry,
  woldCharacter.entry as CodexEntry,
  makiriCharacter.entry as CodexEntry,
  sergeiCharacter.entry as CodexEntry,
  blackPharosCharacter.entry as CodexEntry,
  { id: 's1-runa', season: 's1', category: 'character', name: '露露琪亚', alias: ['ルーナ', '灰烬教派的女祭司'], summary: '灰烬教派的女祭司。', unlocked: true, tags: ['人物', '精神', '北之国', '灰烬教派'] },
  { id: 's1-ina-weapon', season: 's1', category: 'relic', name: '伊那真炎（伊那正铭）', quality: 'EX++', alias: ['伊那真炎', '伊那正铭'], summary: '忠孝的武器。详细设定待补充。', unlocked: true, tags: ['神器', '武器'] },
  featherArtifact.entry as CodexEntry,
  shizhuArtifact.entry as CodexEntry,
  wumingShizhuArtifact.entry as CodexEntry,
  wumingInaArtifact.entry as CodexEntry,
  tianxingArtifact.entry as CodexEntry,
  { id: 's1-akasha-weapon', season: 's1', category: 'relic', name: '无界·虚空万藏（Ākāśagarbha）', quality: 'EX—未知', qualityNote: '无法判定的阶级', alias: ['无界·虚空万藏','Ākāśagarbha','アーカーシャ・ガルバ','佛珠'], summary: '见川拓在北之国拓森城战死时由马基里佩戴。现在被小武拥有。', unlocked: true, tags: ['神器','空间','佛珠'] },
];

/** 当前时间线 = 第一个已解锁季的年份 */
export const currentYear = (seasons.find((s) => s.unlocked) ?? seasons[0])?.year ?? 529;

export const entryCount = (seasonId: string, category?: CodexCategory) =>
  entries.filter((e) => e.season === seasonId && (!category || e.category === category)).length;

export const getEntry = (id: string) => entries.find((e) => e.id === id);
