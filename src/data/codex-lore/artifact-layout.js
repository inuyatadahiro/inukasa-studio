/* 神器共用页（去游戏化数值，保留优化排版与滚动/视差/雾气/扫光动态效果）。 */
(function (LORE) {
  'use strict';
  const { esc } = LORE;

  const {states: STATES, terms: TERMS} = window.CODEX_RELIC_DATA;

  function html(d) {
    const activeKey = d.key || 'current';
    const passiveHTML = d.passives && d.passives.length
      ? `<div class="plist">${d.passives.map(p => `
          <div class="prow af-trait">
            ${LORE.term(p.term)}
            <p class="af-effect">${LORE.elementText(p.note)}</p>
            ${p.origin ? `<p class="af-origin">${LORE.elementText(p.origin,false)}</p>` : ''}
          </div>`).join('')}</div>`
      : `<div class="af-empty">
          <b>${esc(d.emptyPassiveTitle || (d.key === 'origin' ? '未觉醒' : '暂无资料'))}</b>
          <p>${esc(d.emptyPassiveText || (d.key === 'origin' && d.name === '伊那正铭' ? '原始状态「伊那正铭」尚未附着火之灾兽·祸斗的嗔火。' : '附带词条尚未录入。'))}</p>
        </div>`;

    return `
    <div class="wrap" style="--gl:${d.glow || '214,56,95'}">
      ${LORE.crumb(['设定集', '神器', d.name])}

      <section class="hero" aria-label="神器资料">
        <div class="af-portrait-col">
        <div class="portrait night af-enter-h">
          <div class="amist" aria-hidden="true"><i></i><i></i><i></i></div>
          <div class="gleam" aria-hidden="true"></div>
          <div class="ghost" aria-hidden="true">${esc(d.ghost)}</div>
          ${d.image ? `<img class="art" src="${esc(d.image)}" alt="${esc(d.name)}">` : ''}
          ${d.seal ? `<div class="seal" aria-hidden="true">${esc(d.seal)}</div>` : ''}
          <div class="scroll-cue" aria-hidden="true"><i></i>向下滑动</div>
        </div>
        <div class="artist-credit">画师：${esc(d.artist || '暂时没有预约画师，请等待后续更新')}</div>
        </div>

        <div class="card af-hero-card af-enter-c">
          <div class="af-topbar">
            <div class="titleline af-status-line">
              <span class="tag gold">${esc(d.label)}</span>
              <span class="tag${activeKey === 'current' ? ' accent' : ''}">${esc(d.stateTag)}</span>
              ${d.element ? window.CODEX_LORE_CONTEXT.badges?.[d.element] || '' : ''}
            </div>
            ${STATES.length > 1 ? `<div class="af-seg" role="tablist" aria-label="切换器物形态">
              ${STATES.map((s, i) => `
                <button type="button" class="af-seg-btn${s.key === activeKey ? ' on' : ''}" role="tab" aria-selected="${s.key === activeKey}" data-state-idx="${i}">
                  <span>${esc(s.stateTag)}</span>
                  <b>${esc(s.tabLabel)}</b>
                </button>`).join('')}
            </div>` : ''}
          </div>

          <div class="af-title-row">
            ${d.romanName || d.kana ? `<div class="af-title-copy"><h1 class="name">${esc(d.displayName || d.name)}</h1>${d.romanName ? `<div class="af-roman">${esc(d.romanName)}</div>` : ''}${d.kana ? `<div class="af-kana" lang="ja">${esc(d.kana)}</div>` : ''}</div>` : `<h1 class="name">${esc(d.name)}</h1>`}
            <div class="af-rank-block"><div class="af-rank-pill">${LORE.rank(d.rank,d.rankEffect ?? (activeKey === 'current' ? window.CODEX_LORE_CONTEXT.qualityEffect : undefined))}<span>品阶</span></div>${d.rankNote ? `<small class="af-rank-note">${esc(d.rankNote)}</small>` : ''}</div>
          </div>

          <p class="quote af-lead">${esc(d.epithet)}</p>

          ${d.aliases?.length ? `<div class="af-alias">
            <span class="af-alias-l">别称</span>
            ${LORE.tags(d.aliases)}
          </div>` : ''}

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
            <p class="sub">${d.passives && d.passives.length ? '点击或悬停词条查看完整说明' : '原始形态'}</p>
            ${passiveHTML}
          </div>
        </div>`)}

      ${LORE.sec('forge', '铸造与传说', '', `
        <div class="af-forge">
          <div class="bq af-story">
            ${d.legend?.length ? d.legend.map(p => `<p>${esc(p)}</p>`).join('') : '<p class="af-empty-lore">铸造与传说暂无资料，敬请期待后续更新。</p>'}
          </div>
          <div class="panel">
            <h3>所用素材</h3>
            <p class="sub">${esc(d.materialsSubtitle || '构成刀身与觉醒形态的材料')}</p>
            <div class="af-mats">
              ${d.materials.map(([n, c, r, effect]) => `
                <div class="af-mat-row">
                  <div class="af-mat-main">
                    <b>${esc(n)}</b>
                    <span>${esc(c)}</span>
                  </div>
                  ${r ? LORE.rank(r,effect) : ''}
                </div>`).join('')}
            </div>
          </div>
        </div>`)}

      ${LORE.sec('rel', '持有者', d.timelineSubtitle || '传承与觉醒', `
        <ol class="af-timeline" aria-label="器物传承时间线">
          ${(d.timeline || []).map((r, i) => `
            <li class="af-timeline-step ${esc(r.cls || '')}">
              <span class="af-timeline-marker" aria-hidden="true"></span>
              <div class="af-timeline-content">
                ${r.narrative ? `<b class="af-timeline-name af-timeline-narrative">${glitchMarkup(r.narrative)}</b>` : `
                ${LORE.entryHref(r.name) ? `<a class="af-timeline-name" href="${esc(LORE.entryHref(r.name))}">${esc(r.name)} <span aria-hidden="true">↗</span></a>` : `<b class="af-timeline-name">${esc(r.name)}</b>`}
                <span class="af-timeline-role">${esc(r.role)}</span>`}
              </div>
              ${i < d.timeline.length - 1 ? '<span class="af-timeline-arrow" aria-hidden="true">↓</span>' : ''}
            </li>`).join('')}
        </ol>`)}
    </div>`;
  }

  function init(root, d) {
    // The shared badge renderer is remounted and disposed with the form.
    window.mountCodexAttributeBadges?.(root, LORE.onCleanup);
    const glitchGroups = root.querySelectorAll('.af-timeline-narrative');
    if (glitchGroups.length && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => entries.forEach(entry => {
        entry.target.dataset.glitchVisible = String(entry.isIntersecting);
      }), {rootMargin:'120px'});
      glitchGroups.forEach(el => { el.dataset.glitchVisible='false'; observer.observe(el); });
      LORE.onCleanup(() => observer.disconnect());
    }
    // 切换状态
    root.querySelectorAll('[data-state-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const index = +btn.dataset.stateIdx, hadFocus = document.activeElement === btn;
        LORE.mount('artifact', root, STATES[index]);
        if (hadFocus) root.querySelector('[data-state-idx="'+index+'"]')?.focus({preventScroll:true});
      });
    });

    // 滑动动画：标题横扫、文字由虚入实、规格与素材侧滑、关联卡片错落浮现
    LORE.reveal(root, '.sec-h', 'wipe');
    LORE.reveal(root, '.af-story p', 'blur');
    LORE.reveal(root, '.af-spec-row, .af-mat-row', 'slide-r');
    LORE.reveal(root, '.panel, .af-story, .af-timeline-step');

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
      .af-portrait-col{display:flex;flex-direction:column;gap:10px;min-width:0}
      .af-portrait-col .artist-credit{align-self:flex-end;max-width:100%;margin:0;box-sizing:border-box}
      .af-status-line{flex:1;min-width:0;gap:10px}
      .af-status-line .equipment-attribute{flex:none}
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
      .af-title-copy{min-width:0}
      .af-title-copy .name{font-size:clamp(32px,5.5vw,60px);letter-spacing:.025em}
      .af-roman{font-family:var(--font-display);font-size:clamp(16px,2.4vw,23px);color:var(--muted);margin-top:4px}
      .af-kana{font-size:13px;color:var(--muted);letter-spacing:.06em;margin-top:3px}
      .af-rank-block{display:grid;justify-items:start;gap:5px;max-width:100%}
      .af-rank-note{color:var(--muted);font-size:12px}
      .af-empty-lore{color:var(--muted);font-style:italic}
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
      .af-mat-main{display:grid;gap:2px;min-width:0}.af-mat-row .rkb{flex:none;max-width:100%}
      .af-mat-main b{font-family:var(--font-display);font-size:15.5px;color:var(--ink)}
      .af-mat-main span{font-size:12.5px;color:var(--muted)}

      .af-timeline{list-style:none;margin:0;padding:clamp(20px,4vw,38px) clamp(18px,5vw,52px);background:var(--surface);border:1px solid var(--line);box-shadow:var(--shadow)}
      .af-timeline-step{position:relative;display:grid;grid-template-columns:20px minmax(0,1fr);column-gap:clamp(14px,3vw,26px);align-items:center;min-height:65px;padding:8px 0 34px}
      .af-timeline-step:last-child{padding-bottom:8px}
      .af-timeline-step:not(:last-child)::before{content:"";position:absolute;left:9px;top:29px;bottom:-29px;width:1px;background:linear-gradient(var(--line),var(--gold));opacity:.8}
      .af-timeline-marker{position:relative;z-index:1;width:15px;height:15px;margin-left:2px;background:var(--surface);border:2px solid var(--gold);transform:rotate(45deg);box-shadow:0 0 0 4px var(--surface)}
      .af-timeline-step.accent .af-timeline-marker{border-color:var(--accent);background:var(--accent);box-shadow:0 0 12px color-mix(in srgb,var(--accent) 38%,transparent)}
      .af-timeline-content{display:flex;justify-content:space-between;align-items:baseline;gap:10px 24px;flex-wrap:wrap;padding:11px 0;border-bottom:1px solid var(--line)}
      .af-timeline-name{font-family:var(--font-display);font-size:clamp(19px,3.5vw,25px);font-weight:900;line-height:1.35;color:var(--ink);text-decoration:none}
      a.af-timeline-name:hover,a.af-timeline-name:focus-visible{color:var(--accent);text-decoration:underline}
      .af-timeline-name > span[aria-hidden="true"]{font-size:12px;color:var(--muted);font-family:var(--font-body)}
      .af-timeline-narrative{min-width:0;max-width:100%;overflow-wrap:anywhere;line-height:1.65}
      .af-timeline-role{color:var(--muted);font-size:14px;letter-spacing:.06em}
      .af-timeline-step.accent .af-timeline-name,.af-timeline-step.accent .af-timeline-role{color:var(--accent)}
      .af-timeline-arrow{position:absolute;bottom:0;left:2px;z-index:1;background:var(--surface);color:var(--gold);width:16px;text-align:center;font-size:17px;line-height:20px}

      @media (max-width:860px){
        .af-duo,.af-forge{grid-template-columns:minmax(0,1fr)}
        .af-topbar{flex-direction:column;align-items:stretch}
        .af-seg{width:100%}.af-seg-btn{flex:1}
      }
      @media (max-width:560px){
        .af-spec-row{grid-template-columns:minmax(0,1fr);gap:2px}
        .af-mat-row{flex-wrap:wrap;gap:8px}.af-title-row{gap:10px}
        .af-timeline-content{gap:4px 10px}.af-timeline-role{font-size:13px}
      }
    `
  };
})(window.LORE);
