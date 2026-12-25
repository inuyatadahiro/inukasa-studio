/* 设定集收集 · 核心逻辑（无 DOM，可单测） v1 */
(function (g) {
  'use strict';
  var VERSION = 1;

  /* 锚点校验：只认作者清单里的位置；章节、段落、偏移、原文任一对不上就丢弃 */
  function resolveAnchors(chapters, manifest, sourceVersion) {
    var map = {}, rejected = [], seen = {};
    var stale = !sourceVersion || sourceVersion !== manifest.sourceVersion;
    (manifest.collectibles || []).forEach(function (a) {
      var ci = -1;
      if (a.chapterId != null) {
        chapters.forEach(function (c, i) { if (c.id === a.chapterId) ci = i; });
      } else if (Number.isInteger(a.chapterIndex) && sourceVersion === manifest.sourceVersion) {
        ci = a.chapterIndex; /* 章节索引方式必须带匹配的源版本 */
      }
      var para = ci >= 0 && chapters[ci] ? chapters[ci].paras[a.paragraphIndex] : null;
      var ok = !stale && typeof para === 'string' && Number.isInteger(a.start) && Number.isInteger(a.end)
        && a.start >= 0 && a.end > a.start && para.slice(a.start, a.end) === a.expectedText;
      var key = ci + ':' + a.paragraphIndex;
      if (ok && (seen[key] || []).some(function (b) { return a.start < b.end && b.start < a.end; })) ok = false;
      if (!ok) { rejected.push(a); return; }
      (seen[key] = seen[key] || []).push(a);
      seen[key].sort(function (x, y) { return x.start - y.start; });
    });
    map = seen;
    return { get: function (ci, pi) { return map[ci + ':' + pi] || []; }, rejected: rejected };
  }

  /* 切点不能落在收集词或代理对中间；总是返回 > from 的位置 */
  function safeCut(text, from, to, anchors) {
    if (to >= text.length) return text.length;
    var hit = anchors.filter(function (a) { return a.start < to && to < a.end; })[0];
    if (hit) to = hit.start > from ? hit.start : hit.end;
    var c = text.charCodeAt(to - 1);
    if (c >= 0xd800 && c <= 0xdbff) to = to - 1 > from ? to - 1 : to + 1;
    return to;
  }

  /* fits(ci, parts) 由页面提供；parts = [{pi, from, to}] */
  function paginate(chapters, anchors, fits) {
    var pages = [];
    chapters.forEach(function (ch, ci) {
      var cur = [];
      var flush = function () { if (cur.length) pages.push({ ci: ci, parts: cur }); cur = []; };
      ch.paras.forEach(function (text, pi) {
        var whole = { pi: pi, from: 0, to: text.length };
        if (fits(ci, cur.concat([whole]))) { cur.push(whole); return; }
        flush();
        var from = 0;
        while (from < text.length) {
          if (fits(ci, [{ pi: pi, from: from, to: text.length }])) {
            cur = [{ pi: pi, from: from, to: text.length }]; return;
          }
          var lo = from + 1, hi = text.length - 1;
          while (lo < hi) {
            var mid = (lo + hi + 1) >> 1;
            if (fits(ci, [{ pi: pi, from: from, to: mid }])) lo = mid; else hi = mid - 1;
          }
          var cut = safeCut(text, from, lo, anchors.get(ci, pi));
          pages.push({ ci: ci, parts: [{ pi: pi, from: from, to: cut }] });
          from = cut;
        }
      });
      flush();
    });
    return pages;
  }

  /* 重排后按文字位置找回页码 */
  function findPage(pages, pos) {
    for (var i = 0; i < pages.length; i++) {
      var p = pages[i];
      if (p.ci !== pos.ci) continue;
      for (var j = 0; j < p.parts.length; j++) {
        var s = p.parts[j];
        if (s.pi === pos.pi && pos.from >= s.from && (pos.from < s.to || s.to === s.from)) return i;
      }
    }
    return 0;
  }

  var esc = function (s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };

  /* 一段（或段落切片）→ 安全 HTML。收集词用行内 <a>：不改换行，且 StPageFlip 会放过它的点击 */
  function paraHTML(text, part, anchors) {
    var out = '', at = part.from;
    anchors.forEach(function (a) {
      if (a.start < part.from || a.end > part.to) return;
      out += esc(text.slice(at, a.start))
        + '<a class="ink-star" role="button" tabindex="0" data-entry="' + esc(a.entryId) + '">'
        + esc(text.slice(a.start, a.end)) + '</a>';
      at = a.end;
    });
    out += esc(text.slice(at, part.to));
    var cls = part.from > 0 ? 'cont' : /^[“「]/.test(text) ? 'dlg' : '';
    return '<p' + (cls ? ' class="' + cls + '"' : '') + '>' + out + '</p>';
  }

  /* 收集状态：游客与各 UID 分桶；收藏成功与同步成功是两件事 */
  function createStore(opts) {
    var storage = opts.storage, adapter = opts.adapter || null, uid = null;
    var mem = {}, subs = [], persistent = true, syncing = null;
    var keyOf = function (u) { return 'inukasa.collect.v' + VERSION + (u ? ':u:' + u : ':guest'); };
    function read(u) {
      var k = keyOf(u);
      if (persistent) {
        try {
          var d = JSON.parse(storage.getItem(k) || 'null');
          return d && d.v === VERSION && d.items ? d.items : {};
        } catch (e) {
          if (e instanceof SyntaxError) return {};
          persistent = false;
        }
      }
      return Object.assign({}, mem[k]);
    }
    function write(u, items) {
      var k = keyOf(u); mem[k] = items;
      try { storage.setItem(k, JSON.stringify({ v: VERSION, items: items })); }
      catch (e) { persistent = false; }
    }
    var emit = function () { subs.forEach(function (f) { f(); }); };
    var api = {
      get uid() { return uid; },
      get persistent() { return persistent; },
      has: function (season, id) { return !!read(uid)[season + '/' + id]; },
      record: function (season, id) { return read(uid)[season + '/' + id] || null; },
      count: function (season) {
        return Object.keys(read(uid)).filter(function (k) { return k.indexOf(season + '/') === 0; }).length;
      },
      collect: function (season, id) {
        var items = read(uid), k = season + '/' + id;
        if (items[k]) return false;
        items[k] = { at: Date.now(), synced: false };
        write(uid, items); emit(); api.sync();
        return true;
      },
      /* 登录/登出时由宿主调用。游客进度并入登录账户后清空，不会串到下一个账户 */
      setUser: function (next) {
        next = next || null;
        if (next === uid) return Promise.resolve();
        if (next && !uid) {
          var guest = read(null), mine = read(next);
          Object.keys(guest).forEach(function (k) { if (!mine[k]) mine[k] = guest[k]; });
          write(next, mine); write(null, {});
        }
        uid = next; emit();
        return api.sync();
      },
      /* adapter.push(uid, [{seasonId, entryId}]) → Promise<已确认的 "season/id"[]> */
      sync: function () {
        if (!adapter || !uid) return Promise.resolve();
        if (syncing) return syncing.then(api.sync);
        var who = uid, items = read(who);
        var pending = Object.keys(items).filter(function (k) { return !items[k].synced; });
        if (!pending.length) return Promise.resolve();
        var more = false;
        syncing = Promise.resolve().then(function () {
          return adapter.push(who, pending.map(function (k) {
            var p = k.split('/'); return { seasonId: p[0], entryId: p[1] };
          }));
        }).then(function (ok) {
          var now = read(who);
          (ok || []).forEach(function (k) { if (now[k]) { now[k].synced = true; more = true; } });
          write(who, now); emit();
        }).catch(function () { /* 保持待同步，online 时重试 */ })
          .then(function () { syncing = null; });
        return syncing.then(function () {
          var left = read(who);
          return more && Object.keys(left).some(function (k) { return !left[k].synced; }) ? api.sync() : null;
        });
      },
      // Server records are authoritative only for acknowledgement; preserve local pending entries.
      mergeRemote: function (keys) {
        if (!uid) return;
        var items = read(uid);
        keys.forEach(function (k) {
          if (typeof k === 'string' && /^[a-z0-9-]+\/[a-z0-9-]+$/.test(k)) items[k] = {at: items[k] ? items[k].at : Date.now(), synced:true};
        });
        write(uid, items); emit();
      },
      reset: function () { write(uid, {}); emit(); },
      subscribe: function (f) { subs.push(f); },
      refresh: emit,
    };
    return api;
  }

  var core = { resolveAnchors: resolveAnchors, safeCut: safeCut, paginate: paginate, findPage: findPage, paraHTML: paraHTML, createStore: createStore };
  if (typeof module === 'object' && module.exports) module.exports = core;
  else g.InkCollectCore = core;
})(typeof window !== 'undefined' ? window : globalThis);
