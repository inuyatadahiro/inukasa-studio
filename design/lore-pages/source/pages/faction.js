/* 势力页：家纹、势力评估、组织架构、核心成员、势力关系图、领地与沿革。 */
(function (LORE) {
  'use strict';
  const { esc } = LORE;

  /* ============ 数据区：以后只改这里（示例内容） ============ */
  const DATA = {
    name: '赤备众', kana: 'あかぞなえしゅう', epithet: '近江国最古老的武家军团',
    ghost: '赤备', seal: '备', image: '', crest: 'petal', crestPetals: 8,
    types: ['武家', '军团'], align: '秩序 · 善', influence: 'A+', status: '存续',
    motto: '赤衣所至，无人退后。',
    mottoFrom: '赤备众军规第一条',
    facts: [
      ['首领', LORE.link('不知火 凛')], ['总部', LORE.link('伊吹山 · 近江城')],
      ['成立', '天启元年'], ['规模', '约 3,200 人'],
      ['阵营', '秩序 · 善'], ['当前状态', '存续']
    ],
    stats: [{ n: '军事', v: 92 }, { n: '经济', v: 48 }, { n: '情报', v: 55 }, { n: '信仰', v: 62 }, { n: '民心', v: 78 }, { n: '技术', v: 66 }],
    strengths: ['山地作战经验丰富', '士兵忠诚度极高', '持有神器「绯雾丸」'],
    weaknesses: ['补给线过长', '缺少海上力量', '首领年轻，威望不足'],
    tree: {
      name: '赤备大将', role: '不知火 凛', count: '1', children: [
        { name: '先锋队', role: '朱堂 久之', count: '800', children: [{ name: '突击组', role: '', count: '300' }, { name: '斥候组', role: '', count: '200' }] },
        { name: '守山队', role: '山岸 源三', count: '1,400', children: [{ name: '关隘守备', role: '', count: '900' }, { name: '山道巡检', role: '', count: '500' }] },
        { name: '辎重与医', role: '菖蒲', count: '1,000', children: [{ name: '粮道司', role: '', count: '600' }, { name: '药方所', role: '', count: '120' }] }
      ]
    },
    members: [
      { name: '不知火 凛', role: '赤备大将', rank: 'EX', note: '第四十一任大将，持有「绯雾丸」。' },
      { name: '朱堂 久之', role: '先锋队长', rank: 'A+', note: '朱堂兼光的曾孙，擅长长枪。' },
      { name: '山岸 源三', role: '守山队长', rank: 'A', note: '三十年没有离开过伊吹山。' },
      { name: '菖蒲', role: '辎重与医总管', rank: 'B', note: '会在每次出征前给每个人一包药。' }
    ],
    relations: [
      { name: '朝廷', type: '从属', level: 3, note: '天启四十年起直属' },
      { name: '比叡僧众', type: '宿怨', level: 2, note: '赤月之变后断绝往来' },
      { name: '越后弓众', type: '同盟', level: 2, note: '互换粮草与人质' },
      { name: '近江守旧部', type: '敌对', level: 3, note: '仍在山下活动' },
      { name: '山下商会', type: '中立', level: 1, note: '只做买卖' }
    ],
    territory: [
      ['伊吹山 · 近江城', '本据', '常驻 2,000'], ['东坡关', '关隘', '常驻 600'], ['雾隐湖北岸', '属地', '常驻 300'], ['山下粮仓', '据点', '常驻 150']
    ],
    history: [
      ['天启元年', '朱堂兼光接手绯雾丸，创立赤备众。'],
      ['天启十七年', '兼光去世，大将位空缺，刀被封入神社。'],
      ['天启三十年', '与越后弓众结盟。'],
      ['天启四十年', '赤月之变，直属于朝廷。'],
      ['天启四十一年', '凛继任第四十一任大将。']
    ],
    traitsKeys: ['bushi', 'sangaku', 'sekibi'],
    doctrine: '赤备的红不是为了好看。红衣一旦染了血，就看不出来了，所以每一个人都可以放心地继续往前走。',
    doctrineFrom: '朱堂兼光语',
    terms: {
      bushi: { name: '武家', rank: 'A', kind: '势力词条', desc: '成员世代以武为业，纪律严明。', effects: [['成员战斗力', '+15%'], ['叛逃率', '极低']] },
      sangaku: { name: '山岳作战', rank: 'B', kind: '势力词条', desc: '在山地、林地作战时有额外加成。', effects: [['山地移动速度', '+20%'], ['伏击成功率', '+25%']] },
      sekibi: { name: '赤备之誓', rank: 'A+', kind: '势力词条', desc: '成员在大将面前宣过誓，不会背叛。', effects: [['士气下限', '60']] }
    }
  };

  const REL = { 同盟: ['--good', '同盟'], 敌对: ['--bad', '敌对'], 中立: ['--muted', '中立'], 从属: ['--r-B', '从属'], 宿怨: ['--r-A', '宿怨'] };

  function tree(n, root) {
    return `<li><div class="orgn${root ? ' root' : ''}"><b>${esc(n.name)}</b>${n.role ? `<span>${esc(n.role)}</span>` : ''}<em>${esc(n.count)} 人</em></div>` +
      (n.children ? `<ul>${n.children.map(c => tree(c)).join('')}</ul>` : '') + '</li>';
  }
  function relGraph(d) {
    const cx = 200, cy = 150, rx = 140, ry = 96, N = d.relations.length;
    let s = '';
    d.relations.forEach((r, i) => {
      const a = (-90 + i * 360 / N) * Math.PI / 180, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, c = `var(${REL[r.type][0]})`;
      s += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${c}" stroke-width="${r.level * 1.8}" ${r.type === '中立' || r.type === '宿怨' ? 'stroke-dasharray="6 5"' : ''} stroke-linecap="round" opacity=".8"/>`;
      const lw = r.name.length * 13 + 22;
      s += `<g><rect x="${(x - lw / 2).toFixed(1)}" y="${(y - 14).toFixed(1)}" width="${lw}" height="28" fill="var(--surface)" stroke="${c}" stroke-width="1.6"/>
        <text x="${x.toFixed(1)}" y="${(y + 5).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">${esc(r.name)}</text></g>`;
    });
    s += `<circle cx="${cx}" cy="${cy}" r="38" fill="var(--ink)"/><text x="${cx}" y="${cy + 6}" text-anchor="middle" font-family="var(--font-display)" font-weight="900" font-size="17" fill="var(--bg)">${esc(d.name)}</text>`;
    return `<svg viewBox="-20 0 440 300" style="width:100%;height:auto" role="img" aria-label="势力关系图">${s}</svg>`;
  }

  function html(d) {
    return `
    <div class="wrap">
      ${LORE.crumb(['设定集', '势力', d.name])}
      <section class="hero" aria-label="势力资料">
        <div class="portrait night">
          <div class="ghost" aria-hidden="true">${esc(d.ghost)}</div>
          ${d.image ? `<img class="art" style="object-fit:contain;padding:48px" src="${esc(d.image)}" alt="${esc(d.name)}家纹">` :
            `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:24px"><div class="crestwrap">${LORE.crest(d.crest, d.crestPetals)}</div></div>`}
          <div class="seal" aria-hidden="true">${esc(d.seal)}</div>
        </div>
        <div class="card">
          <div class="titleline">${LORE.tags(d.types, 'gold')}${esc(d.epithet)}</div>
          <h1 class="name">${esc(d.name)}</h1>
          <div class="kana">${esc(d.kana)}</div>
          <div class="chips">${LORE.rank(d.influence)}<span class="tag">影响力</span><span class="tag teal">${esc(d.status)}</span></div>
          <p class="quote">「${esc(d.motto)}」<small style="display:block;font-family:var(--font-body);font-size:12px;color:var(--muted)">${esc(d.mottoFrom)}</small></p>
          ${LORE.facts(d.facts)}
        </div>
      </section>

      ${LORE.sec('eval', '势力评估', '优势、弱点与势力词条', `
        <div class="panel">
            <h3>优势与弱点</h3><p class="sub">写作时可以拿来制造冲突</p>
            <div class="sw"><div><h4>优势</h4>${d.strengths.map(x => `<p><i class="g"></i>${esc(x)}</p>`).join('')}</div>
            <div><h4>弱点</h4>${d.weaknesses.map(x => `<p><i class="b"></i>${esc(x)}</p>`).join('')}</div></div>
            <h3 style="margin-top:20px">势力词条</h3><p class="sub">鼠标移上去看详情</p>
            <div class="plist">${d.traitsKeys.map(k => `<div class="prow">${LORE.term(k)}</div>`).join('')}</div>
            ${LORE.legend()}
        </div>`)}

      ${LORE.sec('org', '组织架构', '', `<div class="org"><ul class="orgt">${tree(d.tree, true)}</ul></div>`)}

      ${LORE.sec('mem', '核心成员', '词条等级表示个人实力', `<div class="grid g4">${d.members.map(m => `
        <article class="mini"><div class="mav"><span>${esc(m.name[0])}</span></div>
        <div class="body" style="text-align:center;justify-items:center"><h3 style="font-family:var(--font-display);font-weight:900;font-size:18px">${esc(m.name)}</h3>
        <div class="chips" style="margin:0;justify-content:center">${LORE.rank(m.rank)}<span class="tag">${esc(m.role)}</span></div><p style="color:var(--muted);font-size:13.5px">${esc(m.note)}</p></div></article>`).join('')}</div>`)}

      ${LORE.sec('rel', '势力关系', '线越粗关系越深，虚线表示不稳定', `
        <div class="duo"><div class="panel">${relGraph(d)}</div>
        <div class="panel"><div class="plist">${d.relations.map(r => `<div class="prow" style="grid-template-columns:auto 1fr;align-items:center;gap:12px"><span class="tag" style="border-color:var(${REL[r.type][0]});color:var(${REL[r.type][0]})">${esc(r.type)}</span><div><b>${esc(r.name)}</b><p>${esc(r.note)}</p></div></div>`).join('')}</div></div></div>`)}

      ${LORE.sec('land', '领地', '', `<div class="panel"><div class="plist">${d.territory.map(([n, t, g]) => `<div class="prow" style="grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:14px">${LORE.link(n)}<span class="tag gold">${esc(t)}</span><span style="color:var(--muted);font-size:13px">${esc(g)}</span></div>`).join('')}</div></div>`)}

      ${LORE.sec('his', '沿革', '横向滚动', `<ol class="hist">${d.history.map(([y, t]) => `<li><b>${esc(y)}</b><p>${esc(t)}</p></li>`).join('')}</ol>`)}

      <div class="bq">${esc(d.doctrine)}<small>${esc(d.doctrineFrom)}</small></div>
    </div>`;
  }
  LORE.pages.faction = { label: '势力', data: DATA, html, css: `
    .crestwrap{width:min(100%,220px);filter:drop-shadow(0 10px 28px rgba(231,182,74,.35))}
    .sw{display:grid;grid-template-columns:1fr 1fr;gap:16px}
    .sw h4{font-size:13px;color:var(--muted);margin:0 0 6px;font-weight:500}
    .sw p{display:flex;gap:8px;align-items:flex-start;font-size:14px;margin-bottom:6px}
    .sw i{width:8px;height:8px;margin-top:9px;flex:none;transform:rotate(45deg)}
    .sw i.g{background:var(--good)}.sw i.b{background:var(--bad)}
    .org{overflow-x:auto;padding:10px 4px 20px}
    .orgt,.orgt ul{list-style:none;margin:0;padding:0;display:flex;justify-content:center;position:relative}
    .orgt ul{padding-top:22px}
    .orgt li{position:relative;padding:22px 10px 0;display:flex;flex-direction:column;align-items:center}
    .orgt>li{padding-top:0}
    .orgt li::before,.orgt li::after{content:"";position:absolute;top:0;right:50%;width:50%;height:22px;border-top:2px solid var(--line)}
    .orgt li::after{right:auto;left:50%;border-left:2px solid var(--line)}
    .orgt>li::before,.orgt>li::after{display:none}
    .orgt li:only-child::before,.orgt li:only-child::after{display:none}
    .orgt li:only-child{padding-top:0}
    .orgt li:first-child::before,.orgt li:last-child::after{border:0 none}
    .orgt li:last-child::before{border-right:2px solid var(--line)}
    .orgt ul::before{content:"";position:absolute;top:0;left:50%;border-left:2px solid var(--line);height:22px}
    .orgn{background:var(--surface);border:1px solid var(--line);padding:10px 16px;text-align:center;min-width:120px;box-shadow:var(--shadow)}
    .orgn b{display:block;font-family:var(--font-display);font-size:15px}
    .orgn span{display:block;font-size:12.5px;color:var(--accent)}
    .orgn em{font-style:normal;font-size:12px;color:var(--muted)}
    .orgn.root{background:var(--ink);color:var(--bg)}.orgn.root span{color:#FFC9D4}.orgn.root em{color:inherit;opacity:.7}
    .mav{height:110px;display:grid;place-content:center;background:linear-gradient(150deg,var(--night-a),var(--night-c));position:relative}
    .mav span{width:68px;height:68px;border-radius:50%;display:grid;place-content:center;font-family:var(--font-display);font-weight:900;font-size:30px;color:#fff;background:linear-gradient(140deg,var(--accent),#6B2A9A);border:3px solid rgba(255,255,255,.65)}
    .hist{list-style:none;margin:0;padding:6px 0 18px;display:flex;gap:0;overflow-x:auto;scroll-snap-type:x mandatory;position:relative}
    .hist li{flex:0 0 240px;scroll-snap-align:start;padding:34px 20px 0 0;position:relative}
    .hist li::before{content:"";position:absolute;top:10px;left:0;right:0;height:2px;background:var(--line)}
    .hist li::after{content:"";position:absolute;top:4px;left:0;width:12px;height:12px;background:var(--accent);transform:rotate(45deg)}
    .hist b{font-family:var(--font-display);font-size:17px;color:var(--gold)}
    .hist p{font-size:14px;margin-top:2px}
    @media (max-width:560px){.sw{grid-template-columns:1fr}}
  ` };
})(window.LORE);
