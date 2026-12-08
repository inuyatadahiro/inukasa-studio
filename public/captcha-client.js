// 雨幕验证码 · 客户端渲染器（零依赖，Canvas）
// 只做一件事：把服务端给的精灵图按时间线合成——
//   停留 A（X + 0）→ 渐变 morph → 停留 B（0 + Y）→ morph 回 A，循环。
// 上层再叠两层动态干扰：背景的混沌色块（静）与全程的雨（动）。
// 客户端手里只有像素与布局，没有数值，也没有答案。
//
// 用法：
//   const ctl = mountRainCaptcha(canvasEl, payload);
//   ctl.destroy(); // 卸载时停 rAF
//
// payload 结构见 captcha-core.ts 的 CaptchaPayload。

(function (global) {
  'use strict';

  var BLOCK_COLORS = ['#a89f91', '#8f8678', '#b5ab9c', '#98917f', '#7d7668', '#c0b6a4'];

  function makeBackground(w, h) {
    var c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    var g = c.getContext('2d');
    // 宣纸底
    g.fillStyle = '#f7efdc';
    g.fillRect(0, 0, w, h);
    // 混沌色块：大小/位置/透明度全随机，与精灵内的噪声块同色系
    for (var i = 0; i < 26; i++) {
      g.globalAlpha = 0.10 + Math.random() * 0.22;
      g.fillStyle = BLOCK_COLORS[(Math.random() * BLOCK_COLORS.length) | 0];
      var bw = 14 + Math.random() * 52;
      var bh = 10 + Math.random() * 34;
      g.fillRect(Math.random() * (w - bw), Math.random() * (h - bh), bw, bh);
    }
    g.globalAlpha = 1;
    return c;
  }

  function makeDrops(w, h, count) {
    var drops = [];
    for (var i = 0; i < count; i++) {
      drops.push({
        x: Math.random() * w,
        y: Math.random() * h,
        len: 12 + Math.random() * 18, // 雨丝长 12–30px（2026-12-08 inuya：雨滴要更大）
        speed: 220 + Math.random() * 340, // 220–560 px/s
        alpha: 0.12 + Math.random() * 0.20,
        slant: 0.12 + Math.random() * 0.10, // 微斜（风）
      });
    }
    return drops;
  }

  function easeInOut(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  function mountRainCaptcha(canvas, payload, opts) {
    opts = opts || {};
    var W = payload.width;
    var H = payload.height;
    var dpr = Math.min(global.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    var ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    var reduced = global.matchMedia &&
      global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var holdMs = payload.timing.holdMs * (reduced ? 1.6 : 1);
    var morphMs = payload.timing.morphMs * (reduced ? 1.8 : 1);
    var cycle = (holdMs + morphMs) * 2;

    var bg = makeBackground(W, H);
    var drops = makeDrops(W, H, reduced ? 22 : 44);

    // 精灵图预加载，全部就绪才开演（避免半题闪现给逐帧党送分）
    var imgs = {};
    var ids = Object.keys(payload.sprites);
    var ready = 0;
    var started = false;
    ids.forEach(function (id) {
      var img = new Image();
      img.onload = img.onerror = function () {
        ready++;
        if (ready === ids.length && !started) {
          started = true;
          requestAnimationFrame(frame);
        }
      };
      img.src = payload.sprites[id];
      imgs[id] = img;
    });

    function drawLayout(layout, alpha, dy) {
      if (alpha <= 0) return;
      ctx.globalAlpha = alpha;
      for (var i = 0; i < layout.length; i++) {
        var it = layout[i];
        ctx.drawImage(imgs[it.s], it.x, payload.baselineY + dy);
      }
      ctx.globalAlpha = 1;
    }

    var last = 0;
    var raf = 0;
    var dead = false;

    function frame(ts) {
      if (dead) return;
      raf = requestAnimationFrame(frame);
      var dt = Math.min(0.05, last ? (ts - last) / 1000 : 0.016);
      last = ts;

      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(bg, 0, 0);

      // 时间线：[0,hold) A → [hold,hold+morph) morph A→B → [.., +hold) B → morph B→A
      var t = ts % cycle;
      if (t < holdMs) {
        drawLayout(payload.layoutA, 1, 0);
      } else if (t < holdMs + morphMs) {
        var p = easeInOut((t - holdMs) / morphMs);
        drawLayout(payload.layoutA, 1 - p, p * 7); // 旧组下沉淡出
        drawLayout(payload.layoutB, p, (1 - p) * -7); // 新组自上落入
      } else if (t < holdMs * 2 + morphMs) {
        drawLayout(payload.layoutB, 1, 0);
      } else {
        var q = easeInOut((t - holdMs * 2 - morphMs) / morphMs);
        drawLayout(payload.layoutB, 1 - q, q * 7);
        drawLayout(payload.layoutA, q, (1 - q) * -7);
      }

      // 雨：全程不停，位置每帧推进；雨丝 2px 粗，带轻微风斜
      ctx.lineWidth = 2;
      for (var i = 0; i < drops.length; i++) {
        var d = drops[i];
        d.y += d.speed * dt;
        d.x += d.speed * d.slant * dt;
        if (d.y > H + d.len) {
          d.y = -d.len;
          d.x = Math.random() * W;
        }
        if (d.x > W + 4) d.x = -4;
        ctx.strokeStyle = 'rgba(70, 90, 110,' + d.alpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.len * d.slant, d.y + d.len);
        ctx.stroke();
      }
    }

    return {
      destroy: function () {
        dead = true;
        cancelAnimationFrame(raf);
      },
    };
  }

  // 换一题：点一下拉一道新题重挂。fetchPayload 应返回 Promise<payload>
  // （生产环境即 GET /api/captcha）。旧题在服务端仍会按 TTL/次数自然作废。
  function attachReroll(button, canvas, fetchPayload) {
    var ctl = null;
    var busy = false;
    function load() {
      if (busy) return;
      busy = true;
      button.disabled = true;
      fetchPayload()
        .then(function (payload) {
          if (ctl) ctl.destroy();
          ctl = mountRainCaptcha(canvas, payload);
        })
        .catch(function () {
          /* 拉题失败保留旧题，用户可再点 */
        })
        .then(function () {
          busy = false;
          button.disabled = false;
        });
    }
    button.addEventListener('click', load);
    load();
    return {
      destroy: function () {
        if (ctl) ctl.destroy();
        button.removeEventListener('click', load);
      },
    };
  }

  global.mountRainCaptcha = mountRainCaptcha;
  global.attachRainCaptchaReroll = attachReroll;
})(typeof window !== 'undefined' ? window : this);
