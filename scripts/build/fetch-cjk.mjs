/**
 * 按站内实际用字生成中文字体子集（Noto Serif SC / Noto Sans SC）。
 * 只包含 src/ 下出现过的字符，文件通常在 60-200KB。
 * ⚠ 改了中文文案后需重跑：node scripts/fetch-cjk.mjs
 */
import { readdirSync, readFileSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, extname } from 'node:path';

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

const walk = (dir, out = []) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (['.astro', '.ts', '.md', '.html'].includes(extname(p))) out.push(p);
  }
  return out;
};

const files = [...walk('src'), ...walk('public')].filter((f) => !f.includes('fonts'));
const chars = new Set();
for (const f of files) {
  const text = readFileSync(f, 'utf8');
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    // 中文、中文标点、全角符号
    if (cp > 0x2e7f && cp < 0x10000) chars.add(ch);
  }
}
// 补常用标点
'，。、；：？！“”‘’（）《》—…·'.split('').forEach((c) => chars.add(c));

const list = [...chars].join('');
console.log('字符数：', chars.size);

mkdirSync('public/fonts', { recursive: true });

const targets = [
  { family: 'Noto Serif SC', spec: 'Noto+Serif+SC:wght@400', slug: 'noto-serif-sc-400' },
  { family: 'Noto Sans SC', spec: 'Noto+Sans+SC:wght@400', slug: 'noto-sans-sc-400' },
];

let out = '\n/* ---- 中文子集 ---- */\n';
for (const t of targets) {
  const url = `https://fonts.googleapis.com/css2?family=${t.spec}&text=${encodeURIComponent(list)}&display=swap`;
  const css = await fetch(url, { headers: { 'User-Agent': UA } }).then((r) => r.text());
  const src = css.match(/url\((https:[^)]+)\)/)?.[1];
  if (!src) {
    console.warn('未取到字体：', t.family);
    continue;
  }
  const buf = Buffer.from(await fetch(src).then((r) => r.arrayBuffer()));
  writeFileSync(`public/fonts/${t.slug}.woff2`, buf);
  out += `@font-face{font-family:'${t.family}';font-style:normal;font-weight:400;font-display:swap;src:url('/fonts/${t.slug}.woff2') format('woff2');}\n`;
  console.log('→', t.slug, (buf.length / 1024).toFixed(0) + 'KB');
}

writeFileSync('src/styles/fonts-cjk.css', out.trim() + '\n', 'utf8');
console.log('ok: src/styles/fonts-cjk.css');
