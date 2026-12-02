/**
 * 把 Google Fonts 的 latin 子集下载到本地，生成 @font-face。
 * 目的：消除外部请求延迟（实测 4s+），保证首屏排版不闪。
 * 运行：node scripts/fetch-fonts.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs';

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

const families = [
  'Instrument+Serif:ital@0;1',
  'Inter:wght@300;400;500',
  'IBM+Plex+Mono:wght@400;500',
];

const url = `https://fonts.googleapis.com/css2?${families
  .map((f) => 'family=' + f)
  .join('&')}&display=swap`;

const css = await fetch(url, { headers: { 'User-Agent': UA } }).then((r) => r.text());

// 按 @font-face 块切分，只保留 latin（不含 latin-ext / cyrillic 等）
const blocks = css.split('@font-face').slice(1).map((b) => b.split('}')[0] + '}');
const latin = blocks.filter(
  (b) => b.includes('unicode-range') && b.includes('U+0000-00FF')
);

mkdirSync('public/fonts', { recursive: true });
let out = '/* 自动生成，勿手改。见 scripts/fetch-fonts.mjs */\n';

for (const [i, block] of latin.entries()) {
  const src = block.match(/url\((https:[^)]+)\)/)?.[1];
  if (!src) continue;
  const family = block.match(/font-family:\s*'([^']+)'/)?.[1] ?? 'font';
  const style = block.match(/font-style:\s*(\w+)/)?.[1] ?? 'normal';
  const weight = block.match(/font-weight:\s*(\d+)/)?.[1] ?? '400';
  const file = `${family.toLowerCase().replace(/\s+/g, '-')}-${weight}-${style}.woff2`;

  const buf = Buffer.from(await fetch(src).then((r) => r.arrayBuffer()));
  writeFileSync(`public/fonts/${file}`, buf);

  out += `@font-face{font-family:'${family}';font-style:${style};font-weight:${weight};font-display:swap;src:url('/fonts/${file}') format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}\n`;
  console.log('→', file, (buf.length / 1024).toFixed(0) + 'KB');
}

writeFileSync('src/styles/fonts.css', out, 'utf8');
console.log('ok: src/styles/fonts.css');
