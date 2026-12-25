/* 设定集收集 · 页面交互 v1。依赖 collect-core.js。
 * InkCollectUI.mount({ host, store, seasonId, seasonLabel, target, names, detailUrl, getFlip })
 *   host：稳定的阅读器容器（#flipWrap），只绑定一次，翻页组件销毁重建不影响 */
(function (g) {
  'use strict';
  function mount(o) {
    var store = o.store, doc = o.host.ownerDocument;
    var layer = doc.createElement('div'); layer.className = 'ink-layer';
    var live = doc.createElement('div'); live.className = 'ink-sr'; live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite');
    doc.body.appendChild(layer); doc.body.appendChild(live);
    var timer = 0, card = null, down = null, muteUntil = 0;
    var name = function (id) { return o.names[id] || id; };

    function paint() {
      o.host.querySelectorAll('.ink-star').forEach(function (el) {
        var got = store.has(o.seasonId, el.dataset.entry);
        el.classList.toggle('is-got', got);
        el.setAttribute('aria-label', name(el.dataset.entry) + (got ? '，已收集' : '，可收集的设定'));
      });
    }
    function dismiss(animate) {
      clearTimeout(timer);
      if (card) {
        var old = card; card = null;
        if (animate === true && !g.matchMedia('(prefers-reduced-motion: reduce)').matches && !doc.documentElement.classList.contains('ink-still')) {
          old.classList.add('ink-toast--out');
          setTimeout(function () { old.remove(); }, 210);
        } else old.remove();
      }
      if (animate !== true) layer.querySelectorAll('.ink-toast--out').forEach(function (n) { n.remove(); });
      live.textContent = '';
    }
    function el(tag, cls, text) {
      var n = doc.createElement(tag); n.className = cls; if (text) n.textContent = text; return n;
    }
    var arm = function () { clearTimeout(timer); timer = setTimeout(function () { dismiss(true); }, 3000); };
    function firstToast(id, fresh) {
      dismiss();
      layer.querySelectorAll('.ink-toast--out').forEach(function (n) { n.remove(); });
      var rec = store.record(o.seasonId, id);
      var title = fresh ? '设定集已收集' : '这一条已经收集过了';
      var line = name(id) + '　' + store.count(o.seasonId) + ' / ' + o.target;
      var state = !store.persistent ? '浏览器未允许本机存储，关闭页面后会丢失'
        : rec && rec.synced ? '已同步到账号'
        : store.uid ? '本机保存 · 待同步' : '本机保存（游客）';
      card = el('div', 'ink-toast ink-toast--first');
      card.appendChild(el('div', 'ink-toast__title', title));
      card.appendChild(el('div', 'ink-toast__season', o.seasonLabel));
      card.appendChild(el('div', 'ink-toast__line', line));
      card.appendChild(el('div', 'ink-toast__state', state));
      if (!store.uid) card.appendChild(el('div', 'ink-toast__login', '请登录您的犬笠工作室账号，以同步设定集收集进度。'));
      var a = el('a', 'ink-toast__link', '查看设定集 ›');
      a.href = o.detailUrl(id); a.target = '_blank'; a.rel = 'noopener';
      card.appendChild(a);
      card.addEventListener('pointerenter', function () { clearTimeout(timer); });
      card.addEventListener('pointerleave', arm);
      card.addEventListener('focusin', function () { clearTimeout(timer); });
      card.addEventListener('focusout', arm);
      layer.appendChild(card);
      live.textContent = title + '，' + o.seasonLabel + '，' + line + '，' + state;
      arm();
    }
    function toast(id, fresh) {
      dismiss();
      layer.querySelectorAll('.ink-toast--out').forEach(function (n) { n.remove(); });
      var count = store.count(o.seasonId);
      if (fresh && count === 1) { firstToast(id, fresh); return; }
      var line = (fresh ? '已收集 ' : '已收集过 · ') + count + '/' + o.target + ' · 还差 ' + Math.max(0, o.target - count);
      card = el('div', 'ink-toast');
      card.appendChild(el('div', 'ink-toast__line', line));
      if (!store.persistent) card.appendChild(el('div', 'ink-toast__login', '本机存储不可用，进度暂时无法保存。'));
      layer.appendChild(card);
      live.textContent = o.seasonLabel + '，' + name(id) + '，' + line + (!store.persistent ? '。本机存储不可用。' : '');
      timer = setTimeout(function () { dismiss(true); }, !store.persistent ? 3400 : 1900);
    }
    function activate(star) {
      var id = star.dataset.entry;
      var fresh = store.collect(o.seasonId, id);
      if (fresh) {
        o.host.querySelectorAll('.ink-star[data-entry="' + CSS.escape(id) + '"]').forEach(function (n) {
          n.classList.add('is-gathering');
          setTimeout(function () { n.classList.remove('is-gathering'); }, 650);
        });
      }
      paint(); toast(id, fresh);
    }
    var starOf = function (e) { return e.target && e.target.closest ? e.target.closest('.ink-star') : null; };

    o.host.addEventListener('click', function (e) {
      var s = starOf(e); if (!s) return;
      e.preventDefault(); e.stopPropagation();
      if (Date.now() >= muteUntil) activate(s);
    });
    o.host.addEventListener('keydown', function (e) {
      var s = starOf(e); if (!s || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault(); e.stopPropagation();
      if (!e.repeat) activate(s);
    });
    /* StPageFlip 会忽略起点在 <a> 上的手势，这里把从星标起手的滑动补回去 */
    o.host.addEventListener('pointerdown', function (e) {
      down = starOf(e) ? { x: e.clientX, y: e.clientY } : null;
    });
    o.host.addEventListener('pointerup', function (e) {
      if (!down) return;
      var dx = e.clientX - down.x, dy = e.clientY - down.y; down = null;
      if (Math.hypot(dx, dy) < 12) return;
      muteUntil = Date.now() + 350;
      var flip = o.getFlip && o.getFlip();
      if (flip && Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) { if (dx < 0) flip.flipNext(); else flip.flipPrev(); }
    });
    o.host.addEventListener('pointercancel', function () { down = null; });

    var onHide = function () { doc.documentElement.classList.toggle('ink-hidden', doc.hidden); };
    doc.addEventListener('visibilitychange', onHide);
    g.addEventListener('online', function () { store.sync(); });
    g.addEventListener('storage', function (e) { if (e.key && e.key.indexOf('inukasa.collect.') === 0) store.refresh(); });
    store.subscribe(paint);
    paint();
    return { paint: paint, dismiss: dismiss };
  }
  g.InkCollectUI = { mount: mount };
})(window);
