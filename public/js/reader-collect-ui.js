/* 设定集收集 · 页面交互 v5（金色关键词与星尘粒子）。依赖 reader-collect-core.js。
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
    var still = function () { return g.matchMedia('(prefers-reduced-motion: reduce)').matches || doc.documentElement.classList.contains('ink-still'); };
    var name = function (id) { return o.names[id] || id; };

    function paint() {
      o.host.querySelectorAll('.ink-star').forEach(function (el) {
        if (!el.hasAttribute('data-phase')) {
          // 每颗星各自随机的周期与起点，避免同步闪烁
          el.dataset.phase = '1';
          var t1 = 4.4 + Math.random() * 2.2, t2 = 5.6 + Math.random() * 2.8;
          el.style.setProperty('--t1', t1.toFixed(2) + 's');
          el.style.setProperty('--d1', (-Math.random() * t1).toFixed(2) + 's');
          el.style.setProperty('--t2', t2.toFixed(2) + 's');
          el.style.setProperty('--d2', (-Math.random() * t2).toFixed(2) + 's');
        }
        var got = store.has(o.seasonId, el.dataset.entry);
        el.classList.toggle('is-got', got);
        el.setAttribute('aria-label', name(el.dataset.entry) + (got ? '，已收集' : '，可收集的设定'));
      });
    }
    function dismiss(animate) {
      clearTimeout(timer);
      if (animate !== true && stopDust) stopDust();
      if (animate !== true) o.host.querySelectorAll('.ink-star.is-gathering').forEach(function (n) {
        n.classList.remove('is-gathering');
      });
      if (card) {
        var old = card; card = null;
        if (animate === true && !still()) {
          old.classList.add('ink-toast--out');
          setTimeout(function () { old.remove(); }, 360);
        } else old.remove();
      }
      if (animate !== true) layer.querySelectorAll('.ink-toast--out').forEach(function (n) { n.remove(); });
      live.textContent = '';
    }
    function el(tag, cls, text) {
      var n = doc.createElement(tag); n.className = cls; if (text) n.textContent = text; return n;
    }
    var arm = function () { clearTimeout(timer); timer = setTimeout(function () { dismiss(true); }, 5300); };
    function firstToast(id, fresh) {
      dismiss();
      layer.querySelectorAll('.ink-toast--out').forEach(function (n) { n.remove(); });
      var rec = store.record(o.seasonId, id);
      var title = fresh ? '设定集已收集' : '这一条已经收集过了';
      var line = name(id) + '　' + store.count(o.seasonId) + ' / ' + o.target;
      var state = !store.persistent ? '浏览器未允许本机存储，关闭页面后会丢失'
        : rec && rec.synced ? '已同步到账号'
        : store.uid ? '本机保存 · 待同步' : '本机保存（游客）';
      var count = store.count(o.seasonId);
      card = el('div', 'ink-toast ink-toast--first');
      card.appendChild(el('span', 'ink-toast__mark'));
      card.appendChild(el('div', 'ink-toast__title', title));
      card.appendChild(el('div', 'ink-toast__name', name(id)));
      card.appendChild(el('div', 'ink-toast__season', o.seasonLabel));
      var meter = el('div', 'ink-toast__meter'), track = el('span', 'ink-toast__track');
      meter.style.setProperty('--p', Math.min(1, count / o.target));
      meter.style.setProperty('--from', Math.min(1, Math.max(0, count - (fresh ? 1 : 0)) / o.target));
      track.appendChild(el('span', 'ink-toast__fill'));
      meter.appendChild(track);
      meter.appendChild(el('span', 'ink-toast__progress', count + ' / ' + o.target));
      card.appendChild(meter);
      card.appendChild(el('div', 'ink-toast__state', state));
      if (!store.uid && store.persistent) card.appendChild(el('div', 'ink-toast__login', '登录犬笠工作室账号，即可同步收集进度。'));
      var a = el('a', 'ink-toast__link', '查看设定集');
      a.href = o.detailUrl(id); a.target = '_blank'; a.rel = 'noopener';
      card.appendChild(a);
      card.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') clearTimeout(timer); });
      card.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !this.contains(doc.activeElement)) arm(); });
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
      var row = el('div', 'ink-toast__row'), ring = el('span', 'ink-ring');
      ring.style.setProperty('--p', Math.min(1, count / o.target));
      row.appendChild(ring);
      row.appendChild(el('div', 'ink-toast__line', line));
      card.appendChild(row);
      if (!store.persistent) card.appendChild(el('div', 'ink-toast__login', '本机存储不可用，进度暂时无法保存。'));
      layer.appendChild(card);
      live.textContent = o.seasonLabel + '，' + name(id) + '，' + line + (!store.persistent ? '。本机存储不可用。' : '');
      timer = setTimeout(function () { dismiss(true); }, !store.persistent ? 4000 : 3000);
    }
    /* ── 星尘粒子：爆开（阻力+重力）→ 带着惯性汇入提示 → 落点微闪 ── */
    var stopDust = null;
    function sprite(glint, color, core) {
      var c = doc.createElement('canvas'), x = c.getContext('2d'), s = 64, h = s / 2;
      c.width = c.height = s;
      var gr = x.createRadialGradient(h, h, 0, h, h, h);
      gr.addColorStop(0, core); gr.addColorStop(glint ? .07 : .2, color);
      gr.addColorStop(glint ? .34 : .5, color.replace('1)', (glint ? '.14)' : '.2)'))); gr.addColorStop(1, color.replace('1)', '0)'));
      x.fillStyle = gr; x.fillRect(0, 0, s, s);
      if (glint) {
        x.fillStyle = color; x.beginPath(); x.moveTo(h, 0);
        [[s, h], [h, s], [0, h], [h, 0]].forEach(function (p) { x.quadraticCurveTo(h, h, p[0], p[1]); });
        x.fill();
        x.fillStyle = core; x.beginPath(); x.arc(h, h, 4, 0, 6.3); x.fill();
      }
      return c;
    }
    function fly(star, fresh) {
      if (!card) return;
      var node = card, first = node.classList.contains('ink-toast--first');
      node.style.setProperty('--ink-delay', first ? '.66s' : '.58s');
      var cv = el('canvas', 'ink-dust'), ctx = cv.getContext && cv.getContext('2d');
      if (!ctx) return;
      var W = g.innerWidth, H = g.innerHeight, dpr = Math.min(g.devicePixelRatio || 1, 2.5);
      cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr); doc.body.appendChild(cv);

      var night = !!star.closest('[data-paper="night"]');
      var color = night ? 'rgba(244,211,138,1)' : 'rgba(184,128,30,1)';
      var core = night ? 'rgba(255,253,244,1)' : 'rgba(232,184,82,1)';
      var dot = sprite(false, color, core), gl = sprite(true, color, core);

      // 落点：卡片顶部星徽 / 胶囊进度环（用布局尺寸，不受入场位移影响）
      var mark = node.querySelector(first ? '.ink-toast__mark' : '.ink-ring');
      var box = layer.getBoundingClientRect(), nr = node.getBoundingClientRect();
      var top = box.bottom - node.offsetHeight, left = nr.left + nr.width / 2 - node.offsetWidth / 2;
      var tx = mark && mark.offsetHeight ? left + mark.offsetLeft + mark.offsetWidth / 2 : W / 2;
      var ty = mark && mark.offsetHeight ? top + mark.offsetTop + mark.offsetHeight / 2 : top + 10;

      var r = star.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var rand = function (a, b) { return a + Math.random() * (b - a); };
      var K = 4.6, G = 190;   // 空气阻力、重力
      var ps = [], n = first ? 54 : 30;
      for (var i = 0; i < n; i++) {
        var big = i % 11 === 0, a = rand(0, Math.PI * 2), v = rand(70, 330) * (big ? .7 : 1);
        ps.push({
          x: cx + rand(-.5, .5) * r.width, y: cy + rand(-.3, .3) * r.height,
          vx: Math.cos(a) * v * 1.15, vy: Math.sin(a) * v * .75 - 60,
          size: big ? rand(10, 16) : rand(2.6, 6.5), glint: big || i % 7 === 3,
          go: i % 3 !== 0,                       // 三分之二飞向提示，其余缓缓飘落熄灭
          t0: rand(.3, .56), dur: rand(.46, .7), life: rand(.7, 1.25),
          bend: rand(-46, 46), tw: rand(9, 19), ph: rand(0, 6.3), spin: rand(-1.1, 1.1)
        });
      }
      function drift(p, t) {
        var e = (1 - Math.exp(-K * t)) / K;
        return [p.x + p.vx * e, p.y + p.vy * e + G * (t / K - e / K)];
      }
      function at(p, t) {
        if (!p.go || t <= p.t0) return drift(p, t);
        var u = Math.min(1, (t - p.t0) / p.dur), s = u * u * (1.6 - .6 * u), q = 1 - s;
        var a = drift(p, p.t0), decay = Math.exp(-K * p.t0);
        // 第一控制点沿释放瞬间的速度方向，衔接处不折角
        var bx = a[0] + p.vx * decay * p.dur * .45, by = a[1] + (p.vy * decay + G / K * (1 - decay)) * p.dur * .45;
        var mx = tx + p.bend, my = ty - 70 - Math.abs(p.bend);
        return [q*q*q*a[0] + 3*q*q*s*bx + 3*q*s*s*mx + s*s*s*tx, q*q*q*a[1] + 3*q*q*s*by + 3*q*s*s*my + s*s*s*ty];
      }
      function stamp(img, x, y, size, alpha, rot) {
        if (alpha <= 0 || size <= 0) return;
        ctx.globalAlpha = Math.min(1, alpha);
        if (rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(img, -size/2, -size/2, size, size); ctx.restore(); }
        else ctx.drawImage(img, x - size/2, y - size/2, size, size);
      }
      var raf = 0, start = 0, landAt = .9;
      var sparks = [];
      for (var j = 0; j < 14; j++) {
        var an = j / 14 * Math.PI * 2 + rand(-.2, .2), sp = rand(55, 150);
        sparks.push({ vx: Math.cos(an) * sp, vy: Math.sin(an) * sp * .6, size: rand(3, 6) });
      }
      function end() { g.cancelAnimationFrame(raf); cv.remove(); if (stopDust === end) stopDust = null; }
      stopDust = end;
      raf = g.requestAnimationFrame(function frame(now) {
        if (!start) start = now;
        var t = (now - start) / 1000;
        ctx.clearRect(0, 0, W, H);
        ctx.globalCompositeOperation = night ? 'lighter' : 'source-over';
        // 起爆的一道水平耀光
        if (t < .5) {
          var k = 1 - Math.pow(1 - t / .5, 3), fade = 1 - t / .5;
          ctx.globalAlpha = fade; ctx.drawImage(dot, cx - 30 - 80 * k, cy - 2.5, 60 + 160 * k, 5);
          stamp(gl, cx, cy, 20 + 32 * k, fade * fade, k * .5);
        }
        ps.forEach(function (p) {
          var u = p.go ? (t - p.t0) / p.dur : 0;
          if (p.go ? u >= 1 : t >= p.life) return;
          var alpha = p.go ? Math.min(1, t * 14) : Math.min(1, t * 14) * (1 - t / p.life);
          alpha *= .72 + .28 * Math.sin(t * p.tw + p.ph);
          var size = p.size * (p.go && u > .7 ? 1 - (u - .7) * 1.6 : 1);
          var pos = at(p, t);
          // 拖尾：沿真实轨迹回溯，速度越快越长
          for (var m = 5; m >= 1; m--) {
            var back = at(p, Math.max(0, t - m * .011));
            stamp(dot, back[0], back[1], Math.min(size, 7) * (1 - m * .13), alpha * (.3 - m * .045));
          }
          stamp(p.glint ? gl : dot, pos[0], pos[1], p.glint ? size * 1.5 : size * 1.7, alpha, p.glint ? p.spin * t : 0);
        });
        if (t > landAt) {
          var q = t - landAt, f = Math.max(0, 1 - q / .6), out = (1 - Math.exp(-7 * q)) / 7;
          stamp(gl, tx, ty, 30 + 52 * Math.sin(Math.min(1, q / .45) * Math.PI), f * f, q * .6);
          sparks.forEach(function (s) { stamp(dot, tx + s.vx * out, ty + s.vy * out + 30 * q * q, s.size, f); });
        }
        if (t < 1.55) raf = g.requestAnimationFrame(frame); else end();
      });
    }
    function activate(star) {
      var flip = o.getFlip && o.getFlip();
      if (flip && flip.getState && /^(user_fold|flipping)$/.test(flip.getState())) return;
      var id = star.dataset.entry;
      var fresh = store.collect(o.seasonId, id);
      toast(id, fresh);
      if (fresh && !still()) {
        fly(star);
        // Only the exact word the reader touched flashes. Other occurrences settle silently.
        star.classList.add('is-gathering');
        setTimeout(function () { star.classList.remove('is-gathering'); }, 1150);
      }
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
      if (!e.isPrimary || e.button !== 0) { down = null; return; }
      var star = starOf(e);
      muteUntil = 0;
      down = star ? { id:e.pointerId, x:e.clientX, y:e.clientY, moved:false } : null;
      if (star && star.setPointerCapture) {
        try { star.setPointerCapture(e.pointerId); } catch (_) {}
      }
    });
    o.host.addEventListener('pointermove', function (e) {
      if (down && down.id === e.pointerId && Math.hypot(e.clientX-down.x,e.clientY-down.y)>=12)
        down.moved = true;
    });
    o.host.addEventListener('pointerup', function (e) {
      if (!down || down.id !== e.pointerId) return;
      var moved = down.moved;
      var dx = e.clientX - down.x, dy = e.clientY - down.y; down = null;
      if (!moved && Math.hypot(dx, dy) < 12) return;
      muteUntil = Date.now() + 350;
      var flip = o.getFlip && o.getFlip();
      if (flip && Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) { if (dx < 0) flip.flipNext(); else flip.flipPrev(); }
    });
    o.host.addEventListener('pointercancel', function () { down = null; });

    var onHide = function () { doc.documentElement.classList.toggle('ink-hidden', doc.hidden); if (doc.hidden) dismiss(); };
    doc.addEventListener('visibilitychange', onHide);
    g.addEventListener('online', function () { store.sync(); });
    g.addEventListener('storage', function (e) { if (e.key && e.key.indexOf('inukasa.collect.') === 0) store.refresh(); });
    store.subscribe(paint);
    paint();
    return { paint: paint, dismiss: dismiss };
  }
  g.InkCollectUI = { mount: mount };
})(window);
