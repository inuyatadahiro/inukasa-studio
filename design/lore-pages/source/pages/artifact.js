/* 神器页：伊那真炎 / 伊那正铭（去游戏化数值，保留优化排版与滚动/视差/雾气/扫光动态效果）。 */
(function (LORE) {
  'use strict';
  const { esc } = LORE;

  const STATES = [
    {
      key: 'current',
      tabLabel: '伊那真炎',
      stateTag: '当前状态',
      label: '打刀',
      rank: 'EX++',
      seal: '炎',
      ghost: '真炎',
      glow: '214,56,95',
      name: '伊那真炎',
      epithet: '忠孝的佩刀，斩杀火之灾兽·祸斗后，嗔火缠绕刀身而觉醒的形态。',
      aliases: ['伊那', '伊那太刀'],
      image: '',
      facts: [
        ['铸造者', '东之国铁匠 千治'],
        ['产地', '东之国伊津地区'],
        ['材质', '钢铁合金'],
        ['现持有者', LORE.link('忠孝')]
      ],
      specs: [
        ['全长', '105 cm', true],
        ['刀镡', '流云样式', false],
        ['刀鞘', '尾部有金属嵌合的流云护尾', false],
        ['刀身外观', '殷红色，散发淬火般的火光，高温灼烧空气中的杂质，挥刀时带动一圈火焰', false]
      ],
      passives: [
        { term: 'chenhuo', note: '被伊那真炎所伤者，火焰会持续燃烧，直至宿主死亡。', origin: '源自火之灾兽·祸斗的嗔火。忠孝斩杀祸斗时，嗔火缠绕刀身，伊那觉醒为伊那真炎。' }
      ],
      materials: [
        ['钢铁合金', '刀身本体', ''],
        ['祸斗的嗔火', '觉醒时附着', 'EX++']
      ],
      legend: [
        '伊那正铭原是一把打刀，全称伊那正铭，由东之国铁匠千治锻造，东之国将军武顷在忠孝年幼时赠予。',
        '忠孝斩杀火之灾兽·祸斗时，祸斗的嗔火缠绕刀身，从而变为伊那真炎。刀身变为殷红色，散发淬火般的火光，高温会燃烧空气中的杂质；挥刀时带动一圈火焰。被伊那真炎的嗔火所伤者，火焰会持续燃烧，直至宿主死亡。'
      ],
      related: [
        { kind: '角色', name: '忠孝', sub: '现持有者', cls: 'accent' },
        { kind: '角色', name: '武顷', sub: '赠刀者 · 东之国将军', cls: '' },
        { kind: '灾兽', name: '火之灾兽 祸斗', sub: '嗔火来源', cls: 'accent' },
        { kind: '人物', name: '千治', sub: '东之国伊津地区铁匠', cls: 'gold' },
        { kind: '势力', name: '东之国伊津地区', sub: '锻造产地', cls: 'teal' }
      ]
    },
    {
      key: 'origin',
      tabLabel: '伊那正铭',
      stateTag: '原始状态',
      label: '打刀',
      rank: 'A-',
      seal: '铭',
      ghost: '正铭',
      glow: '130,152,216',
      name: '伊那正铭',
      epithet: '忠孝的佩刀原形，由东之国铁匠千治锻造，东之国将军武顷在忠孝年幼时赠予。',
      aliases: ['伊那', '伊那太刀'],
      image: '',
      facts: [
        ['铸造者', '东之国铁匠 千治'],
        ['产地', '东之国伊津地区'],
        ['材质', '钢铁合金'],
        ['现持有者', LORE.link('忠孝')]
      ],
      specs: [
        ['全长', '105 cm', true],
        ['刀镡', '流云样式', false],
        ['刀鞘', '尾部有金属嵌合的流云护尾', false]
      ],
      passives: [],
      materials: [
        ['钢铁合金', '刀身本体', 'A-']
      ],
      legend: [
        '伊那正铭原是一把打刀，全称伊那正铭，由东之国铁匠千治锻造，东之国将军武顷在忠孝年幼时赠予。',
        '忠孝斩杀火之灾兽·祸斗时，祸斗的嗔火缠绕刀身，从而变为伊那真炎。刀身变为殷红色，散发淬火般的火光，高温会燃烧空气中的杂质；挥刀时带动一圈火焰。被伊那真炎的嗔火所伤者，火焰会持续燃烧，直至宿主死亡。'
      ],
      related: [
        { kind: '角色', name: '忠孝', sub: '现持有者', cls: 'accent' },
        { kind: '角色', name: '武顷', sub: '赠刀者 · 东之国将军', cls: '' },
        { kind: '灾兽', name: '火之灾兽 祸斗', sub: '嗔火来源', cls: 'accent' },
        { kind: '人物', name: '千治', sub: '东之国伊津地区铁匠', cls: 'gold' },
        { kind: '势力', name: '东之国伊津地区', sub: '锻造产地', cls: 'teal' }
      ]
    }
  ];

  const TERMS = {
    chenhuo: {
      name: '嗔火',
      rank: 'EX++',
      kind: '附带词条',
      desc: '源自火之灾兽·祸斗的嗔火。忠孝斩杀祸斗时，嗔火缠绕刀身，伊那觉醒为伊那真炎；被伊那真炎所伤者，火焰会持续燃烧，直至宿主死亡。'
    }
  };

  function html(d) {
    const activeKey = d.key || 'current';
    const passiveHTML = d.passives && d.passives.length
      ? `<div class="plist">${d.passives.map(p => `
          <div class="prow af-trait">
            ${LORE.term(p.term)}
            <p class="af-effect">${esc(p.note)}</p>
            ${p.origin ? `<p class="af-origin">${esc(p.origin)}</p>` : ''}
          </div>`).join('')}</div>`
      : `<div class="af-empty">
          <b>未觉醒</b>
          <p>原始状态「伊那正铭」尚未附着火之灾兽·祸斗的嗔火。</p>
        </div>`;

    return `
    <div class="wrap" style="--gl:${d.glow || '214,56,95'}">
      ${LORE.crumb(['设定集', '神器', d.name])}

      <section class="hero" aria-label="神器资料">
        <div class="portrait night af-enter-h">
          <div class="amist" aria-hidden="true"><i></i><i></i><i></i></div>
          <div class="gleam" aria-hidden="true"></div>
          <div class="ghost" aria-hidden="true">${esc(d.ghost)}</div>
          ${d.image ? `<img class="art" src="${esc(d.image)}" alt="${esc(d.name)}">` : ''}
          <div class="seal" aria-hidden="true">${esc(d.seal)}</div>
          <div class="scroll-cue" aria-hidden="true"><i></i>向下滑动</div>
        </div>

        <div class="card af-hero-card af-enter-c">
          <div class="af-topbar">
            <div class="titleline" style="flex:1;min-width:180px">
              <span class="tag gold">${esc(d.label)}</span>
              <span class="tag${activeKey === 'current' ? ' accent' : ''}">${esc(d.stateTag)}</span>
            </div>
            <div class="af-seg" role="tablist" aria-label="切换器物形态">
              ${STATES.map((s, i) => `
                <button type="button" class="af-seg-btn${s.key === activeKey ? ' on' : ''}" role="tab" aria-pressed="${s.key === activeKey}" data-state-idx="${i}">
                  <span>${esc(s.stateTag)}</span>
                  <b>${esc(s.tabLabel)}</b>
                </button>`).join('')}
            </div>
          </div>

          <div class="af-title-row">
            <h1 class="name">${esc(d.name)}</h1>
            <div class="af-rank-pill">${LORE.rank(d.rank)}<span>品阶</span></div>
          </div>

          <p class="quote af-lead">${esc(d.epithet)}</p>

          <div class="af-alias">
            <span class="af-alias-l">别称</span>
            ${LORE.tags(d.aliases)}
          </div>

          ${LORE.facts(d.facts)}
        </div>
      </section>

      ${LORE.sec('detail', '形制与异能', '外观特征与词条效果', `
        <div class="af-duo">
          <div class="panel">
            <h3>形制与外观</h3>
            <p class="sub">尺寸、装具与当前形态表现</p>
            <dl class="af-specs">
              ${d.specs.map(([k, v, isNum]) => `
                <div class="af-spec-row">
                  <dt>${esc(k)}</dt>
                  <dd class="${isNum ? 'af-spec-num' : ''}">${esc(v)}</dd>
                </div>`).join('')}
            </dl>
          </div>
          <div class="panel af-trait-panel">
            <h3>附带词条</h3>
            <p class="sub">${d.passives && d.passives.length ? '鼠标移至词条上可查看完整说明' : '原始形态'}</p>
            ${passiveHTML}
          </div>
        </div>`)}

      ${LORE.sec('forge', '铸造与传说', '', `
        <div class="af-forge">
          <div class="bq af-story">
            ${d.legend.map(p => `<p>${esc(p)}</p>`).join('')}
          </div>
          <div class="panel">
            <h3>所用素材</h3>
            <p class="sub">构成刀身与觉醒形态的材料</p>
            <div class="af-mats">
              ${d.materials.map(([n, c, r]) => `
                <div class="af-mat-row">
                  <div class="af-mat-main">
                    <b>${esc(n)}</b>
                    <span>${esc(c)}</span>
                  </div>
                  ${r ? LORE.rank(r) : ''}
                </div>`).join('')}
            </div>
          </div>
        </div>`)}

      ${LORE.sec('rel', '相关设定', '与本器物关联的人物、灾兽与势力', `
        <div class="af-rel-grid">
          ${d.related.map(r => `
            <a class="af-rel-card${r.cls ? ' ' + r.cls : ''}" href="#">
              <span class="af-rel-kind">${esc(r.kind)}</span>
              <b class="af-rel-name">${esc(r.name)}</b>
              ${r.sub ? `<span class="af-rel-sub">${esc(r.sub)}</span>` : ''}
              <i class="af-rel-ar" aria-hidden="true">↗</i>
            </a>`).join('')}
        </div>`)}
    </div>`;
  }

  function init(root, d) {
    // 切换状态
    root.querySelectorAll('[data-state-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        LORE.mount('artifact', root, STATES[+btn.dataset.stateIdx]);
      });
    });

    // 滑动动画：标题横扫、文字由虚入实、规格与素材侧滑、关联卡片错落浮现
    LORE.reveal(root, '.sec-h', 'wipe');
    LORE.reveal(root, '.af-story p', 'blur');
    LORE.reveal(root, '.af-spec-row, .af-mat-row', 'slide-r');
    LORE.reveal(root, '.panel, .af-story, .af-rel-card');

    // 数字滚动（例如全长 105 cm）
    LORE.once([...root.querySelectorAll('.af-spec-num')], el => LORE.count(el, el.textContent, 900));
  }

  LORE.pages.artifact = {
    label: '神器',
    data: STATES[0],
    samples: STATES,
    terms: TERMS,
    noReveal: true,
    html,
    init,
    css: `
      .af-hero-card{display:flex;flex-direction:column;gap:0}
      .af-topbar{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:6px}
      .af-seg{display:inline-flex;border:1px solid var(--line);background:var(--surface-2);padding:3px;gap:3px}
      .af-seg-btn{display:flex;flex-direction:column;align-items:flex-start;padding:5px 14px;border:0;background:transparent;cursor:pointer;text-align:left;line-height:1.25;color:var(--muted);transition:background .18s,color .18s,transform .15s}
      .af-seg-btn span{font-size:11px;letter-spacing:.04em;opacity:.85}
      .af-seg-btn b{font-family:var(--font-display);font-size:13.5px;font-weight:900;color:var(--ink)}
      .af-seg-btn:hover{background:color-mix(in srgb,var(--accent) 8%,var(--surface))}
      .af-seg-btn.on{background:var(--surface);box-shadow:0 2px 8px -2px rgba(26,31,60,.18);color:var(--accent)}
      .af-seg-btn.on b{color:var(--accent)}

      .af-title-row{display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-top:8px}
      .af-title-row .name{margin:0}
      .af-rank-pill{display:inline-flex;align-items:center;gap:8px;padding:4px 10px 4px 4px;background:var(--surface-2);border:1px solid var(--line);font-size:12px;color:var(--muted)}
      .af-lead{margin-top:16px;font-size:16px;line-height:1.75}
      .af-alias{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:16px}
      .af-alias-l{font-size:12.5px;color:var(--muted);margin-right:2px}
      .af-hero-card .facts{margin-top:20px}

      .af-duo{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px;align-items:stretch}
      .af-specs{display:grid;gap:0;margin:0}
      .af-spec-row{display:grid;grid-template-columns:84px minmax(0,1fr);gap:14px;padding:12px 0;border-bottom:1px dashed var(--line);align-items:baseline}
      .af-spec-row:last-child{border-bottom:0;padding-bottom:0}
      .af-spec-row dt{font-size:13px;color:var(--muted)}
      .af-spec-row dd{font-size:14.5px;line-height:1.65;color:var(--ink)}
      .af-spec-row dd.af-spec-num{font-family:var(--font-display);font-weight:900;font-size:21px;line-height:1.2;color:var(--gold);font-variant-numeric:tabular-nums}

      .af-trait-panel{display:flex;flex-direction:column}
      .af-trait{gap:10px}
      .af-effect{font-size:15px!important;line-height:1.75;color:var(--ink)!important;font-weight:500}
      .af-origin{font-size:13.5px!important;line-height:1.7;color:var(--muted)!important;padding-top:10px;border-top:1px dashed var(--line)}
      .af-empty{background:var(--surface-2);border:1px dashed var(--line);padding:20px 22px;display:grid;gap:4px}
      .af-empty b{font-family:var(--font-display);font-size:15px;color:var(--ink)}
      .af-empty p{font-size:13.5px;color:var(--muted)}

      .af-forge{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(0,1fr);gap:24px;align-items:stretch}
      .af-story{border-left-color:var(--gold);display:grid;gap:14px;align-content:center}
      .af-story p{font-size:15.5px;line-height:1.95}
      .af-mats{display:grid;gap:12px}
      .af-mat-row{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:12px 14px;background:var(--surface-2);border-left:3px solid var(--gold)}
      .af-mat-main{display:grid;gap:2px}
      .af-mat-main b{font-family:var(--font-display);font-size:15.5px;color:var(--ink)}
      .af-mat-main span{font-size:12.5px;color:var(--muted)}

      .af-rel-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:14px}
      .af-rel-card{position:relative;display:grid;gap:4px;align-content:start;padding:16px 34px 16px 18px;background:var(--surface);border:1px solid var(--line);border-top:3px solid var(--line);box-shadow:var(--shadow);text-decoration:none;transition:border-color .18s,transform .18s}
      .af-rel-card.accent{border-top-color:var(--accent)}
      .af-rel-card.gold{border-top-color:var(--gold)}
      .af-rel-card.teal{border-top-color:var(--teal)}
      .af-rel-card:hover{border-color:var(--accent);transform:translateY(-3px)}
      .af-rel-kind{font-size:11.5px;color:var(--muted);letter-spacing:.08em}
      .af-rel-name{font-family:var(--font-display);font-weight:900;font-size:16.5px;color:var(--ink);line-height:1.35}
      .af-rel-sub{font-size:12.5px;color:var(--muted)}
      .af-rel-ar{position:absolute;top:14px;right:14px;font-style:normal;font-size:13px;color:var(--muted);opacity:.65;transition:transform .18s,color .18s,opacity .18s}
      .af-rel-card:hover .af-rel-ar{color:var(--accent);opacity:1;transform:translate(2px,-2px)}

      @media (max-width:860px){
        .af-duo,.af-forge{grid-template-columns:minmax(0,1fr)}
        .af-topbar{flex-direction:column;align-items:stretch}
        .af-seg{width:100%}.af-seg-btn{flex:1}
      }
      @media (max-width:560px){
        .af-spec-row{grid-template-columns:minmax(0,1fr);gap:2px}
        .af-rel-grid{grid-template-columns:minmax(0,1fr)}
      }
    `
  };
})(window.LORE);
