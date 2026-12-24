/* 占位插画：器物剪影、家纹、地图。正式使用时用你自己的图片替换即可。 */
(function (LORE) {
  'use strict';
  const f = n => +(+n).toFixed(1);
  let UID = 0;
  const nid = () => 'a' + (++UID) + '_';
  const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const metal = (id, a, b, c) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="${c}"/></linearGradient>`;

  /* ---------- 器物 ---------- */
  const WEAPONS = {
    blade(u) {
      let ito = '';
      for (let y = 302; y < 384; y += 11) ito += `<path d="M111 ${y}L129 ${y + 11}M129 ${y}L111 ${y + 11}" stroke="#F0CF7A" stroke-width="1.6" opacity=".9"/>`;
      let ham = 'M114 268';
      for (let i = 0; i < 12; i++) ham += `Q${f(113 + (i % 2 ? 2 : -1))} ${f(268 - i * 17 - 8)} ${f(115 + (i % 2 ? 1 : 3))} ${f(268 - i * 17 - 17)}`;
      return `<defs>${metal(u + 'b', '#8E9AC8', '#D8DEF5', '#6F7AA8')}${metal(u + 'g', '#8A5A14', '#F4D27A', '#A06A1C')}
        <linearGradient id="${u}r" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4C0F26"/><stop offset=".5" stop-color="#A1213F"/><stop offset="1" stop-color="#4C0F26"/></linearGradient></defs>
        <path d="M122 14C131 70 135 180 129 272L111 272C118 180 113 70 122 14Z" fill="url(#${u}b)" stroke="#fff" stroke-opacity=".5" stroke-width="1"/>
        <path d="M121 30C124 100 124 190 120 270" stroke="#fff" stroke-opacity=".55" stroke-width="1.2" fill="none"/>
        <path d="${ham}" stroke="#fff" stroke-opacity=".6" stroke-width="1.1" fill="none"/>
        <rect x="108" y="270" width="24" height="12" rx="2" fill="url(#${u}g)"/>
        <ellipse cx="120" cy="292" rx="38" ry="10" fill="url(#${u}g)" stroke="#6B440E" stroke-width="1"/>
        <ellipse cx="120" cy="292" rx="22" ry="5" fill="#2A1A08" opacity=".75"/>
        ${[-28, -14, 14, 28].map(x => `<circle cx="${120 + x}" cy="292" r="2.4" fill="#2A1A08" opacity=".8"/>`).join('')}
        <rect x="109" y="300" width="22" height="86" rx="5" fill="url(#${u}r)"/>${ito}
        <ellipse cx="120" cy="390" rx="14" ry="7" fill="url(#${u}g)" stroke="#6B440E" stroke-width="1"/>
        <path d="M120 392C112 404 128 408 120 420" stroke="#E6A5B8" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    },
    bow(u) {
      let wraps = '';
      for (let i = 0; i < 4; i++) wraps += `<path d="M${f(150 - i * 0)} ${f(205 + i * 9)}l16 -3" stroke="#F0CF7A" stroke-width="2.2"/>`;
      return `<defs><linearGradient id="${u}w" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5A2B12"/><stop offset=".5" stop-color="#C98A4B"/><stop offset="1" stop-color="#6B3516"/></linearGradient>
        ${metal(u + 'b', '#8E9AC8', '#D8DEF5', '#6F7AA8')}</defs>
        <path d="M120 16C214 110 216 312 120 408" fill="none" stroke="url(#${u}w)" stroke-width="10" stroke-linecap="round"/>
        <path d="M120 16C214 110 216 312 120 408" fill="none" stroke="#F4D9A8" stroke-opacity=".35" stroke-width="2" stroke-linecap="round" transform="translate(-2 0)"/>
        <g>${[70, 130, 290, 350].map(y => `<path d="M${f(120 + 70 * Math.sin((y - 16) / 392 * Math.PI) * 1.05 - 6)} ${y}l10 0" stroke="#A1213F" stroke-width="3.2" opacity=".9"/>`).join('')}</g>
        <path d="M168 205l22 -2M168 214l22 -2M168 223l22 -2M168 232l22 -2" stroke="#F0CF7A" stroke-width="2.4"/>
        <path d="M120 16L52 212L120 408" fill="none" stroke="#EDE7FF" stroke-opacity=".85" stroke-width="1.4"/>
        <path d="M52 212H214" stroke="#9AA6D8" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M52 212L66 204M52 212L66 220M60 212L72 205M60 212L72 219" stroke="#E6A5B8" stroke-width="2.4" fill="none"/>
        <path d="M214 212L196 202L196 222Z" fill="url(#${u}b)" stroke="#fff" stroke-opacity=".6" stroke-width=".8"/>`;
    },
    beads(u) {
      let s = `<defs><radialGradient id="${u}p" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#F8E9FF"/><stop offset=".35" stop-color="#B17CE6"/><stop offset="1" stop-color="#2D1257"/></radialGradient>
        <radialGradient id="${u}g" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#FFF6D0"/><stop offset=".5" stop-color="#E4B24F"/><stop offset="1" stop-color="#7A4C0E"/></radialGradient></defs>`;
      const N = 18, cx = 120, cy = 168, R = 96;
      s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#EDE7FF" stroke-opacity=".35" stroke-width="1"/>`;
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2 + Math.PI / 2, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
        if (i === 0) continue;
        const spacer = i % 6 === 0;
        s += `<circle cx="${f(x)}" cy="${f(y)}" r="${spacer ? 9 : 13}" fill="url(#${u}${spacer ? 'g' : 'p'})" stroke="#000" stroke-opacity=".3" stroke-width=".8"/>`;
        if (!spacer) s += `<circle cx="${f(x - 4)}" cy="${f(y - 5)}" r="2.6" fill="#fff" opacity=".6"/>`;
      }
      s += `<circle cx="${cx}" cy="${cy + R}" r="19" fill="url(#${u}g)" stroke="#6B440E" stroke-width="1.2"/>
        <circle cx="${cx}" cy="${cy + R}" r="9" fill="none" stroke="#6B440E" stroke-width="1.6"/><circle cx="${cx}" cy="${cy + R}" r="3.2" fill="#6B440E"/>
        <path d="M${cx} ${cy + R + 19}V${cy + R + 70}" stroke="#C93A64" stroke-width="3.2"/>
        <ellipse cx="${cx}" cy="${cy + R + 80}" rx="8" ry="10" fill="url(#${u}g)"/>`;
      for (let k = -4; k <= 4; k++) s += `<path d="M${cx + k * 2.2} ${cy + R + 88}L${cx + k * 4} ${cy + R + 130}" stroke="#C93A64" stroke-width="2.2" stroke-linecap="round"/>`;
      return s;
    },
    spear(u) {
      return `<defs>${metal(u + 'b', '#8E9AC8', '#D8DEF5', '#6F7AA8')}${metal(u + 'g', '#8A5A14', '#F4D27A', '#A06A1C')}</defs>
        <path d="M120 12C140 50 142 100 134 138L106 138C98 100 100 50 120 12Z" fill="url(#${u}b)" stroke="#fff" stroke-opacity=".5"/>
        <path d="M120 24V136" stroke="#fff" stroke-opacity=".55"/>
        <rect x="104" y="138" width="32" height="12" rx="3" fill="url(#${u}g)"/>
        <rect x="116" y="150" width="8" height="262" fill="#2B2150"/><rect x="116" y="150" width="3" height="262" fill="#fff" opacity=".12"/>
        ${[190, 260, 330].map(y => `<rect x="114" y="${y}" width="12" height="6" fill="url(#${u}g)"/>`).join('')}
        <path d="M120 152C96 170 90 200 96 230M120 152C144 170 150 200 144 230M120 152C112 176 110 206 114 236M120 152C128 176 130 206 126 236" stroke="#C93A64" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    }
  };
  LORE.weaponArt = function (kind, cls) {
    const u = nid();
    const body = (WEAPONS[kind] || WEAPONS.blade)(u);
    return `<svg class="${cls || ''}" viewBox="0 0 240 430" role="img" aria-label="器物占位图" style="height:100%;max-width:100%;filter:drop-shadow(0 10px 18px rgba(0,0,0,.45))">${body}</svg>`;
  };

  /* ---------- 家纹 ---------- */
  LORE.crest = function (style, n, cls) {
    const u = nid();
    let g = '';
    const gold = `url(#${u}g)`;
    n = n || 6;
    if (style === 'tomoe') {
      for (let i = 0; i < 3; i++) g += `<g transform="rotate(${i * 120} 100 100)"><path d="M100 100C100 60 130 44 148 58C128 56 118 74 124 96C120 106 108 108 100 100Z" fill="${gold}"/><circle cx="100" cy="60" r="0"/></g>`;
      g = `<circle cx="100" cy="100" r="64" fill="none" stroke="${gold}" stroke-width="3"/>` + g.replace(/<circle[^>]*r="0"\/>/g, '');
    } else if (style === 'moon') {
      g = `<circle cx="100" cy="100" r="62" fill="${gold}"/><circle cx="118" cy="88" r="52" fill="#141840"/>` +
        `<path transform="translate(144 58)" d="M0 -13C1 -4 4 -1 13 0C4 1 1 4 0 13C-1 4 -4 1 -13 0C-4 -1 -1 -4 0 -13Z" fill="#fff"/>`;
    } else { /* petal */
      for (let i = 0; i < n; i++) g += `<ellipse cx="100" cy="56" rx="15" ry="34" fill="${gold}" transform="rotate(${i * 360 / n} 100 100)" stroke="#6B440E" stroke-width="1"/>`;
      g += `<circle cx="100" cy="100" r="12" fill="#141840" stroke="${gold}" stroke-width="3"/>`;
    }
    return `<svg class="${cls || ''}" viewBox="0 0 200 200" role="img" aria-label="家纹占位图"><defs><linearGradient id="${u}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF1B8"/><stop offset=".5" stop-color="#E7B64A"/><stop offset="1" stop-color="#9A6A18"/></linearGradient></defs>
      <circle cx="100" cy="100" r="92" fill="none" stroke="${gold}" stroke-width="2.5"/><circle cx="100" cy="100" r="85" fill="none" stroke="${gold}" stroke-opacity=".45" stroke-width="1" stroke-dasharray="2 4"/>${g}</svg>`;
  };

  /* ---------- 地图 ---------- */
  LORE.mapSVG = function (opt) {
    const { seed = 7, pois = [], cls = '' } = opt, rand = rng(seed), W = 400, H = 300, cx = 200, cy = 150, u = nid();
    const p1 = rand() * 6, p2 = rand() * 6, p3 = rand() * 6;
    const rad = th => 1 + .17 * Math.sin(2 * th + p1) + .12 * Math.sin(3 * th + p2) + .07 * Math.sin(5 * th + p3);
    const land = k => { let d = ''; for (let i = 0; i < 72; i++) { const th = i / 72 * Math.PI * 2, r = rad(th) * k; d += (i ? 'L' : 'M') + f(cx + Math.cos(th) * 150 * r) + ' ' + f(cy + Math.sin(th) * 100 * r); } return d + 'Z'; };
    const inside = (x, y, k = .7) => { const dx = (x - cx) / 150, dy = (y - cy) / 100, th = Math.atan2(dy, dx); return Math.hypot(dx, dy) < rad(th) * k; };
    const pick = (n, k) => { const a = []; let t = 0; while (a.length < n && t++ < 400) { const x = 40 + rand() * 320, y = 30 + rand() * 240; if (inside(x, y, k)) a.push([x, y]); } return a; };
    let s = `<defs><linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22357A"/><stop offset="1" stop-color="#0E1842"/></linearGradient>
      <linearGradient id="${u}l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F0EAD2"/><stop offset="1" stop-color="#CFC49B"/></linearGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#${u}s)"/>`;
    for (let x = 0; x <= W; x += 40) s += `<path d="M${x} 0V${H}" stroke="#8E98E8" stroke-opacity=".12"/>`;
    for (let y = 0; y <= H; y += 40) s += `<path d="M0 ${y}H${W}" stroke="#8E98E8" stroke-opacity=".12"/>`;
    s += `<path d="${land(1.06)}" fill="none" stroke="#9FB0FF" stroke-opacity=".35" stroke-width="5"/>`;
    s += `<path d="${land(1)}" fill="url(#${u}l)" stroke="#6B5E33" stroke-width="1.6" stroke-linejoin="round"/>`;
    [.84, .68, .52].forEach(k => { s += `<path d="${land(k)}" fill="none" stroke="#8C7F52" stroke-opacity=".4" stroke-width="1"/>`; });
    pick(26, .85).forEach(([x, y]) => { s += `<circle cx="${f(x)}" cy="${f(y)}" r="2.4" fill="#4F9A5E" opacity=".75"/>`; });
    pick(7, .55).forEach(([x, y]) => { s += `<path d="M${f(x - 9)} ${f(y + 6)}L${f(x)} ${f(y - 9)}L${f(x + 9)} ${f(y + 6)}Z M${f(x + 3)} ${f(y + 6)}L${f(x + 11)} ${f(y - 3)}L${f(x + 19)} ${f(y + 6)}Z" fill="#8C7F52" opacity=".8"/>`; });
    const lk = pick(1, .4)[0];
    if (lk) {
      s += `<ellipse cx="${f(lk[0])}" cy="${f(lk[1])}" rx="26" ry="13" fill="#5E86D9" stroke="#3F5FB0" stroke-width="1.2" transform="rotate(${f(rand() * 60 - 30)} ${f(lk[0])} ${f(lk[1])})"/>`;
      const th = rand() * 6.28;
      s += `<path d="M${f(lk[0])} ${f(lk[1])}C${f(lk[0] + Math.cos(th) * 40)} ${f(lk[1] + 30)} ${f(cx + Math.cos(th) * 100)} ${f(cy + 40)} ${f(cx + Math.cos(th) * 150 * rad(th))} ${f(cy + Math.sin(th) * 100 * rad(th))}" fill="none" stroke="#5E86D9" stroke-width="2" stroke-linecap="round"/>`;
    }
    pois.forEach((p, i) => {
      const x = p.x / 100 * W, y = p.y / 100 * H;
      s += `<g class="poi" data-i="${i}" tabindex="0" role="button" aria-label="${LORE.esc(p.name)}" style="cursor:pointer">
        <path d="M${f(x)} ${f(y + 3)}l-9 -16a11 11 0 1 1 18 0z" fill="${p.color || '#D6385F'}" stroke="#fff" stroke-width="1.4"/>
        <text x="${f(x)}" y="${f(y - 9)}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff" font-family="sans-serif">${i + 1}</text></g>`;
    });
    s += `<g transform="translate(352 252)" opacity=".85"><circle r="20" fill="none" stroke="#C8D0FF" stroke-opacity=".6"/><path d="M0 -17L5 0L0 17L-5 0Z" fill="#E7B64A"/><path d="M-17 0L0 -4L17 0L0 4Z" fill="#C8D0FF" opacity=".7"/><text y="-23" text-anchor="middle" font-size="9" fill="#C8D0FF" font-family="sans-serif">北</text></g>`;
    s += `<g transform="translate(18 282)" font-family="sans-serif" font-size="9" fill="#C8D0FF"><path d="M0 0H60M0 -3V3M30 -2V2M60 -3V3" stroke="#C8D0FF"/><text x="66" y="3">50 里</text></g>`;
    return `<svg class="${cls}" viewBox="0 0 ${W} ${H}" role="img" aria-label="地图占位图">${s}</svg>`;
  };
})(window.LORE);
