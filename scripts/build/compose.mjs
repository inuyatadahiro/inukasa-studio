import { readFileSync, writeFileSync } from 'node:fs';

const names = ['da-26', 'yuan-6', 'zhi-5', 'xia-5'];
// 每个字的相对视觉高度（先都用 100，后续按需微调）
const scaleH = { 'da-26': 104, 'yuan-6': 100, 'zhi-5': 96, 'xia-5': 104 };
const gap = 10;
const MARGIN = 14;

const items = names.map((n) => {
  const svg = readFileSync(`work/svg/${n}.svg`, 'utf8');
  const vb = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).slice(1).map(Number);
  const d = svg.match(/<path[^>]*\sd="([^"]+)"/)[1];
  return { n, w: vb[0], h: vb[1], d };
});

const H = 100 + MARGIN * 2;
let x = MARGIN;
const parts = [];
for (const it of items) {
  const h = scaleH[it.n];
  const s = h / it.h;
  const w = it.w * s;
  const ty = H - MARGIN - h; // 底对齐
  parts.push(`<g transform="translate(${x.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(4)})"><path d="${it.d}"/></g>`);
  x += w + gap;
}
const W = x - gap + MARGIN;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W.toFixed(1)} ${H}" width="${(W * 3).toFixed(0)}" height="${(H * 3).toFixed(0)}" fill="#16150f" fill-rule="nonzero">
${parts.join('\n')}
</svg>`;
writeFileSync('work/logo-horizontal.svg', svg);
console.log('W×H =', W.toFixed(1), H.toFixed(1));
