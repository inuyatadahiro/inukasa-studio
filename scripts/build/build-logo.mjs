import { chromium } from 'playwright';
import potrace from 'potrace';
import { promisify } from 'node:util';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';

const trace = promisify(potrace.trace);
mkdirSync('work/png', { recursive: true });
mkdirSync('work/svg', { recursive: true });
mkdirSync('work/brand', { recursive: true });

/** 需要哪些字形就传哪些，缺的自动 PNG→SVG */
async function ensureSvg(files) {
  const need = files.filter((f) => !existsSync(`work/svg/${f}.svg`));
  if (need.length) {
    const b = await chromium.launch();
    const p = await b.newPage();
    await p.goto('http://localhost:4321/to-png.html', { waitUntil: 'networkidle' });
    const res = await p.evaluate((list) => window.exportPngs(list), need);
    for (const [name, v] of Object.entries(res)) {
      writeFileSync(`work/png/${name}.png`, Buffer.from(v.data.split(',')[1], 'base64'));
    }
    await b.close();
    for (const n of need) {
      const svg = await trace(`work/png/${n}.png`, {
        threshold: 185, turdSize: 1.5, alphaMax: 1.0, optTolerance: 0.25,
        color: '#ffffff', background: '#000000',
      });
      writeFileSync(`work/svg/${n}.svg`, svg);
    }
  }
}

function compose(names, cfg, gap = 3, outName = 'logo') {
  const items = names.map((n) => {
    const svg = readFileSync(`work/svg/${n}.svg`, 'utf8');
    const vb = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).slice(1).map(Number);
    const d = svg.match(/<path[^>]*\sd="([^"]+)"/)[1];
    return { n, w: vb[0], h: vb[1], d };
  });
  const H = 124;
  let x = 10;
  const parts = [];
  for (const it of items) {
    const c = cfg[it.n] || { h: 100, dy: 0 };
    const s = c.h / it.h;
    const ty = 112 - c.h + (c.dy ?? 0);
    parts.push(`<g transform="translate(${x.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(4)})"><path d="${it.d}"/></g>`);
    x += it.w * s + (c.gap ?? gap);
  }
  const W = x - gap + 10;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W.toFixed(1)} ${H}" width="${(W * 2).toFixed(0)}" height="${(H * 2).toFixed(0)}" fill="#16150f" fill-rule="nonzero">\n${parts.join('\n')}\n</svg>`;
  writeFileSync(`work/brand/${outName}.svg`, svg);
  return { W, H };
}

const variants = [
  ['da-26', { 'da-26': { h: 99, dy: 1, gap: 16 }, 'yuan-6': { h: 97, gap: 4 }, 'zhi-5': { h: 108, dy: 2, gap: 4 }, 'xia-5': { h: 103, dy: -1 } }],
  ['da-7',  { 'da-7':  { h: 96, dy: 0, gap: 16 }, 'yuan-6': { h: 97, gap: 4 }, 'zhi-5': { h: 108, dy: 2, gap: 4 }, 'xia-5': { h: 103, dy: -1 } }],
  ['da-20', { 'da-20': { h: 98, dy: 1, gap: 16 }, 'yuan-6': { h: 97, gap: 4 }, 'zhi-5': { h: 108, dy: 2, gap: 4 }, 'xia-5': { h: 103, dy: -1 } }],
  ['da-25', { 'da-25': { h: 102, dy: 2, gap: 16 }, 'yuan-6': { h: 97, gap: 4 }, 'zhi-5': { h: 108, dy: 2, gap: 4 }, 'xia-5': { h: 103, dy: -1 } }],
  ['da-28', { 'da-28': { h: 100, dy: 1, gap: 16 }, 'yuan-6': { h: 97, gap: 4 }, 'zhi-5': { h: 108, dy: 2, gap: 4 }, 'xia-5': { h: 103, dy: -1 } }],
  ['da-1',  { 'da-1':  { h: 92, dy: 0, gap: 16 }, 'yuan-6': { h: 97, gap: 4 }, 'zhi-5': { h: 108, dy: 2, gap: 4 }, 'xia-5': { h: 103, dy: -1 } }],
];

await ensureSvg(variants.map(([d]) => d));
for (const [d, cfg] of variants) {
  const r = compose([d, 'yuan-6', 'zhi-5', 'xia-5'], cfg, 3, `var-${d}`);
  console.log(d, '→', r.W.toFixed(0) + 'x' + r.H);
}
