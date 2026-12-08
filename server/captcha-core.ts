// 雨幕验证码 · 核心（服务端）
// 机制（inuya 设计）：
//   第一组以「X + 0」呈现，逐渐 morph 成第二组「0 + Y」，用户回答两组之和 X+Y。
//   0 是干扰项——逐帧 OCR 只能拿到半题，按表达式求值会提交 X 或 Y，全是错答案。
//   客户端只收到像素（服务端渲染好的字形精灵图）+ 布局，永远拿不到数值本身。
//
// 本文件零依赖（仅 node:zlib / node:crypto），字形由内置 5×7 点阵字体光栅化，
// PNG 编码手写。存储经 Store 接口注入：测试用内存版，生产换 Upstash 版即可。

import { deflateSync } from 'node:zlib';
import { randomUUID } from 'node:crypto';

/* ================= RNG（可注入，测试可复现） ================= */

export type Rng = () => number; // 返回 [0, 1)

export const cryptoRng: Rng = () => {
  const b = new Uint32Array(1);
  crypto.getRandomValues(b);
  return b[0] / 0x100000000;
};

/** mulberry32：仅供测试复现，不要用于生产随机源 */
export function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 0x100000000;
  };
}

const randInt = (rng: Rng, lo: number, hi: number) =>
  lo + Math.floor(rng() * (hi - lo + 1));
const pick = <T,>(rng: Rng, arr: readonly T[]): T =>
  arr[Math.floor(rng() * arr.length)];

/* ================= 5×7 点阵字体 ================= */
/* 每行 5 位，1 = 落墨。只收录本题需要的字形：0-9 与 + */

const FONT: Record<string, readonly number[]> = {
  '0': [0b01110, 0b10001, 0b10011, 0b10101, 0b11001, 0b10001, 0b01110],
  '1': [0b00100, 0b01100, 0b00100, 0b00100, 0b00100, 0b00100, 0b01110],
  '2': [0b01110, 0b10001, 0b00001, 0b00010, 0b00100, 0b01000, 0b11111],
  '3': [0b11111, 0b00010, 0b00100, 0b00010, 0b00001, 0b10001, 0b01110],
  '4': [0b00010, 0b00110, 0b01010, 0b10010, 0b11111, 0b00010, 0b00010],
  '5': [0b11111, 0b10000, 0b11110, 0b00001, 0b00001, 0b10001, 0b01110],
  '6': [0b00110, 0b01000, 0b10000, 0b11110, 0b10001, 0b10001, 0b01110],
  '7': [0b11111, 0b00001, 0b00010, 0b00100, 0b01000, 0b01000, 0b01000],
  '8': [0b01110, 0b10001, 0b10001, 0b01110, 0b10001, 0b10001, 0b01110],
  '9': [0b01110, 0b10001, 0b10001, 0b01111, 0b00001, 0b00010, 0b01100],
  '+': [0b00000, 0b00100, 0b00100, 0b01110, 0b00100, 0b00100, 0b00000],
};

/* ================= PNG 编码（手写，RGBA + zlib） ================= */

const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++)
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  dv.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}

/** rgba: 每像素 4 字节。返回 PNG 字节 */
export function encodePng(
  width: number,
  height: number,
  rgba: Uint8Array,
): Uint8Array {
  const raw = new Uint8Array(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    raw[y * (1 + width * 4)] = 0; // filter: none
    raw.set(
      rgba.subarray(y * width * 4, (y + 1) * width * 4),
      y * (1 + width * 4) + 1,
    );
  }
  const ihdr = new Uint8Array(13);
  const dv = new DataView(ihdr.buffer);
  dv.setUint32(0, width);
  dv.setUint32(4, height);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  const parts = [
    new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', new Uint8Array(0)),
  ];
  const total = parts.reduce((n, p) => n + p.length, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) {
    out.set(p, off);
    off += p.length;
  }
  return out;
}

/* ================= 字形精灵渲染 ================= */
/* 每张精灵：透明底 + 彩色噪声块（字后大块、字前小块）+ 墨字 + 噪点。
   同一个字符每次渲染都不同（颜色/噪声/抖动随机），杜绝模板比对。 */

const INK: readonly [number, number, number][] = [
  [46, 31, 12],
  [77, 54, 28],
  [58, 42, 22],
  [84, 56, 29],
];
const BLOCK_COLORS: readonly [number, number, number][] = [
  // 土灰系（2026-12-08 inuya 定：彩色块太跳，全换土灰）
  [168, 159, 145],
  [143, 134, 120],
  [181, 171, 156],
  [152, 145, 127],
  [125, 118, 104],
];

const CELL = 7; // 每个点阵像素的边长（px）
const PAD = 12; // 精灵四周留白（放噪声块）
export const SPRITE_W = 5 * CELL + PAD * 2; // 59
export const SPRITE_H = 7 * CELL + PAD * 2; // 73

export function renderGlyph(ch: string, rng: Rng): string {
  const glyph = FONT[ch];
  if (!glyph) throw new Error(`no glyph for ${JSON.stringify(ch)}`);
  const W = SPRITE_W;
  const H = SPRITE_H;
  const px = new Uint8Array(W * H * 4);
  const setPx = (
    x: number,
    y: number,
    [r, g, b]: readonly [number, number, number],
    a: number,
  ) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = (y * W + x) * 4;
    // alpha 合成（源覆盖）
    const sa = a / 255;
    px[i] = Math.round(r * sa + px[i] * (1 - sa));
    px[i + 1] = Math.round(g * sa + px[i + 1] * (1 - sa));
    px[i + 2] = Math.round(b * sa + px[i + 2] * (1 - sa));
    px[i + 3] = Math.max(px[i + 3], a);
  };
  const rect = (
    x: number,
    y: number,
    w: number,
    h: number,
    c: readonly [number, number, number],
    a: number,
  ) => {
    for (let yy = y; yy < y + h; yy++)
      for (let xx = x; xx < x + w; xx++) setPx(xx, yy, c, a);
  };

  // 字后噪声块 3–5 个
  const back = randInt(rng, 3, 5);
  for (let i = 0; i < back; i++) {
    rect(
      randInt(rng, 0, W - 18),
      randInt(rng, 0, H - 18),
      randInt(rng, 8, 20),
      randInt(rng, 8, 20),
      pick(rng, BLOCK_COLORS),
      randInt(rng, 40, 110),
    );
  }
  // 字形底板：在字后噪声之上、墨字之下垫一层半透明宣纸色，
  // 保证图形-背景分离。防机器的主力是 morph + 雨 + 陷阱结构，
  // 不靠把人也一起糊住（预览实测教训，2026-12-08）
  rect(PAD - 3, PAD - 3, 5 * CELL + 6, 7 * CELL + 6, [247, 239, 220], 165);
  // 「0」的字芯（内孔）用不透明宣纸色封死：干扰项的 0 对真人要一眼可辨，
  // 否则会被误读成 8，连人带题一起坑
  const counter =
    ch === '0'
      ? { x0: PAD + CELL, y0: PAD + CELL, x1: PAD + 4 * CELL, y1: PAD + 6 * CELL }
      : null;
  if (counter) {
    rect(counter.x0, counter.y0, counter.x1 - counter.x0, counter.y1 - counter.y0, [247, 239, 220], 255);
  }
  // 墨字（带 ±1px 抖动）
  const ink = pick(rng, INK);
  const jx = randInt(rng, -1, 1);
  const jy = randInt(rng, -1, 1);
  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 5; col++) {
      if ((glyph[row] >> (4 - col)) & 1) {
        rect(
          PAD + col * CELL + jx,
          PAD + row * CELL + jy,
          CELL,
          CELL,
          ink,
          255,
        );
      }
    }
  }
  // 字前小噪声块 1–2 个：只许落在字形框外的留白环里。
  // 教训同上：色块压住笔画中段时，机器人没慢多少，真人先读不出了。
  const gx0 = PAD - 2;
  const gy0 = PAD - 2;
  const gx1 = PAD + 5 * CELL + 2;
  const gy1 = PAD + 7 * CELL + 2;
  const front = randInt(rng, 1, 2);
  for (let i = 0; i < front; i++) {
    for (let tries = 0; tries < 8; tries++) {
      const fx = randInt(rng, 2, W - 12);
      const fy = randInt(rng, 2, H - 12);
      const fw = randInt(rng, 5, 10);
      const fh = randInt(rng, 5, 10);
      if (fx + fw > gx0 && fx < gx1 && fy + fh > gy0 && fy < gy1) continue;
      rect(fx, fy, fw, fh, pick(rng, BLOCK_COLORS), randInt(rng, 30, 70));
      break;
    }
  }
  // 噪点（避开 0 的字芯）
  for (let i = 0; i < 46; i++) {
    const sx = randInt(rng, 0, W - 1);
    const sy = randInt(rng, 0, H - 1);
    if (counter && sx >= counter.x0 && sx < counter.x1 && sy >= counter.y0 && sy < counter.y1)
      continue;
    setPx(sx, sy, pick(rng, BLOCK_COLORS), randInt(rng, 60, 160));
  }
  const png = encodePng(W, H, px);
  let bin = '';
  for (let i = 0; i < png.length; i += 8192) {
    bin += String.fromCharCode(...png.subarray(i, i + 8192));
  }
  return 'data:image/png;base64,' + btoa(bin);
}

/* ================= 挑战：存储接口 ================= */

export interface ChallengeRecord {
  answer: number;
  expiresAt: number;
  triesLeft: number;
}

export interface Store {
  get(id: string): Promise<ChallengeRecord | null>;
  set(id: string, rec: ChallengeRecord, ttlMs: number): Promise<void>;
  del(id: string): Promise<void>;
}

/** 内存版：测试与本地演示用。生产用同一接口换 Upstash 实现 */
export class MemoryStore implements Store {
  private map = new Map<string, ChallengeRecord>();
  async get(id: string) {
    return this.map.get(id) ?? null;
  }
  async set(id: string, rec: ChallengeRecord) {
    this.map.set(id, { ...rec });
  }
  async del(id: string) {
    this.map.delete(id);
  }
}

/* ================= 挑战：生成与校验 ================= */

export interface CaptchaOptions {
  /** 两个加数范围（含端点），默认 3–19：一位到两位数，心算无压力 */
  operandMin?: number;
  operandMax?: number;
  /** 挑战有效期，默认 180 秒 */
  ttlMs?: number;
  /** 最多答错次数，默认 3 次后作废 */
  maxTries?: number;
  rng?: Rng;
  idGen?: () => string;
  now?: () => number;
}

export interface LayoutItem {
  s: string; // 精灵 id（不透明，与数值无关）
  x: number; // 在画布中的左偏移（px）
}

export interface CaptchaPayload {
  v: 1;
  id: string;
  expiresAt: number;
  width: number;
  height: number;
  baselineY: number;
  sprites: Record<string, string>; // id -> PNG data URL
  layoutA: LayoutItem[]; // 「X + 0」
  layoutB: LayoutItem[]; // 「0 + Y」
  timing: { holdMs: number; morphMs: number };
}

const CANVAS_W = 300;
const CANVAS_H = 110;
const BASELINE_Y = 18;
const ITEM_GAP = 6;

export async function createChallenge(
  store: Store,
  opts: CaptchaOptions = {},
): Promise<CaptchaPayload> {
  const rng = opts.rng ?? cryptoRng;
  const now = (opts.now ?? Date.now)();
  const ttlMs = opts.ttlMs ?? 180_000;
  const lo = opts.operandMin ?? 3;
  const hi = opts.operandMax ?? 19;

  const x = randInt(rng, lo, hi);
  const y = randInt(rng, lo, hi);

  // 精灵：X 的每一位、Y 的每一位各渲染一张（同数字不同图）；'+' 与 '0' 全程共用一张
  let seq = 0;
  const sprites: Record<string, string> = {};
  const addSprite = (ch: string): string => {
    const id = `g${seq++}`;
    sprites[id] = renderGlyph(ch, rng);
    return id;
  };
  const plusId = addSprite('+');
  const zeroId = addSprite('0');
  const xIds = String(x).split('').map(addSprite);
  const yIds = String(y).split('').map(addSprite);

  const layout = (ids: string[]): LayoutItem[] => {
    const totalW = ids.length * SPRITE_W + (ids.length - 1) * ITEM_GAP;
    let cx = Math.round((CANVAS_W - totalW) / 2);
    return ids.map((s) => {
      const item = { s, x: cx };
      cx += SPRITE_W + ITEM_GAP;
      return item;
    });
  };

  const payload: CaptchaPayload = {
    v: 1,
    id: (opts.idGen ?? randomUUID)(),
    expiresAt: now + ttlMs,
    width: CANVAS_W,
    height: CANVAS_H,
    baselineY: BASELINE_Y,
    sprites,
    layoutA: layout([...xIds, plusId, zeroId]),
    layoutB: layout([zeroId, plusId, ...yIds]),
    timing: { holdMs: 1600, morphMs: 1200 },
  };

  await store.set(
    payload.id,
    { answer: x + y, expiresAt: payload.expiresAt, triesLeft: opts.maxTries ?? 3 },
    ttlMs,
  );
  return payload;
}

export type VerifyResult =
  | { ok: true }
  | {
      ok: false;
      reason: 'not_found' | 'expired' | 'wrong' | 'exhausted' | 'bad_input';
      triesLeft?: number;
    };

export async function verifyChallenge(
  store: Store,
  id: string,
  answer: unknown,
  opts: { now?: () => number } = {},
): Promise<VerifyResult> {
  const now = (opts.now ?? Date.now)();
  const rec = await store.get(id);
  if (!rec) return { ok: false, reason: 'not_found' };
  if (now > rec.expiresAt) {
    await store.del(id);
    return { ok: false, reason: 'expired' };
  }
  const n =
    typeof answer === 'number'
      ? answer
      : typeof answer === 'string' && /^-?\d+$/.test(answer.trim())
        ? Number(answer.trim())
        : NaN;
  if (!Number.isInteger(n)) return { ok: false, reason: 'bad_input' };

  if (n === rec.answer) {
    await store.del(id); // 一次性：答对即焚
    return { ok: true };
  }
  rec.triesLeft -= 1;
  if (rec.triesLeft <= 0) {
    await store.del(id); // 错满作废，防穷举
    return { ok: false, reason: 'exhausted', triesLeft: 0 };
  }
  await store.set(id, rec, Math.max(0, rec.expiresAt - now));
  return { ok: false, reason: 'wrong', triesLeft: rec.triesLeft };
}

/* ================= Upstash 存储实现 ================= */
/* kv 与各函数文件里现有的 kv(...cmd) 同签名，命令数组走 Upstash REST */

export function upstashStore(
  kv: (...cmd: string[]) => Promise<string | number | null>,
): Store {
  const prefix = 'captcha:';
  return {
    async get(id: string) {
      const raw = await kv('GET', prefix + id);
      if (!raw) return null;
      try {
        return JSON.parse(String(raw)) as ChallengeRecord;
      } catch {
        return null;
      }
    },
    async set(id: string, rec: ChallengeRecord, ttlMs: number) {
      await kv(
        'SET',
        prefix + id,
        JSON.stringify(rec),
        'EX',
        String(Math.max(1, Math.ceil(ttlMs / 1000))),
      );
    },
    async del(id: string) {
      await kv('DEL', prefix + id);
    },
  };
}
