import { readFileSync, writeFileSync } from 'node:fs';

const names = ['da-26', 'yuan-6', 'zhi-5', 'xia-5'];
// 视觉高度 + 纵向微调（相对底线的偏移，正=下移）
const cfg = {
  'da-26':   { h: 99,  dy:  1 },
  'yuan-6':  { h: 97,  dy:  0 },
  'zhi-5':   { h: 108, dy:  2 },
  'xia-5':   { h: 103, dy: -1 },
};
const gap = 3;
const MARGIN_X = 10, MARGIN_Y = 12;

const items = names.map((n) => {
  const svg = readFileSync(`work/svg/${n}.svg`, 'utf8');
  const vb = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).slice(1).map(Number);
  const d = svg.match(/<path[^>]*\sd="([^"]+)"/)[1];
  return { n, w: vb[0], h: vb[1], d };
});

const H = 100 + MARGIN_Y * 2;
let x = MARGIN_X;
const parts = [];
for (const it of items) {
  const c = cfg[it.n];
  const s = c.h / it.h;
  const w = it.w * s;
  const ty = H - MARGIN_Y - c.h + c.dy;
  parts.push(`<g transform="translate(${x.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(4)})"><path d="${it.d}"/></g>`);
  x += w + gap;
}
const W = x - gap + MARGIN_X;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W.toFixed(1)} ${H}" fill="#16150f" fill-rule="nonzero">
${parts.join('\n')}
</svg>`;
writeFileSync('work/logo-h-tight.svg', svg);
console.log('W×H =', W.toFixed(1), H.toFixed(1));
