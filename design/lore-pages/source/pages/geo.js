/* 地理页：伊津地区（精简去重、物产回归平原风物、清晰留白）。 */
(function (LORE) {
  'use strict';
  const { esc } = LORE;
  const W = 800, H = 520, CX = 400, CY = 262;

  const DATA = {
    name: '伊津地区',
    kana: 'いづちく',
    epithet: '东之国四季如春的平原与锻造之乡',
    heroImage: 'assets/izu-plain.jpg',
    intro: '伊津地区是东之国境内一片四季如春的开阔平原，竹林与松树终年苍翠，总人口约 4,000 人。此地盛产刀匠与金属冶炼，民俗信仰火神，建有火光尊神庙与大御炎灮尊神社。',
    facts: [
      ['所属', '东之国'],
      ['地貌气候', '平原 · 四季如春'],
      ['人口', '约 4,000 人'],
      ['信仰', '火神']
    ],
    borders: [
      ['北', '奈斐地区、河内地区', '穿过奈斐地区即肥浓地区'],
      ['东', '因波河', '过河即东之国浅草的京都区'],
      ['西', '西之国', '两地民众常有贸易往来'],
      ['南', '伊津山脉', '穿过山脉即南之国筱篁林']
    ],
    regions: [
      { id: 'plain', name: '北部平原', terrain: 'farm', at: [400, 128], elev: [28, 65],
        summary: '开阔的平原农地，盛产瓜果时蔬，北接奈斐与河内地区。',
        notes: [['接壤', '奈斐地区 · 河内地区'], ['物产', '瓜果、葫芦、时蔬']],
        features: [{ name: '奈斐界道', desc: '穿过奈斐即肥浓地区。', dx: -48, dy: -22 }, { name: '河内界口', desc: '东北通往河内地区。', dx: 64, dy: -16 }] },
      { id: 'smith', name: '刀匠聚落', terrain: 'city', at: [404, 258], elev: [35, 78],
        summary: '作坊散落林间，以金属冶炼与打刀技艺闻名，建有火光尊神庙与大御炎灮尊神社。',
        notes: [['代表人物', '刀匠 千治'], ['信仰', '火光尊神庙 · 大御炎灮尊神社']],
        features: [{ name: '千治锻坊', desc: '刀匠千治的锻造作坊。', dx: -30, dy: -16 }, { name: '火光尊神庙', desc: '火神信仰庙宇。', dx: 46, dy: -12 }, { name: '大御炎灮尊神社', desc: '供奉大御炎灮尊。', dx: 8, dy: 40 }] },
      { id: 'bamboo', name: '西境竹松', terrain: 'forest', at: [204, 258], elev: [40, 120],
        summary: '终年苍翠的竹林与松林，西侧与西之国相连，民众常经此往来贸易。',
        notes: [['接壤', '西之国'], ['林产', '竹材、松木、火炭']],
        features: [{ name: '西境商道', desc: '通往西之国的贸易通道。', dx: -44, dy: 12 }, { name: '炭窑', desc: '烧制冶炼用火炭。', dx: 42, dy: -22 }] },
      { id: 'inba', name: '因波河', terrain: 'lake', at: [604, 258], elev: [8, 26], elevLabel: '水深',
        summary: '伊津东界，跨过因波河便是东之国浅草的京都区。',
        notes: [['对岸', '东之国浅草 · 京都区'], ['通行', '渡船与木桥']],
        features: [{ name: '因波河渡口', desc: '跨河通往浅草京都区。', dx: 18, dy: -8 }] },
      { id: 'izuyama', name: '伊津山脉', terrain: 'mountain', at: [400, 392], elev: [180, 760],
        summary: '南面环绕的绵延山脉，穿过伊津山脉即与南之国筱篁林接壤。',
        notes: [['山后', '南之国筱篁林'], ['植被', '松竹混生']],
        features: [{ name: '南岭山口', desc: '通往南之国筱篁林。', dx: 0, dy: -12 }] }
    ],
    faith: [
      { name: '火光尊神庙', desc: '伊津地区供奉火神的神庙，当地刀匠与居民的重要祭祀场所。' },
      { name: '大御炎灮尊神社', desc: '供奉火神大御炎灮尊的神社，与火光尊神庙同为当地火神信仰的中心。' }
    ],
    specialties: [
      ['葫芦与瓜果', '平原四季如春、水土温和，适合种植葫芦与各类时令瓜果蔬菜。'],
      ['松木与竹材', '境内常见竹林与松树，是建筑、器具与日常用材的重要来源。'],
      ['冶炼火炭', '以本地松木与竹材烧制的优质火炭，常年供应锻造与金属冶炼作坊。'],
      ['冶炼生铁', '金属冶炼是伊津的支柱产业，也为各地刀匠提供基础铁料。']
    ],
    people: [
      ['千治', '东之国铁匠', '居住于伊津地区的刀匠，曾锻造忠孝的佩刀「伊那正铭」。']
    ],
    climate: {
      temp: [12, 13, 16, 18, 21, 22, 23, 23, 21, 19, 16, 13],
      rain: [55, 62, 78, 92, 110, 128, 118, 102, 88, 72, 60, 52],
      good: [[1, 12]],
      note: '一年四季如春，气温温和，无酷暑严寒，竹林与松树终年苍翠。'
    },
    links: [
      ['人物 / 器物', ['千治', '伊那真炎 / 伊那正铭']],
      ['东之国境内', ['浅草 · 京都区', '因波河', '奈斐地区', '河内地区', '肥浓地区']],
      ['周边接壤', ['西之国', '伊津山脉', '南之国筱篁林']]
    ]
  };

  /* ---------- 绘图工具 ---------- */
  const TERRAIN = { mountain: ['山岳地带', '#DDD0A6'], forest: ['竹松林带', '#C9D3A0'], lake: ['界河渡口', '#9DBFD0'], city: ['锻造聚落', '#E9DDB6'], farm: ['开阔平原', '#E6DFA9'] };
  const INK = '#5B4A2A';
  const f = n => +(+n).toFixed(1);
  const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const inPoly = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) c = !c; } return c; };
  const clipHalf = (poly, a, b, c) => { const out = []; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], dp = a * p[0] + b * p[1] - c, dq = a * q[0] + b * q[1] - c; if (dp <= 0) out.push(p); if ((dp < 0 && dq > 0) || (dp > 0 && dq < 0)) { const t = dp / (dp - dq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } return out; };
  const pathOf = poly => 'M' + poly.map(p => f(p[0]) + ' ' + f(p[1])).join('L') + 'Z';
  const bbox = poly => poly.reduce((b, p) => [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])], [1e9, 1e9, -1e9, -1e9]);

  function buildMap(d) {
    const rand = rng(19), p1 = rand() * 6, p2 = rand() * 6, p3 = rand() * 6;
    const rad = th => 1 + .1 * Math.sin(2 * th + p1) + .06 * Math.sin(3 * th + p2) + .04 * Math.sin(5 * th + p3);
    const inside = (x, y, k) => { const dx = (x - CX) / 292, dy = (y - CY) / 184; return Math.hypot(dx, dy) < rad(Math.atan2(dy, dx)) * k; };
    const land = k => { let s = ''; for (let i = 0; i < 90; i++) { const th = i / 90 * Math.PI * 2, r = rad(th) * k; s += (i ? 'L' : 'M') + f(CX + Math.cos(th) * 292 * r) + ' ' + f(CY + Math.sin(th) * 184 * r); } return s + 'Z'; };
    const seeds = d.regions.map(r => r.at);
    const cells = d.regions.map((r, i) => {
      let poly = [[-100, -100], [900, -100], [900, 620], [-100, 620]];
      seeds.forEach((s, j) => { if (j === i) return; const a = 2 * (s[0] - r.at[0]), b = 2 * (s[1] - r.at[1]), c = s[0] * s[0] + s[1] * s[1] - r.at[0] * r.at[0] - r.at[1] * r.at[1]; poly = clipHalf(poly, a, b, c); });
      let vis = poly; [[-1, 0, -60], [1, 0, 740], [0, -1, -50], [0, 1, 480]].forEach(([a, b, c]) => { vis = clipHalf(vis, a, b, c); });
      const bb = bbox(vis), bw = bb[2] - bb[0], bh = bb[3] - bb[1];
      r.c = [(bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2];
      r.k = Math.max(1.8, Math.min(3.1, Math.min(W / bw, H / bh) * .78));
      return poly;
    });
    const sample = (poly, n, minD, rnd) => { const bb = bbox(poly), pts = []; let t = 0; while (pts.length < n && t++ < n * 70) { const x = bb[0] + rnd() * (bb[2] - bb[0]), y = bb[1] + rnd() * (bb[3] - bb[1]); if (!inPoly([x, y], poly) || !inside(x, y, .94)) continue; if (pts.every(q => Math.hypot(q[0] - x, q[1] - y) >= minD)) pts.push([x, y]); } return pts.sort((a, b) => a[1] - b[1]); };
    const G = {
      mountain: (x, y, s) => `<path d="M${f(x - s)} ${f(y + s * .7)}L${f(x)} ${f(y - s)}L${f(x + s)} ${f(y + s * .7)}Z" fill="#D2C393" stroke="${INK}" stroke-width=".8" stroke-linejoin="round"/><path d="M${f(x)} ${f(y - s)}L${f(x + s)} ${f(y + s * .7)}L${f(x + s * .12)} ${f(y + s * .7)}Z" fill="${INK}" opacity=".2"/>`,
      forest: (x, y, s) => `<path d="M${f(x)} ${f(y - s)}L${f(x + s * .6)} ${f(y + s * .05)}L${f(x - s * .6)} ${f(y + s * .05)}ZM${f(x)} ${f(y - s * .4)}L${f(x + s * .78)} ${f(y + s * .7)}L${f(x - s * .78)} ${f(y + s * .7)}Z" fill="#5F8F5A" stroke="#3E6440" stroke-width=".5"/><rect x="${f(x - .7)}" y="${f(y + s * .7)}" width="1.4" height="${f(s * .3)}" fill="#6B4A2A"/>`,
      lake: (x, y, s) => `<path d="M${f(x - s)} ${f(y)}q${f(s / 2)} ${f(-s * .5)} ${f(s)} 0t${f(s)} 0" stroke="#fff" stroke-opacity=".7" stroke-width=".9" fill="none" stroke-linecap="round"/>`,
      city: (x, y) => `<path d="M${f(x)} ${f(y)}l3 -4M${f(x)} ${f(y)}l-3 -4" stroke="#8AA062" stroke-width=".9" stroke-linecap="round"/>`,
      farm: (x, y, s) => `<rect x="${f(x)}" y="${f(y)}" width="${f(s * 2.4)}" height="${f(s * 1.4)}" fill="${(x * 7 + y) % 3 < 1 ? '#CFC46E' : '#B9C77C'}" stroke="#8C8A4A" stroke-width=".45" opacity=".88"/>`
    };
    const COUNT = { mountain: [30, 19], forest: [68, 10], lake: [38, 24], city: [48, 12], farm: [26, 22] };
    const SIZE = { mountain: () => 11 + rand() * 8, forest: () => 5 + rand() * 3, lake: () => 5 + rand() * 3, city: () => 0, farm: () => 5 + rand() * 4 };

    let svg = `<defs><clipPath id="isl"><path d="${land(1)}"/></clipPath>
      <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D7DFE3"/><stop offset="1" stop-color="#C0CDD4"/></linearGradient></defs>`;
    let world = `<path d="${land(1.04)}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="6"/><path d="${land(1)}" fill="#E7DCB5" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`;
    let inner = '';
    d.regions.forEach((r, i) => { inner += `<path class="cell" tabindex="0" role="button" aria-label="${esc(r.name)}" data-id="${r.id}" d="${pathOf(cells[i])}" fill="${TERRAIN[r.terrain][1]}"/>`; });
    d.regions.forEach((r, i) => {
      const rr = rng(hash(r.id) + 19), [n, md] = COUNT[r.terrain];
      let gl = '';
      if (r.terrain === 'city') {
        sample(cells[i], n, md, rr).forEach(([x, y]) => { gl += G.city(x, y); });
        const [cx, cy] = r.at;
        gl += `<rect x="${cx - 18}" y="${cy - 12}" width="36" height="22" fill="#E9DDB6" stroke="${INK}" stroke-width="1.1"/><path d="M${cx - 22} ${cy - 12}L${cx} ${cy - 24}L${cx + 22} ${cy - 12}Z" fill="#B34A3C" stroke="${INK}" stroke-width="1"/>`;
        [[-30, 8], [28, 6], [-26, -8], [26, -9]].forEach(([dx, dy]) => { gl += `<rect x="${cx + dx - 5}" y="${cy + dy - 4}" width="10" height="7" fill="#D9C9A0" stroke="${INK}" stroke-width=".7"/>`; });
      } else {
        sample(cells[i], n, md, rr).forEach(([x, y]) => { gl += G[r.terrain](x, y, SIZE[r.terrain]()); });
      }
      inner += `<g class="gl" data-id="${r.id}" pointer-events="none">${gl}</g>`;
    });
    d.regions.forEach((r, i) => {
      let ct = '';
      [.78, .54, .3].forEach((k, j) => { const p = cells[i].map(([x, y]) => [r.at[0] + (x - r.at[0]) * k, r.at[1] + (y - r.at[1]) * k]); ct += `<path class="ct" style="transition-delay:${.45 + j * .18}s" d="${pathOf(p)}"/>`; });
      if (r.terrain === 'mountain') { const [x, y] = r.at; ct += `<path class="ridge" pathLength="1" d="M${x - 92} ${y + 24}Q${x - 44} ${y - 8} ${x} ${y - 14}T${x + 92} ${y + 18}"/>`; }
      inner += `<g class="cg" data-id="${r.id}" pointer-events="none">${ct}</g>`;
    });
    d.regions.forEach((r, i) => { inner += `<path class="cb" d="${pathOf(cells[i])}" pointer-events="none"/>`; });
    d.regions.forEach(r => { inner += `<text class="rl" data-id="${r.id}" x="${r.at[0]}" y="${r.at[1] + (r.terrain === 'city' ? 38 : 4)}" text-anchor="middle">${esc(r.name)}</text>`; });
    world += `<g clip-path="url(#isl)">${inner}</g><path d="${land(1)}" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" pointer-events="none"/>`;
    const deco = `<g pointer-events="none"><g transform="translate(742 468)"><circle r="20" fill="#F3EBD3" fill-opacity=".9" stroke="${INK}" stroke-width="1"/><path d="M0 -15L4.5 0L0 15L-4.5 0Z" fill="#B0432F"/><path d="M-15 0L0 -3.5L15 0L0 3.5Z" fill="${INK}" opacity=".6"/><text y="-24" text-anchor="middle" font-size="10" fill="${INK}" font-family="sans-serif">北</text></g></g>`;
    return `<svg class="mapsvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(d.name)}地图">${svg}<rect width="${W}" height="${H}" fill="url(#sea)"/><g class="world" id="world">${world}</g>${deco}</svg>`;
  }

  function profile(r) {
    const rand = rng(hash(r.id) + 3), N = 30, Wd = 300, Hd = 86, knots = Array.from({ length: 7 }, () => rand());
    const val = i => { const t = i / (N - 1) * 6, a = Math.floor(t), b = Math.min(6, a + 1), u = t - a, s = u * u * (3 - 2 * u); return knots[a] * (1 - s) + knots[b] * s; };
    const pts = [];
    for (let i = 0; i < N; i++) {
      let v = val(i);
      if (r.terrain === 'mountain') v = Math.pow(v, 1.45) * .92 + .06; else if (r.terrain === 'lake') v = Math.pow(Math.sin(Math.PI * i / (N - 1)), .8) * (.8 + .18 * v); else v = .22 + v * .3;
      pts.push([i * Wd / (N - 1), r.terrain === 'lake' ? 10 + v * (Hd - 20) : Hd - 8 - v * (Hd - 20)]);
    }
    const line = 'M' + pts.map(p => f(p[0]) + ' ' + f(p[1])).join('L');
    const base = r.terrain === 'lake' ? 10 : Hd - 8;
    const area = line + `L${Wd} ${base}L0 ${base}Z`;
    const lab = r.elevLabel || '海拔', [lo, hi] = r.elev;
    return `<svg viewBox="0 0 ${Wd} ${Hd + 4}" class="prof" role="img" aria-label="${esc(r.name)}${lab}剖面"><path class="pa" d="${area}"/><path class="pl" pathLength="1" d="${line}"/><path d="M0 ${base}H${Wd}" stroke="${INK}" stroke-opacity=".35" stroke-dasharray="3 4"/></svg>
      <div class="plab"><span>${lab} ${lo} m</span><span>${hi}${r.terrain === 'lake' ? ' m 最深' : ' m 最高'}</span></div>`;
  }

  const MONTH = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
  function climate(c) {
    const Wd = 520, Hd = 216, L = 36, R = 12, T = 14, B = 30, pw = Wd - L - R, ph = Hd - T - B, bw = pw / 12;
    const ty = v => T + ph - v / 35 * ph, ry = v => T + ph - v / 180 * ph;
    let s = '';
    [0, 10, 20, 30].forEach(v => { s += `<path d="M${L} ${ty(v)}H${Wd - R}" stroke="var(--line)" stroke-dasharray="${v === 0 ? '' : '3 4'}"/><text x="${L - 6}" y="${ty(v) + 4}" text-anchor="end" font-size="11" fill="var(--muted)">${v}°</text>`; });
    c.rain.forEach((v, i) => { s += `<rect class="cl-bar" style="--i:${i}" x="${L + i * bw + bw * .22}" y="${ry(v)}" width="${bw * .56}" height="${T + ph - ry(v)}" fill="var(--r-B)" opacity=".32"/>`; });
    s += `<path class="cl-line" pathLength="1" d="${c.temp.map((v, i) => (i ? 'L' : 'M') + (L + i * bw + bw / 2) + ' ' + ty(v)).join('')}" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linejoin="round"/>`;
    c.temp.forEach((v, i) => { s += `<circle class="cl-dot" style="--i:${i}" cx="${L + i * bw + bw / 2}" cy="${ty(v)}" r="3.2" fill="var(--surface)" stroke="var(--accent)" stroke-width="2"><title>${i + 1} 月 ${v}°C</title></circle>`; });
    MONTH.forEach((m, i) => { s += `<text x="${L + i * bw + bw / 2}" y="${Hd - 10}" text-anchor="middle" font-size="11" fill="var(--muted)">${m}月</text>`; });
    return `<svg viewBox="0 0 ${Wd} ${Hd}" style="width:100%;height:auto;overflow:visible" role="img" aria-label="全年气温与降水">${s}</svg>`;
  }

  function html(d) {
    return `
    <div class="gw">
      ${LORE.crumb(['设定集', '地理', d.name])}

      <header class="g-hero">
        <div class="g-head">
          <h1 class="g-title">${esc(d.name)}</h1>
          <span class="g-kana">${esc(d.kana)}</span>
          <p class="g-epi">${esc(d.epithet)}</p>
        </div>

        ${d.heroImage ? `<figure class="g-fig"><div class="gleam" aria-hidden="true"></div><img src="${d.heroImage}" alt="${esc(d.name)}全景"></figure>` : ''}

        <p class="g-intro">${esc(d.intro)}</p>

        <dl class="g-facts">${d.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      </header>

      ${LORE.sec('map', '地理与四境', '点击地图区域可拉近查看', `
        <div class="gmap">
          <div class="mapstage" id="stage">
            ${buildMap(d)}
            <div class="pins" id="pins"></div>
            <div class="mapbar"><button class="btn" id="back" hidden>← 返回全图</button><span id="where">全图</span></div>
          </div>
          <aside class="gpanel" id="gpanel" aria-live="polite"></aside>
        </div>
        <dl class="g-borders">
          ${d.borders.map(([dir, place, note]) => `<div><dt>${esc(dir)}</dt><dd><b>${esc(place)}</b><span>${esc(note)}</span></dd></div>`).join('')}
        </dl>`)}

      ${LORE.sec('life', '物产与人文', '', `
        <div class="g-split">
          <div class="panel">
            <h3>地方物产</h3>
            <dl class="g-list">${d.specialties.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
          </div>
          <div class="g-side-stack">
            <div class="panel">
              <h3>火神信仰</h3>
              <dl class="g-list">${d.faith.map(f => `<div><dt>${esc(f.name)}</dt><dd>${esc(f.desc)}</dd></div>`).join('')}</dl>
            </div>
            <div class="panel">
              <h3>代表人物</h3>
              <dl class="g-list">${d.people.map(([n, role, desc]) => `<div><dt>${esc(n)} <em>${esc(role)}</em></dt><dd>${esc(desc)}</dd></div>`).join('')}</dl>
            </div>
          </div>
        </div>`)}

      ${LORE.sec('cli', '气候', '全年气温温和', `
        <div class="g-cli">
          <div class="panel">${climate(d.climate)}</div>
          <p class="g-cli-note">${esc(d.climate.note)}</p>
        </div>`)}

      ${LORE.sec('rel', '相关词条', '', `
        <dl class="g-links">
          ${d.links.map(([cat, names]) => `<div><dt>${esc(cat)}</dt><dd>${names.map(n => LORE.link(n)).join('')}</dd></div>`).join('')}
        </dl>`)}
    </div>`;
  }

  function init(root, d) {
    const world = root.querySelector('#world'), stage = root.querySelector('#stage'), panel = root.querySelector('#gpanel');
    const pins = root.querySelector('#pins'), back = root.querySelector('#back'), where = root.querySelector('#where');
    const byId = Object.fromEntries(d.regions.map(r => [r.id, r]));
    let sel = null;

    const overview = () => `<div class="pv"><h3>区域一览</h3><p class="sub">点击查看细节</p>
      <ul class="rlist">${d.regions.map(r => `<li><button data-go="${r.id}" data-hov="${r.id}"><i style="background:${TERRAIN[r.terrain][1]}"></i><b>${esc(r.name)}</b><span>${TERRAIN[r.terrain][0]}</span></button></li>`).join('')}</ul></div>`;
    const detail = r => `<div class="pv"><div class="ptype">${TERRAIN[r.terrain][0]}</div><h3 class="pname">${esc(r.name)}</h3><p class="psum">${esc(r.summary)}</p>
      <div class="pprof">${profile(r)}</div>
      <dl class="pnotes">${r.notes.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <h4>节点</h4><ul class="flist">${r.features.map((x, i) => `<li><button data-f="${i}"><i>${i + 1}</i><span><b>${esc(x.name)}</b><em>${esc(x.desc)}</em></span></button></li>`).join('')}</ul></div>`;

    function setFeat(i) {
      pins.querySelectorAll('.pin').forEach((p, k) => p.classList.toggle('on', k === i));
      panel.querySelectorAll('[data-f]').forEach((b, k) => b.classList.toggle('on', k === i));
    }
    function select(id) {
      sel = id;
      const r = byId[id];
      stage.classList.toggle('zoomed', !!r);
      if (world) {
        world.dataset.sel = id || '';
        const k = r ? r.k : 1, tx = r ? W / 2 - r.c[0] * k : 0, ty = r ? H / 2 - r.c[1] * k : 0;
        world.style.transform = `translate(${f(tx)}px,${f(ty)}px) scale(${f(k)})`;
        root.querySelectorAll('.cell,.gl,.cg,.rl').forEach(el => el.classList.toggle('sel', !!r && el.dataset.id === id));
        pins.innerHTML = r ? r.features.map((x, i) => `<button class="pin" data-f="${i}" style="left:${f((r.at[0] + x.dx) * k + tx) / W * 100}%;top:${f((r.at[1] + x.dy) * k + ty) / H * 100}%;--d:${LORE.reduce() ? 0 : 800 + i * 150}ms"><i></i><span><b>${esc(x.name)}</b><em>${esc(x.desc)}</em></span></button>`).join('') : '';
      }
      back.hidden = !r; where.textContent = r ? '全图 ▸ ' + r.name : '全图';
      panel.innerHTML = r ? detail(r) : overview();
      panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap');
    }
    root.addEventListener('click', e => {
      const c = e.target.closest('.cell'), g = e.target.closest('[data-go]'), fb = e.target.closest('[data-f]');
      if (c) { select(sel === c.dataset.id ? null : c.dataset.id); return; }
      if (g) { select(g.dataset.go); return; }
      if (fb) { setFeat(+fb.dataset.f); return; }
      if (e.target.closest('#back')) select(null);
    });
    root.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('cell')) { e.preventDefault(); select(e.target.dataset.id); } });
    const esc2 = e => { if (e.key === 'Escape' && sel) select(null); };
    addEventListener('keydown', esc2); LORE.onCleanup(() => removeEventListener('keydown', esc2));
    root.addEventListener('mouseover', e => { const b = e.target.closest('[data-hov]'); if (b) { const c = root.querySelector(`.cell[data-id="${b.dataset.hov}"]`); c && c.classList.add('hv'); } });
    root.addEventListener('mouseout', e => { const b = e.target.closest('[data-hov]'); if (b) root.querySelectorAll('.cell.hv').forEach(c => c.classList.remove('hv')); });
    root.addEventListener('mouseover', e => { const p = e.target.closest('.pin'); if (p) setFeat(+p.dataset.f); });
    select(null);

    LORE.reveal(root, '.sec-h', 'wipe');
    LORE.reveal(root, '.panel, .g-borders div, .g-links div');
  }

  LORE.pages.geo = { label: '地理', data: DATA, html, init, noReveal: true, css: `
    .gw{max-width:1080px;margin:0 auto;display:flex;flex-direction:column;gap:56px}

    /* 卷首：极简、克制、零堆砌 */
    .g-hero{display:flex;flex-direction:column;gap:24px;margin-top:-28px}
    .g-head{display:flex;align-items:baseline;gap:16px 24px;flex-wrap:wrap;padding-bottom:14px;border-bottom:1.5px solid var(--ink)}
    .g-title{font-family:var(--font-display);font-weight:900;font-size:clamp(38px,5.2vw,58px);line-height:1.1;letter-spacing:.08em;margin:0}
    .g-kana{font-size:12.5px;letter-spacing:.26em;color:var(--muted)}
    .g-epi{margin-left:auto;font-family:var(--font-display);font-size:16px;color:var(--muted)}

    .g-fig{margin:0;position:relative;overflow:hidden;border:1px solid var(--line);box-shadow:var(--shadow);background:var(--night-b)}
    .g-fig img{display:block;width:100%;aspect-ratio:21/9;object-fit:cover;object-position:center 58%;transition:transform 1.1s cubic-bezier(.2,.8,.2,1)}
    .g-fig:hover img{transform:scale(1.02)}

    .g-intro{font-size:16px;line-height:1.95;max-width:54em;color:var(--ink)}

    .g-facts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin:0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
    .g-facts div{padding:14px 16px 14px 0;display:grid;gap:3px}
    .g-facts dt{font-size:12px;color:var(--muted);letter-spacing:.08em}
    .g-facts dd{font-family:var(--font-display);font-weight:700;font-size:17px;margin:0;color:var(--ink)}

    /* 地图 + 四境（单一事实来源，无重复表格） */
    .gmap{display:grid;grid-template-columns:minmax(0,7.5fr) minmax(0,4.5fr);gap:24px;align-items:start}
    .mapstage{position:relative;aspect-ratio:800/520;overflow:hidden;background:#C0CDD4;border:1px solid #6B5B38;box-shadow:var(--shadow)}
    .mapsvg{position:absolute;inset:0;width:100%;height:100%}
    .world{transform-origin:0 0;transition:transform 1.05s cubic-bezier(.65,0,.25,1)}
    .cell{fill-opacity:.78;cursor:pointer;transition:fill-opacity .35s;outline:none}
    .cell:hover,.cell.hv,.cell:focus-visible{fill-opacity:1}
    .cb{fill:none;stroke:#7A6A45;stroke-width:1.1;stroke-dasharray:5 4;vector-effect:non-scaling-stroke;opacity:.65}
    .gl,.rl{transition:opacity .55s}
    .rl{font-family:var(--font-display);font-weight:900;font-size:14px;letter-spacing:.1em;fill:#3F3118;paint-order:stroke;stroke:#F6EFD9;stroke-width:4px;stroke-linejoin:round;pointer-events:none}
    .world[data-sel]:not([data-sel=""]) .cell:not(.sel){fill-opacity:.22}
    .world[data-sel]:not([data-sel=""]) .gl:not(.sel){opacity:.28}
    .world[data-sel]:not([data-sel=""]) .rl:not(.sel){opacity:0}
    .world[data-sel]:not([data-sel=""]) .rl.sel{opacity:.35}
    .ct{fill:none;stroke:#6B5A34;stroke-width:1;vector-effect:non-scaling-stroke;opacity:0;transition:opacity .8s}
    .cg.sel .ct{opacity:.6}
    .ridge{fill:none;stroke:#8E3D32;stroke-width:3;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1;opacity:.85;transition:stroke-dashoffset 1.5s ease .6s}
    .cg.sel .ridge{stroke-dashoffset:0}
    .pins{position:absolute;inset:0;pointer-events:none}
    .pin{position:absolute;transform:translate(-50%,-50%);pointer-events:auto;background:none;border:0;padding:0;display:flex;align-items:center;gap:6px;animation:pinin .6s cubic-bezier(.2,.9,.3,1.3) var(--d,0ms) both;cursor:pointer;text-align:left}
    @keyframes pinin{from{opacity:0;transform:translate(-50%,-50%) scale(.3)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}
    .pin i{width:13px;height:13px;border-radius:50%;background:#B0432F;border:2px solid #F3EBD3;box-shadow:0 0 0 0 rgba(176,67,47,.6);animation:ping 2.4s infinite;flex:none}
    @keyframes ping{70%{box-shadow:0 0 0 11px rgba(176,67,47,0)}100%{box-shadow:0 0 0 0 rgba(176,67,47,0)}}
    .pin span{position:relative;background:#F6EFD9;color:#3E2F14;border:1px solid #6B5B38;padding:3px 9px;box-shadow:0 6px 14px -6px rgba(0,0,0,.45)}
    .pin b{font-family:var(--font-display);font-size:12.5px;display:block;white-space:nowrap}
    .pin em{position:absolute;left:-1px;top:calc(100% + 6px);width:190px;font-style:normal;font-size:12px;line-height:1.5;background:#F6EFD9;border:1px solid #6B5B38;padding:6px 10px;opacity:0;transform:translateY(-4px);pointer-events:none;transition:opacity .25s,transform .25s}
    .pin.on,.pin:hover,.pin:focus-visible{z-index:5}
    .pin.on em,.pin:hover em,.pin:focus-visible em{opacity:1;transform:none}
    .mapbar{position:absolute;right:12px;top:12px;flex-direction:row-reverse;display:flex;align-items:center;gap:8px;font-size:12.5px;color:#3E2F14}
    .mapbar #where{background:#F6EFD9;border:1px solid #6B5B38;padding:2px 10px}
    .mapbar .btn{background:#F6EFD9;color:#3E2F14;border-color:#6B5B38;padding:3px 12px}

    .g-borders{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 40px;margin:20px 0 0;border-top:1px solid var(--line)}
    .g-borders div{display:grid;grid-template-columns:36px minmax(0,1fr);gap:14px;padding:14px 0;border-bottom:1px solid var(--line);align-items:baseline}
    .g-borders dt{font-family:var(--font-display);font-weight:900;font-size:15px;color:var(--accent)}
    .g-borders dd{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;margin:0}
    .g-borders dd b{font-family:var(--font-display);font-size:15.5px;color:var(--ink)}
    .g-borders dd span{font-size:13.5px;color:var(--muted)}

    /* 侧栏 */
    .gpanel{background:var(--surface);border:1px solid var(--line);box-shadow:var(--shadow);padding:22px;min-width:0}
    .gpanel.swap .pv{animation:gfade .4s both}
    @keyframes gfade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
    .pv h3{font-family:var(--font-display);font-weight:900;font-size:20px;margin:0}
    .pv .sub{color:var(--muted);font-size:13px;margin:2px 0 12px}
    .pv h4{margin:16px 0 6px;font-size:13px;color:var(--muted)}
    .rlist{list-style:none;margin:0;padding:0;display:grid}
    .rlist button{display:grid;grid-template-columns:14px 1fr auto;gap:10px;align-items:center;width:100%;text-align:left;background:none;border:0;border-bottom:1px dashed var(--line);padding:12px 4px;cursor:pointer;transition:background .15s}
    .rlist button:hover{background:var(--surface-2)}
    .rlist i{width:12px;height:12px;border:1px solid #7A6A45}
    .rlist b{font-family:var(--font-display);font-size:15.5px}
    .rlist span{font-size:12px;color:var(--muted)}
    .ptype{font-size:12px;color:var(--gold);letter-spacing:.12em}
    .pname{margin-top:2px!important;font-size:25px!important}
    .psum{font-size:14px;line-height:1.7;margin:8px 0 0}
    .pprof{margin-top:14px;background:var(--surface-2);padding:10px 12px 6px}
    .prof{width:100%;height:auto;display:block}
    .prof .pa{fill:color-mix(in srgb,var(--accent) 16%,transparent)}
    .prof .pl{fill:none;stroke:var(--accent);stroke-width:2;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1;animation:draw 1.3s .3s ease forwards}
    @keyframes draw{to{stroke-dashoffset:0}}
    .plab{display:flex;justify-content:space-between;font-size:11.5px;color:var(--muted);margin-top:4px}
    .pnotes{display:grid;margin:12px 0 0}
    .pnotes div{display:grid;grid-template-columns:4.2em minmax(0,1fr);gap:10px;padding:7px 0;border-bottom:1px dashed var(--line);font-size:13.5px}
    .pnotes dt{color:var(--muted)}.pnotes dd{margin:0}
    .flist{list-style:none;margin:0;padding:0;display:grid;gap:4px}
    .flist button{display:grid;grid-template-columns:22px minmax(0,1fr);gap:10px;width:100%;text-align:left;background:none;border:1px solid transparent;padding:6px 6px;cursor:pointer}
    .flist button:hover,.flist button.on{background:var(--surface-2);border-color:var(--line)}
    .flist i{width:20px;height:20px;border-radius:50%;background:#B0432F;color:#fff;font-style:normal;font-size:11.5px;font-weight:700;display:grid;place-content:center;margin-top:2px}
    .flist b{display:block;font-size:14px}.flist em{display:block;font-style:normal;font-size:12.5px;color:var(--muted)}

    /* 物产与人文：左右干净留白 */
    .g-split{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px;align-items:stretch}
    .g-side-stack{display:flex;flex-direction:column;gap:24px}
    .g-side-stack .panel{flex:1}
    .g-list{display:grid;margin:14px 0 0}
    .g-list div{padding:12px 0;border-bottom:1px dashed var(--line);display:grid;gap:4px}
    .g-list div:last-child{border-bottom:0;padding-bottom:0}
    .g-list dt{font-family:var(--font-display);font-weight:700;font-size:16px;color:var(--ink)}
    .g-list dt em{font-style:normal;font-family:var(--font-body);font-weight:400;font-size:12.5px;color:var(--muted);margin-left:8px}
    .g-list dd{font-size:14px;line-height:1.7;color:var(--muted);margin:0}

    /* 气候 */
    .g-cli{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:28px;align-items:center}
    .g-cli-note{font-family:var(--font-display);font-size:16.5px;line-height:1.95;padding-left:18px;border-left:3px solid var(--teal);color:var(--ink)}
    .cl-line{stroke-dasharray:1;stroke-dashoffset:0;transition:stroke-dashoffset 1.5s ease .2s}
    .cl-bar{transform-box:fill-box;transform-origin:bottom;transition:transform .85s cubic-bezier(.2,.8,.2,1) calc(var(--i)*50ms)}
    .cl-dot{transition:opacity .35s calc(.3s + var(--i)*80ms)}
    .rv:not(.in) .cl-line{stroke-dashoffset:1}
    .rv:not(.in) .cl-bar{transform:scaleY(0)}
    .rv:not(.in) .cl-dot{opacity:0}

    /* 极简词条索引（无边框堆砌） */
    .g-links{display:grid;margin:0;border-top:1px solid var(--line)}
    .g-links div{display:grid;grid-template-columns:120px minmax(0,1fr);gap:18px;padding:16px 0;border-bottom:1px solid var(--line);align-items:baseline}
    .g-links dt{font-size:13px;color:var(--muted);letter-spacing:.06em}
    .g-links dd{display:flex;flex-wrap:wrap;gap:10px;margin:0}

    @media (max-width:900px){
      .g-epi{margin-left:0}
      .gmap,.g-split,.g-cli,.g-borders{grid-template-columns:minmax(0,1fr)}
    }
    @media (max-width:600px){
      .g-fig img{aspect-ratio:16/9}
      .g-facts{grid-template-columns:repeat(2,minmax(0,1fr))}
      .g-links div{grid-template-columns:minmax(0,1fr);gap:8px}
    }
    @media (prefers-reduced-motion:reduce){.world,.ridge,.ct,.cl-line,.cl-bar{transition:none!important}.pin,.pin i,.prof .pl{animation:none!important}.prof .pl{stroke-dashoffset:0}}
  ` };
})(window.LORE);
