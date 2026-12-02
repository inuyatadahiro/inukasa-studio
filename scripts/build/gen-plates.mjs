/**
 * 生成 6 张统一风格的抽象"版画"。
 * 风格锁定：纸底 + 墨色几何 + 单一朱砂标记 + 细线 + 噪点。
 * 运行：node scripts/gen-plates.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs';

const PAPER = '#efece5';
const PAPER_DEEP = '#e2ded4';
const INK = '#191811';
const ACCENT = '#a8392a';

const NOISE = `<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="4"/><feColorMatrix type="saturate" values="0"/></filter>`;

const wrap = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
<defs>${NOISE}</defs>
<rect width="${w}" height="${h}" fill="${PAPER}"/>
${body}
<rect width="${w}" height="${h}" filter="url(#grain)" opacity="0.07" style="mix-blend-mode:multiply"/>
</svg>`;

/** 细线网格 */
const grid = (w, h, step, opacity = 0.1) => {
  let s = `<g stroke="${INK}" stroke-width="1" opacity="${opacity}">`;
  for (let x = step; x < w; x += step) s += `<line x1="${x}" y1="0" x2="${x}" y2="${h}"/>`;
  for (let y = step; y < h; y += step) s += `<line x1="0" y1="${y}" x2="${w}" y2="${y}"/>`;
  return s + '</g>';
};

const plates = {
  // 01 长夜档案馆：竖向黑带 + 月
  'plate-01': () =>
    wrap(
      900,
      1200,
      `${grid(900, 1200, 75, 0.07)}
       <rect x="180" y="0" width="240" height="1200" fill="${INK}"/>
       <circle cx="300" cy="380" r="150" fill="${PAPER_DEEP}"/>
       <circle cx="300" cy="380" r="96" fill="none" stroke="${PAPER}" stroke-width="1.5"/>
       <line x1="0" y1="960" x2="900" y2="960" stroke="${INK}" stroke-width="1" opacity="0.5"/>
       <circle cx="720" cy="880" r="9" fill="${ACCENT}"/>
       <text x="720" y="1120" font-family="Georgia,serif" font-size="220" fill="${INK}" opacity="0.06">01</text>`
    ),

  // 02 混叠谱：密条纹 + 折叠切线
  'plate-02': () => {
    let stripes = `<g>`;
    for (let i = 0; i < 46; i++) {
      const x = 60 + i * 28;
      const hh = i % 5 === 0 ? 900 : 420;
      stripes += `<rect x="${x}" y="${(900 - hh) / 2}" width="9" height="${hh}" fill="${INK}" opacity="${i % 3 === 0 ? 0.85 : 0.22}"/>`;
    }
    stripes += `</g>`;
    return wrap(
      1400,
      900,
      `${stripes}
       <path d="M0 620 L1400 300" stroke="${PAPER}" stroke-width="26" opacity="0.95"/>
       <path d="M0 620 L1400 300" stroke="${ACCENT}" stroke-width="1.5"/>
       <text x="1180" y="120" font-family="Georgia,serif" font-size="150" fill="${INK}" opacity="0.1">02</text>`
    );
  },

  // 03 纸机关：折面多边形
  'plate-03': () => {
    const cx = 550,
      cy = 550,
      r = 330;
    const pts = Array.from({ length: 8 }, (_, i) => {
      const a = (Math.PI * 2 * i) / 8 - Math.PI / 8;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    });
    const poly = pts.map((p) => p.join(',')).join(' ');
    let folds = '';
    pts.forEach((p, i) => {
      folds += `<path d="M${cx} ${cy} L${p[0]} ${p[1]}" stroke="${INK}" stroke-width="1" opacity="0.28"/>`;
      folds += `<polygon points="${cx},${cy} ${p[0]},${p[1]} ${pts[(i + 1) % 8][0]},${pts[(i + 1) % 8][1]}" fill="${i % 2 ? INK : '#d9d4c6'}" opacity="${i % 2 ? 0.08 : 0.9}"/>`;
    });
    return wrap(
      1100,
      1100,
      `${grid(1100, 1100, 110, 0.06)}
       <polygon points="${poly}" fill="none" stroke="${INK}" stroke-width="1.5"/>
       ${folds}
       <circle cx="${cx}" cy="${cy}" r="7" fill="${ACCENT}"/>
       <text x="60" y="1040" font-family="Georgia,serif" font-size="150" fill="${INK}" opacity="0.08">03</text>`
    );
  },

  // 04 墨线制图：同心等高线
  'plate-04': () => {
    let rings = '';
    for (let i = 1; i <= 14; i++) {
      rings += `<ellipse cx="520" cy="470" rx="${i * 40}" ry="${i * 30}" fill="none" stroke="${INK}" stroke-width="${i % 4 === 0 ? 1.4 : 0.7}" opacity="${0.5 - i * 0.022}"/>`;
    }
    return wrap(
      1400,
      900,
      `${grid(1400, 900, 50, 0.05)}
       ${rings}
       <line x1="520" y1="470" x2="1330" y2="180" stroke="${INK}" stroke-width="1" opacity="0.5"/>
       <circle cx="1330" cy="180" r="8" fill="${ACCENT}"/>
       <text x="60" y="120" font-family="Georgia,serif" font-size="130" fill="${INK}" opacity="0.09">04</text>`
    );
  },

  // 05 静默带：横向长条 + 中断
  'plate-05': () => {
    let bars = '';
    const rows = [180, 380, 580, 780, 980];
    rows.forEach((y, i) => {
      const x2 = i === 2 ? 420 : 840;
      bars += `<rect x="60" y="${y}" width="${x2 - 60}" height="${38 + i * 6}" fill="${INK}" opacity="${0.9 - i * 0.14}"/>`;
    });
    return wrap(
      900,
      1200,
      `${bars}
       <g stroke="${ACCENT}" stroke-width="1.5"><line x1="60" y1="599" x2="840" y2="599"/></g>
       <circle cx="420" cy="599" r="6" fill="${ACCENT}"/>
       <text x="620" y="1140" font-family="Georgia,serif" font-size="180" fill="${INK}" opacity="0.07">05</text>`
    );
  },

  // 06 小图集：点阵 + 单页框
  'plate-06': () => {
    let dots = '';
    for (let y = 80; y < 1020; y += 60)
      for (let x = 80; x < 1020; x += 60)
        dots += `<circle cx="${x}" cy="${y}" r="${(x + y) % 180 === 0 ? 3.5 : 1.4}" fill="${INK}" opacity="${(x + y) % 180 === 0 ? 0.7 : 0.28}"/>`;
    return wrap(
      1100,
      1100,
      `${dots}
       <rect x="300" y="250" width="500" height="600" fill="${PAPER}" stroke="${INK}" stroke-width="1.2"/>
       <line x1="300" y1="330" x2="800" y2="330" stroke="${INK}" stroke-width="1"/>
       <rect x="300" y="250" width="500" height="80" fill="${INK}"/>
       <circle cx="740" cy="780" r="26" fill="${ACCENT}"/>
       <text x="330" y="470" font-family="Georgia,serif" font-size="60" fill="${INK}" opacity="0.55">ATLAS</text>`
    );
  },
};

mkdirSync('public/images', { recursive: true });
for (const [name, fn] of Object.entries(plates)) {
  writeFileSync(`public/images/${name}.svg`, fn(), 'utf8');
  console.log('→', name + '.svg');
}
