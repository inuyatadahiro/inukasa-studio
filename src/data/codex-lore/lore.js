/* 设定集通用脚本：词条、悬浮提示、六边形图、页面挂载。
   每个设定页（pages/*.js）只负责自己的 data 和排版，通用部分都在这里。 */
(function (root) {
  'use strict';
  const LORE = { pages: {}, terms: {}, RANKS: ['E', 'C', 'B', 'A', 'A+', 'A++', 'EX'] };
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  LORE.esc = esc;

  /* ---------- 词条 ---------- */
  LORE.registerTerms = obj => Object.assign(LORE.terms, obj);
  const rankEffect = (rank, effect) => {
    const fx = window.CODEX_LORE_CONTEXT?.rankFx;
    return rank === 'EX∞超越！' && effect && fx && Object.prototype.hasOwnProperty.call(fx,effect) && fx[effect] ? effect : '';
  };
  const rankEffectAttr = (rank, effect) => {
    const key = rankEffect(rank,effect);
    return key ? ` data-rank-effect="${esc(key)}"` : '';
  };
  const rankContent = (rank, effect) => {
    const key = rankEffect(rank,effect);
    const fx = key ? window.CODEX_LORE_CONTEXT.rankFx[key] : '';
    return fx ? fx + `<span class="rank-fx-text">${esc(rank)}</span>` : esc(rank);
  };
  LORE.term = key => {
    const t = LORE.terms[key];
    if (!t) return `<button class="term" type="button" data-term="${esc(key)}" data-rank="E"><span class="rk">?</span><span class="nm">${esc(key)}</span></button>`;
    return `<button class="term" type="button" data-term="${esc(key)}" data-rank="${esc(t.rank)}"${rankEffectAttr(t.rank,t.rankEffect)}><span class="rk">${rankContent(t.rank,t.rankEffect)}</span><span class="nm">${esc(t.name)}</span></button>`;
  };
  LORE.rank = (r, effect) => `<span class="rkb" data-rank="${esc(r)}"${rankEffectAttr(r,effect)}>${rankContent(r,effect)}</span>`;
  LORE.gradeOf = v => v >= 98 ? 'EX' : v >= 88 ? 'A++' : v >= 75 ? 'A+' : v >= 60 ? 'A' : v >= 40 ? 'B' : v >= 20 ? 'C' : 'E';
  LORE.legend = () => {
    const col = { E: '--r-E', C: '--r-C', B: '--r-B', A: '--r-A', 'A+': '--r-Ap', 'A++': '--r-App' };
    return '<div class="legend">等级 ' + LORE.RANKS.map((r, i) => {
      const st = r === 'EX' ? 'style="background:linear-gradient(100deg,#D9A23A,#E0476F,#7A58DB,#2FB3BB)"' : `style="--c:var(${col[r]})"`;
      return `<i ${st}>${r}</i>` + (i < LORE.RANKS.length - 1 ? '<span class="sep">&lt;</span>' : '');
    }).join('') + '</div>';
  };

  /* ---------- 小部件 ---------- */
  LORE.sec = (id, title, small, inner) =>
    `<section aria-labelledby="h-${id}"><div class="sec-h"><h2 id="h-${id}">${esc(title)}</h2>${small ? `<small>${esc(small)}</small>` : ''}<span class="rule"></span></div>${inner}</section>`;
  LORE.facts = arr => `<dl class="facts">${arr.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  LORE.crumb = arr => `<nav class="crumb" aria-label="面包屑">${arr.map((x, i) => i === arr.length - 1 ? `<b>${esc(x)}</b>` : `<a href="${esc(i === 0 ? '/codex' : window.CODEX_LORE_CONTEXT?.seasonHref || '/codex')}">${esc(x)}</a><span>/</span>`).join('')}</nav>`;
  LORE.tags = (arr, cls = '') => arr.map(t => `<span class="tag ${cls}">${esc(t)}</span>`).join('');
  LORE.slot = (label, hint) => `<div class="slot"><strong>${esc(label)}</strong><span>${hint}</span></div>`;
  LORE.nums = arr => `<div class="nums">${arr.map(([k, v]) => `<div class="num"><b>${esc(v)}</b><span>${esc(k)}</span></div>`).join('')}</div>`;
  LORE.entryHref = text => window.CODEX_LORE_CONTEXT?.links?.[text] || '';
  LORE.link = (text, cls = '') => { const href=LORE.entryHref(text); return href ? `<a class="tag link ${cls}" href="${esc(href)}">${esc(text)}</a>` : `<span class="tag ${cls}">${esc(text)}</span>`; };

  /* ---------- 悬浮提示（全局只绑一次） ---------- */
  function ensureTip() {
    if (document.getElementById('tip')) return;
    const tip = document.createElement('div');
    tip.id = 'tip'; tip.setAttribute('role', 'tooltip');
    document.body.appendChild(tip);
    const colorVar = { E: '--r-E', C: '--r-C', B: '--r-B', A: '--r-A', 'A+': '--r-Ap', 'A++': '--r-App', EX: '--gold' };
    let tipCleanup = [];
    const cleanTip = () => { tipCleanup.forEach(f => f()); tipCleanup = []; };
    const show = el => {
      cleanTip();
      const key = el.dataset.term, t = LORE.terms[key], rank = t ? t.rank : 'E';
      tip.dataset.rank = rank;
      const effect=rankEffect(rank,t?.rankEffect); if(effect)tip.dataset.rankEffect=effect; else delete tip.dataset.rankEffect;
      tip.style.setProperty('--c', `var(${colorVar[rank] || '--r-E'})`);
      tip.innerHTML = t ? `
        <div class="th"><b>${esc(t.name)}</b><span class="rk" ${rank === 'EX' ? 'style="background:linear-gradient(100deg,#D9A23A,#E0476F,#7A58DB,#2FB3BB)"' : ''}>${rankContent(rank,t.rankEffect)}</span><span class="kind">${esc(t.kind || '')}</span></div>
        <p>${esc(t.desc || '')}</p>
        ${t.effects && t.effects.length ? `<ul>${t.effects.map(([a, b]) => `<li><span>${esc(a)}</span><span>${esc(b)}</span></li>`).join('')}</ul>` : ''}`
        : `<div class="th"><b>${esc(key)}</b></div><p class="none">这个词条还没有登记。</p>`;
      const r = el.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
      const x = Math.min(Math.max(12, r.left), window.innerWidth - tw - 12);
      let y = r.bottom + 10;
      if (y + th > window.innerHeight - 12) y = Math.max(12, r.top - th - 10);
      tip.style.left = x + 'px'; tip.style.top = y + 'px'; tip.classList.add('on');
      window.mountCodexAttributeBadges?.(tip, f=>tipCleanup.push(f));
    };
    const hide = () => {tip.classList.remove('on'); cleanTip();};
    document.addEventListener('mouseover', e => { const t = e.target.closest('.term'); if (t) show(t); });
    document.addEventListener('mouseout', e => { if (e.target.closest('.term')) hide(); });
    document.addEventListener('focusin', e => { const t = e.target.closest('.term'); if (t) show(t); });
    document.addEventListener('focusout', e => { if (e.target.closest('.term')) hide(); });
    document.addEventListener('click', e => { const t = e.target.closest('.term'); t ? show(t) : hide(); });
    window.addEventListener('scroll', hide, { passive: true });
  }

  /* ---------- 动效工具 ---------- */
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  LORE.reduce = reduce;
  LORE._off = [];
  LORE.onCleanup = f => LORE._off.push(f);
  /* 滚动 / 缩放时按帧回调 */
  LORE.frame = function (fn) {
    let t = false;
    const run = () => { t = false; fn(); }, on = () => { if (!t) { t = true; requestAnimationFrame(run); } };
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
    fn();
    const off = () => { removeEventListener('scroll', on); removeEventListener('resize', on); };
    LORE.onCleanup(off); return off;
  };
  /* 进入视口时加 .in（元素先加 .rv，默认可见，只有 JS 生效时才先隐藏） */
  LORE.reveal = function (root, sel, cls) {
    if (reduce() || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .1, rootMargin: '0px 0px -6% 0px' });
    root.querySelectorAll(sel).forEach(el => {
      if (el.classList.contains('rv')) return;
      const i = [...el.parentNode.children].indexOf(el);
      el.style.setProperty('--d', Math.min(i, 6) * 70 + 'ms');
      el.classList.add('rv'); if (cls) el.classList.add(cls);
      io.observe(el);
    });
    LORE.onCleanup(() => io.disconnect());
  };
  /* 数字滚动：保留前后缀，只滚动数字 */
  LORE.count = function (el, text, ms) {
    text = String(text); const m = text.match(/-?\d[\d,]*\.?\d*/);
    if (!m || reduce()) { el.textContent = text; return; }
    const raw = m[0], target = parseFloat(raw.replace(/,/g, '')), dec = (raw.split('.')[1] || '').length, comma = raw.includes(',');
    const pre = text.slice(0, m.index), post = text.slice(m.index + raw.length), id = (el._c = (el._c || 0) + 1), t0 = performance.now(), dur = ms || 1100;
    (function step(t) {
      if (el._c !== id) return;
      const k = Math.min(1, (t - t0) / dur), v = target * (1 - Math.pow(1 - k, 3));
      let s = v.toFixed(dec); if (comma) s = Number(s).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
      el.textContent = pre + s + post; if (k < 1) requestAnimationFrame(step);
    })(t0);
  };
  /* 元素进入视口时触发一次 */
  LORE.once = function (els, fn) {
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { fn(e.target); io.unobserve(e.target); } }), { threshold: .35 });
    els.forEach(e => io.observe(e)); LORE.onCleanup(() => io.disconnect());
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  LORE.clamp = clamp;
  LORE.ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const AUTO = '.sec-h, .panel, .mini, .day, .side, .bq, .truth, .org, .hist li, .evl li, .tl li, .num, .vs, .chain';

  /* ---------- 挂载 ---------- */
  LORE.mount = function (name, container, data) {
    LORE._off.forEach(f => { try { f(); } catch (e) {} }); LORE._off = [];
    ensureTip();
    const page = LORE.pages[name];
    data = data || page.data;
    if (page.terms) LORE.registerTerms(page.terms);
    if (data.terms) LORE.registerTerms(data.terms);
    document.title = (data.name || page.label) + '｜设定集';
    let st = document.getElementById('page-css');
    if (!st) { st = document.createElement('style'); st.id = 'page-css'; document.head.appendChild(st); }
    st.textContent = page.css || '';
    container.innerHTML = page.html(data);
    if (page.init) page.init(container, data);
    let prog = document.querySelector('.aprog');
    if (!prog) { prog = document.createElement('div'); prog.className = 'aprog'; prog.setAttribute('aria-hidden', 'true'); prog.innerHTML = '<i></i>'; document.body.prepend(prog); }
    const progBar = prog.querySelector('i');
    LORE.frame(() => {
      const h = document.documentElement.scrollHeight - innerHeight;
      progBar.style.transform = `scaleX(${h > 0 ? clamp(scrollY / h, 0, 1) : 0})`;
    });
    if (!page.noReveal) LORE.reveal(container, AUTO);
    if (!reduce()) {
      const gh = [...container.querySelectorAll('.ghost')];
      if (gh.length) LORE.frame(() => gh.forEach(g => g.style.transform = `translateY(${Math.min(scrollY, 900) * .12}px)`));
    }
  };
  root.LORE = LORE;
})(window);
