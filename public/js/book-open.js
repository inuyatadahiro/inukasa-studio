/* 开书动画（three.js）— 书架桥接用，懒加载，首屏不载入。
   源模块：design/reader-book-open.html；封面/书脊/季章文案由 setBookData 活数据注入。
   API：window.floatingBook { prepare({angleDeg, rect}), start(), setBookData(data), config } */

    import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';

    // The shelf knows which book was pulled out before this module finished importing.
    const catalog = JSON.parse((document.getElementById('reader-book-data') ||
      document.getElementById('book-data'))?.textContent || '{}');
    const first = catalog[document.querySelector('.plank .bk.is-out')?.dataset.id];
    const TIPS = [
      '大愿陟遐的 logo 来自于《南总里见八犬传》的古汉文拓印哦',
      '犬笠工作室的 logo 叫墨之助 是制作者曾经饲养的一只小黑柴，如今它已经去了汪星。',
      '多多点击书本里的✨吧 他们可以帮助你收集更多的设定集和故事',
      '如果您发现有部分角色尚且没有立绘 请不用担心， 我们正在筹备资金邀请画师绘制。',
      '大愿陟遐的系列故事和奥之细道是同一个世界观哦 只是主角不同',
      '书中的天坛/天昙语 是一门人造语言，它具有完整的语法和规则。可以在双叶书屋板块中查看哦。'
    ];

    /* ════════════════════════════════════════════════════════════
     *  配置区 —— 接入小说页面时主要改这里
     * ════════════════════════════════════════════════════════════ */
    const CONFIG = {
      coverImage: '',
      spineImage: '',
      title: '第一季 · 启航篇',
      tagline: '卷之一',
      runningHead: '第一季 · 启航篇',
      chapterTitle: '第一章 · 第一幕',
      seasonLabel: '第一季',
      chapterLabel: '第一章 · 第一幕',
      showChapterIntro: true,
      tiantanTitle: 'KaZu NaMi SoRa',
      tiantanChapter: 'HaNa SaKu Ra',
      tiantanHead: 'KaZu NaMi',
      // 在黑屏期间执行的异步资源加载函数；嵌入项目时替换为真实 fetch / 音频预加载 Promise
      loadResources: () => new Promise(resolve => setTimeout(resolve, 4200)),
      // 章节提示展示完毕、切入正文阅读器时触发（置空则使用下方内置演示阅读器）
      onEnterReader: null,
      onComplete: () => {},
      onStart: () => {}
    };

    /* ───────── 工具函数 ───────── */
    if (first) Object.assign(CONFIG, first, {
      runningHead:first.title, chapterTitle:first.chapterLabel, tagline:first.vol
    });
    const { clamp, lerp } = THREE.MathUtils;
    const smooth = t => t * t * (3 - 2 * t);
    const smoother = t => t * t * t * (t * (t * 6 - 15) + 10);
    const easeInOutCubic = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
    const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
    function rng(seed) {
      let a = seed >>> 0;
      return () => {
        a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    try {
      await Promise.race([
        document.fonts.load('40px InuryuScript'),
        new Promise(r => setTimeout(r, 2500))
      ]);
    } catch (e) {}

    let embedState = null;  // 桥接嵌入状态（书架交接时由 prepare 注入）
    const stage = document.querySelector('#bookOpen #stage');
    const caption = document.querySelector('#bookOpen #caption');
    const blackout = document.querySelector('#bookOpen #blackout');
    const vignette = document.querySelector('#bookOpen #vignette');
    const loadingPanel = document.querySelector('#bookOpen #loadingPanel');
    const tipBox = document.querySelector('#bookOpen #tipBox');
    const tipText = document.querySelector('#bookOpen #tipText');
    const chapterPanel = document.querySelector('#bookOpen #chapterPanel');
    const chapterSeasonEl = document.querySelector('#bookOpen #chapterSeason');
    const chapterNameEl = document.querySelector('#bookOpen #chapterName');
    const readerView = document.querySelector('#bookOpen #readerView');
    const readerTitle = document.querySelector('#bookOpen #readerTitle');
    const replayBtn = document.querySelector('#bookOpen #replayBtn');
    const errorBox = document.querySelector('#bookOpen #error');

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (error) {
      errorBox.style.display = 'grid';
      blackout.style.opacity = 0;
      throw error;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75,Math.sqrt(1750000/(innerWidth*innerHeight))));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    stage.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('role', 'button');
    renderer.domElement.setAttribute('aria-label', 'Open the book');
    renderer.domElement.tabIndex = 0;

    const W = 1.48;
    const H = 2.412;
    const paperZ = 0.105;

    /* ───────── 相机与响应式取景 ───────── */
    let FOV = 34;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, window.innerWidth / window.innerHeight, 0.2, 60);
    let TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const fitDistW = (width, aspect) => width / (2 * TAN * aspect);
    const fitDistH = height => height / (2 * TAN);

    let restDist = 6.2;
    let openDist = 6.6;
    let endDist = 4.3;
    function layout() {
      const a = window.innerWidth / window.innerHeight;
      camera.aspect = a;
      camera.updateProjectionMatrix();
      restDist = Math.max(fitDistW(W * 2.15, a), fitDistH((H + 0.95) / 0.60));
      openDist = Math.max(restDist * 1.06, fitDistW(W * 2.65, a), fitDistH((H + 0.8) / 0.64));
      endDist = Math.max(fitDistW(W * 1.25, a), fitDistH(H * 1.18)) * 0.68;  // 终点扎进书里，右页溢出画面
      if (embedState) { restDist = embedState.dist; endDist = embedState.endDist; }
    }
    layout();

    /* ───────── 灯光：中性日光色温，彻底去除发黄偏色 ───────── */
    scene.add(new THREE.HemisphereLight(0xffffff, 0xd8dce6, 1.45));
    const keyLight = new THREE.DirectionalLight(0xfffdf9, 2.15);
    keyLight.position.set(-3.6, 4.8, 5.2);
    keyLight.castShadow = true;
    const shadowSize = innerWidth < 800 ? 768 : 1536;
    keyLight.shadow.mapSize.set(shadowSize, shadowSize);
    keyLight.shadow.camera.left = -3.4;
    keyLight.shadow.camera.right = 3.4;
    keyLight.shadow.camera.top = 3.4;
    keyLight.shadow.camera.bottom = -3.4;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.bias = -0.0003;
    keyLight.shadow.normalBias = 0.01;
    keyLight.shadow.radius = 3;
    scene.add(keyLight);
    const coolFill = new THREE.PointLight(0xeef2f8, 10, 16, 2);
    coolFill.position.set(3.7, 1.2, 3.2);
    scene.add(coolFill);
    const rimLight = new THREE.PointLight(0xe4eaf4, 8, 14, 2);
    rimLight.position.set(-2.5, -2.4, -2.5);
    scene.add(rimLight);

    /* ───────── 贴图生成 ───────── */
    const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

    function radialTexture(stops, size = 128) {
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const g = c.getContext('2d');
      const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      stops.forEach(([o, col]) => grad.addColorStop(o, col));
      g.fillStyle = grad;
      g.fillRect(0, 0, size, size);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    }

    let sharedBump;
    function makeLeatherBump() {
      if (sharedBump) return sharedBump;
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      const g = c.getContext('2d');
      const r = rng(7);
      g.fillStyle = '#808080';
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 11000; i++) {
        const l = r() > .5 ? 255 : 0;
        g.fillStyle = `rgba(${l},${l},${l},${r() * .14})`;
        g.fillRect(r() * 256, r() * 256, 1 + r() * 2.4, 1 + r() * 2.4);
      }
      const t = new THREE.CanvasTexture(c);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(3, 4);
      return sharedBump=t;
    }

    function makeStripes(vertical) {
      const c = document.createElement('canvas');
      c.width = vertical ? 8 : 256;
      c.height = vertical ? 256 : 8;
      const g = c.getContext('2d');
      const r = rng(vertical ? 3 : 5);
      g.fillStyle = '#f2ede1';
      g.fillRect(0, 0, c.width, c.height);
      for (let i = 0; i < 256; i++) {
        g.fillStyle = `rgba(120,104,78,${.04 + r() * .10})`;
        if (vertical) g.fillRect(0, i, 8, 1); else g.fillRect(i, 0, 1, 8);
      }
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    }

    const PW = 800, PH = 1304;
    const INK = '58,44,32';
    function fitText(g, text, font, maxW, px) {
      do { g.font = font.replace('{px}', px + 'px'); px -= 2; } while (g.measureText(text).width > maxW && px > 16);
    }
    const SYL = ['Ka','Zu','Na','Mi','So','Ra','Ha','Ku','Ta','Chi','No','Yu','Me','Hi','To','Wa','Shi','Mo','Ri','A','I','U','E','O','n'];
    function tiantanWord(rnd) {
      const n = 2 + Math.floor(rnd() * 3);
      let w = '';
      for (let i = 0; i < n; i++) w += SYL[Math.floor(rnd() * SYL.length)];
      return w;
    }
    function typeset(g, rnd, o) {
      const { x0, x1, y0, step, lines, dropLines = 0, dropW = 0 } = o;
      g.textAlign = 'left';
      g.font = '27px InuryuScript, Georgia, serif';
      let rowInPara = 0;
      let paraLen = 4 + Math.floor(rnd() * 5);
      for (let row = 0; row < lines; row++) {
        const y = y0 + row * step;
        const indent = rowInPara === 0 ? 54 : 0;
        const left = x0 + (row < dropLines ? dropW : 0) + indent;
        const full = x1 - left;
        const last = rowInPara === paraLen - 1;
        const target = last ? full * (.3 + rnd() * .45) : full;
        const words = [];
        let w = 0;
        for (;;) {
          const word = tiantanWord(rnd);
          const ww = g.measureText(word).width;
          if (w + ww > target && words.length) break;
          words.push([word, ww]);
          w += ww + 14;
          if (w > target) break;
        }
        const sum = words.reduce((a, b) => a + b[1], 0);
        const gap = (!last && words.length > 1) ? (full - sum) / (words.length - 1) : 14;
        let x = left;
        g.fillStyle = `rgba(${INK},${.78 + rnd() * .14})`;
        for (const [word, ww] of words) {
          g.fillText(word, x, y);
          x += ww + gap;
        }
        rowInPara++;
        if (rowInPara >= paraLen) { rowInPara = 0; paraLen = 4 + Math.floor(rnd() * 5); }
      }
      g.textAlign = 'center';
    }
    function drawPage(cfg) {
      const c = document.createElement('canvas');
      const density=innerWidth < 800 ? .65 : 1;
      c.width = Math.round(PW*density); c.height = Math.round(PH*density);
      const g = c.getContext('2d');
      g.scale(c.width/PW,c.height/PH);
      const rnd = rng(cfg.seed);
      const recto = cfg.side === 'recto';
      const x0 = recto ? 118 : 88;
      const x1 = PW - (recto ? 88 : 118);
      const cx = (x0 + x1) / 2;

      const base = g.createLinearGradient(0, 0, PW, PH);
      base.addColorStop(0, '#faf7ef'); base.addColorStop(1, '#f2ecde');
      g.fillStyle = base; g.fillRect(0, 0, PW, PH);
      for (let i = 0; i < 26; i++) {
        const x = rnd() * PW, y = rnd() * PH, r = 60 + rnd() * 180;
        const rg = g.createRadialGradient(x, y, 0, x, y, r);
        rg.addColorStop(0, `rgba(150,128,92,${.02 + rnd() * .03})`); rg.addColorStop(1, 'rgba(150,128,92,0)');
        g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2);
      }
      for (let i = 0; i < 5000; i++) {
        g.fillStyle = `rgba(100,82,56,${rnd() * .03})`;
        g.fillRect(rnd() * PW, rnd() * PH, 1 + rnd() * 2, 1 + rnd() * 2);
      }
      const vg = g.createRadialGradient(PW / 2, PH / 2, PH * .35, PW / 2, PH / 2, PH * .78);
      vg.addColorStop(0, 'rgba(120,98,65,0)'); vg.addColorStop(1, 'rgba(120,98,65,.11)');
      g.fillStyle = vg; g.fillRect(0, 0, PW, PH);
      const gs = recto ? 0 : PW, ge = recto ? 190 : PW - 190;
      const gg = g.createLinearGradient(gs, 0, ge, 0);
      gg.addColorStop(0, 'rgba(60,44,24,.32)'); gg.addColorStop(.35, 'rgba(60,44,24,.10)'); gg.addColorStop(1, 'rgba(60,44,24,0)');
      g.fillStyle = gg; g.fillRect(Math.min(gs, ge), 0, 190, PH);

      g.textAlign = 'center';
      const serif = 'Georgia, "Noto Serif SC", serif';
      const rule = (y, w) => {
        g.strokeStyle = 'rgba(128,100,62,.6)'; g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(cx - w, y); g.lineTo(cx - 14, y); g.lineTo(cx - 14, y); g.moveTo(cx + 14, y); g.lineTo(cx + w, y); g.stroke();
        g.fillStyle = 'rgba(128,100,62,.75)';
        g.beginPath(); g.moveTo(cx, y - 6); g.lineTo(cx + 6, y); g.lineTo(cx, y + 6); g.lineTo(cx - 6, y); g.closePath(); g.fill();
      };
      const frame = () => {
        g.strokeStyle = 'rgba(143,116,74,.5)'; g.lineWidth = 2.5;
        g.strokeRect(x0 - 40, 70, x1 - x0 + 80, PH - 140);
        g.strokeStyle = 'rgba(143,116,74,.22)'; g.lineWidth = 1.2;
        g.strokeRect(x0 - 28, 82, x1 - x0 + 56, PH - 164);
      };

      if (cfg.kind === 'title') {
        frame();
        g.fillStyle = '#86704c'; g.font = '34px InuryuScript, Georgia, serif';
        g.fillText(CONFIG.tiantanHead, cx, 250);
        g.fillStyle = '#3c332b';
        fitText(g, CONFIG.tiantanTitle, '{px}px InuryuScript, Georgia, serif', x1 - x0 - 40, 88);
        g.fillText(CONFIG.tiantanTitle, cx, 470);
        rule(525, 130);
        g.fillStyle = '#5c4c34'; g.font = `30px ${serif}`;
        try { g.letterSpacing = '6px'; } catch (e) {}
        g.fillText(CONFIG.title, cx, 600);
        try { g.letterSpacing = '0px'; } catch (e) {}
        g.fillStyle = '#7b6849'; g.font = `24px ${serif}`;
        g.fillText(CONFIG.tagline, cx, 652);
        g.fillStyle = '#92764b'; g.font = '170px InuryuScript, Georgia, serif';
        g.fillText('Ka', cx, 880);
        rule(985, 90);
        g.fillStyle = '#8b7657'; g.font = `20px ${serif}`;
        g.fillText('犬笠工作室', cx, 1085);
      } else if (cfg.kind === 'ornament') {
        frame();
        const oy = PH * 0.45;
        g.save(); g.translate(cx, oy);
        g.strokeStyle = 'rgba(128,100,62,.55)';
        [210, 184, 128].forEach((r, i) => { g.lineWidth = i === 1 ? 1 : 2; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke(); });
        for (let k = 0; k < 24; k++) {
          const a = k / 24 * Math.PI * 2, r0 = 128, r1 = k % 3 === 0 ? 184 : 156;
          g.lineWidth = 1; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke();
        }
        g.fillStyle = 'rgba(146,118,75,.78)';
        g.beginPath();
        for (let k = 0; k < 16; k++) {
          const a = k / 16 * Math.PI * 2 - Math.PI / 2, r = k % 2 ? 34 : (k % 4 === 0 ? 120 : 82);
          g[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
        }
        g.closePath(); g.fill();
        g.fillStyle = '#f5f0e4'; g.beginPath(); g.arc(0, 0, 11, 0, Math.PI * 2); g.fill();
        g.restore();
        g.fillStyle = '#86704c'; g.font = `22px ${serif}`;
        try { g.letterSpacing = '9px'; } catch (e) {}
        g.font = '36px InuryuScript, Georgia, serif';
        g.fillText(CONFIG.tiantanHead, cx, oy + 322);
        try { g.letterSpacing = '0px'; } catch (e) {}
        rule(oy + 350, 80);
      } else if (cfg.kind === 'chapter') {
        g.fillStyle = '#86704c'; g.font = '32px InuryuScript, Georgia, serif';
        g.fillText(CONFIG.tiantanHead, cx, 205);
        g.fillStyle = '#3c332b';
        fitText(g, CONFIG.tiantanChapter, '{px}px InuryuScript, Georgia, serif', x1 - x0 - 40, 64);
        g.fillText(CONFIG.tiantanChapter, cx, 288);
        g.fillStyle = '#7b6849'; g.font = `23px ${serif}`;
        try { g.letterSpacing = '5px'; } catch (e) {}
        g.fillText(CONFIG.chapterTitle, cx, 340);
        try { g.letterSpacing = '0px'; } catch (e) {}
        rule(378, 120);
        g.textAlign = 'left'; g.fillStyle = '#92764b'; g.font = '150px InuryuScript, Georgia, serif';
        g.fillText('Ha', x0 - 4, 545);
        typeset(g, rnd, { x0, x1, y0: 468, step: 37, lines: 20, dropLines: 3, dropW: 110 });
        g.textAlign = 'center'; g.fillStyle = '#8b7657'; g.font = '30px InuryuScript, Georgia, serif';
        g.fillText(`—  ${cfg.n}  —`, cx, PH - 80);
      } else {
        g.fillStyle = 'rgba(120,98,66,.75)'; g.font = '26px InuryuScript, Georgia, serif';
        g.fillText(CONFIG.tiantanHead, cx, 118);
        g.strokeStyle = 'rgba(128,100,62,.28)'; g.lineWidth = 1;
        g.beginPath(); g.moveTo(x0, 138); g.lineTo(x1, 138); g.stroke();
        typeset(g, rnd, { x0, x1, y0: 205, step: 37, lines: 27 });
        g.fillStyle = '#8b7657'; g.font = '30px InuryuScript, Georgia, serif';
        g.fillText(`—  ${cfg.n}  —`, cx, PH - 80);
      }
      g.strokeStyle = 'rgba(122,92,52,.4)'; g.lineWidth = 2;
      g.setLineDash([10, 8]);
      g.beginPath();
      const stitchX = recto ? 52 : PW - 52;
      g.moveTo(stitchX, 60); g.lineTo(stitchX, PH - 60); g.stroke();
      g.setLineDash([]);

      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = maxAniso;
      return t;
    }

    function imageTexture(src, cw, ch, decorate, stretch, onReady) {
      const c = document.createElement('canvas');
      c.width = cw; c.height = ch;
      const g = c.getContext('2d');
      g.fillStyle = '#2b3a55'; g.fillRect(0, 0, cw, ch);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso;
      const img = new Image();
      img.onload = () => {
        if (stretch) {
          g.drawImage(img, 0, 0, cw, ch);
        } else {
          const scale = Math.max(cw / img.width, ch / img.height);
          const dw = img.width * scale, dh = img.height * scale;
          g.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
        }
        if (decorate) decorate(g, cw, ch);
        t.needsUpdate = true;
        if (onReady) onReady();
      };
      if (src) {
        img.onerror = () => { if(onReady) onReady(false); };
        img.src = src;
      }
      return t;
    }
    function makeCoverWrapTextures(src, onReady) {
      const cw = 820, ch = 1320;
      const mk = (w, h) => {
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        const g = c.getContext('2d');
        g.fillStyle = '#2b3a55'; g.fillRect(0, 0, w, h);
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso;
        return { c, g, t };
      };
      const front = mk(cw, ch);
      const inner = mk(cw, ch);
      const edgeR = mk(32, ch);
      const edgeL = mk(32, ch);
      const edgeT = mk(cw, 32);
      const edgeB = mk(cw, 32);

      const img = new Image();
      img.onload = () => {
        // 先把封面按 cover 模式画到离屏缓冲，确保边缘像素准确
        const buf = document.createElement('canvas');
        buf.width = cw; buf.height = ch;
        const bg = buf.getContext('2d');
        const scale = Math.max(cw / img.width, ch / img.height);
        const dw = img.width * scale, dh = img.height * scale;
        bg.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);

        // 1) 正封面
        front.g.drawImage(buf, 0, 0);
        const fold = front.g.createLinearGradient(0, 0, cw, 0);
        fold.addColorStop(0, 'rgba(0,0,0,.52)');
        fold.addColorStop(.012, 'rgba(0,0,0,.36)');
        fold.addColorStop(.026, 'rgba(0,0,0,.14)');
        fold.addColorStop(.034, 'rgba(255,255,255,.18)');
        fold.addColorStop(.055, 'rgba(0,0,0,.05)');
        fold.addColorStop(.11, 'rgba(0,0,0,0)');
        front.g.fillStyle = fold; front.g.fillRect(0, 0, cw, ch);
        const sheen = front.g.createLinearGradient(0, 0, cw * .9, ch * .35);
        sheen.addColorStop(0, 'rgba(255,255,255,.10)');
        sheen.addColorStop(.24, 'rgba(255,255,255,0)');
        sheen.addColorStop(.68, 'rgba(255,255,255,0)');
        sheen.addColorStop(1, 'rgba(0,0,0,.10)');
        front.g.fillStyle = sheen; front.g.fillRect(0, 0, cw, ch);
        front.t.needsUpdate = true;

        // 2) 封面三个外侧厚度边（把封面最外圈像素延展包覆到书板侧边）
        edgeR.g.drawImage(buf, cw - 12, 0, 12, ch, 0, 0, 32, ch);
        edgeR.g.fillStyle = 'rgba(0,0,0,.14)'; edgeR.g.fillRect(0, 0, 32, ch);
        edgeR.t.needsUpdate = true;

        edgeL.g.drawImage(buf, 0, 0, 12, ch, 0, 0, 32, ch);
        edgeL.g.fillStyle = 'rgba(0,0,0,.2)'; edgeL.g.fillRect(0, 0, 32, ch);
        edgeL.t.needsUpdate = true;

        edgeT.g.drawImage(buf, 0, 0, cw, 12, 0, 0, cw, 32);
        edgeT.g.fillStyle = 'rgba(255,255,255,.06)'; edgeT.g.fillRect(0, 0, cw, 32);
        edgeT.t.needsUpdate = true;

        edgeB.g.drawImage(buf, 0, ch - 12, cw, 12, 0, 0, cw, 32);
        edgeB.g.fillStyle = 'rgba(0,0,0,.18)'; edgeB.g.fillRect(0, 0, cw, 32);
        edgeB.t.needsUpdate = true;

        // 3) 封面内侧包边（turn-in）：水平镜像封面边缘包进书板内圈 + 四角斜裁折痕
        const ig = inner.g;
        ig.save();
        ig.translate(cw, 0);
        ig.scale(-1, 1);
        ig.drawImage(buf, 0, 0);
        ig.restore();
        // 内侧包边压暗与纸边折痕质感
        ig.fillStyle = 'rgba(10,12,18,.14)';
        ig.fillRect(0, 0, cw, ch);
        const turn = 46;
        ig.strokeStyle = 'rgba(0,0,0,.32)';
        ig.lineWidth = 2;
        [[0, 0, turn, turn], [cw, 0, cw - turn, turn], [0, ch, turn, ch - turn], [cw, ch, cw - turn, ch - turn]]
          .forEach(([x1, y1, x2, y2]) => {
            ig.beginPath(); ig.moveTo(x1, y1); ig.lineTo(x2, y2); ig.stroke();
          });
        // 包边内缘轻微阴影，衬托出环衬纸的层次
        ig.strokeStyle = 'rgba(0,0,0,.22)';
        ig.lineWidth = 4;
        ig.strokeRect(turn - 2, turn - 2, cw - (turn - 2) * 2, ch - (turn - 2) * 2);
        inner.t.needsUpdate = true;
        if (onReady) onReady();
      };
      if (src) {
        img.onerror = () => { if(onReady) onReady(false); };
        img.src = src;
      }
      return { front: front.t, inner: inner.t, edgeR: edgeR.t, edgeL: edgeL.t, edgeT: edgeT.t, edgeB: edgeB.t };
    }
    function drawEndpaperTexture() {
      const c = document.createElement('canvas');
      const density=innerWidth < 800 ? .65 : 1;
      c.width = Math.round(PW*density); c.height = Math.round(PH*density);
      const g = c.getContext('2d');
      g.scale(c.width/PW,c.height/PH);
      const rnd = rng(31);
      const base = g.createLinearGradient(0, 0, PW, PH);
      base.addColorStop(0, '#f8f4ea'); base.addColorStop(1, '#eee7d6');
      g.fillStyle = base; g.fillRect(0, 0, PW, PH);
      g.font = '44px InuryuScript, Georgia, serif';
      g.textAlign = 'center';
      for (let y = 90; y < PH - 40; y += 96) {
        for (let x = 70; x < PW - 30; x += 118) {
          g.fillStyle = `rgba(122,98,66,${.09 + rnd() * .07})`;
          g.fillText(tiantanWord(rnd), x + (rnd() - .5) * 16, y + (rnd() - .5) * 10);
        }
      }
      g.strokeStyle = 'rgba(143,116,74,.45)'; g.lineWidth = 2.5;
      g.strokeRect(38, 38, PW - 76, PH - 76);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso;
      return t;
    }

    function mirrored(tex) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.repeat.x = -1;
      tex.offset.x = 1;
      return tex;
    }

    const tex = {
      leftBase: drawPage({ side: 'verso', kind: 'ornament', seed: 11 }),
      rightBase: drawPage({ side: 'recto', kind: 'chapter', n: 7, seed: 18 })
    };

    /* ───────── 统一书本模型 ───────── */
    const book = new THREE.Group();
    scene.add(book);
    const pickables = [];

    const leather = new THREE.MeshStandardMaterial({ color: 0x2b3a55, roughness: 0.76, metalness: 0.03, bumpMap: makeLeatherBump(), bumpScale: 0.9 });
    const leatherEdge = new THREE.MeshStandardMaterial({ color: 0x22304a, roughness: 0.82 });
    const paperEdge = new THREE.MeshStandardMaterial({ color: 0xf0eadc, roughness: 0.98 });
    const paperSideX = new THREE.MeshStandardMaterial({ map: makeStripes(false), roughness: 0.98 });
    const paperSideY = new THREE.MeshStandardMaterial({ map: makeStripes(true), roughness: 0.98 });
    const paperBlockMats = [paperSideX, paperSideX, paperSideY, paperSideY, paperEdge, paperEdge];
    const endpaperMat = new THREE.MeshStandardMaterial({ map: drawEndpaperTexture(), roughness: 0.94 });

    function addBox(parent, size, position, material, cast = true, receive = true) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
      mesh.position.set(...position);
      mesh.castShadow = cast;
      mesh.receiveShadow = receive;
      parent.add(mesh);
      pickables.push(mesh);
      return mesh;
    }

    function addBorderFrame(parent, side, z) {
      const inset = 0.105;
      const x0 = side < 0 ? -W + inset : inset;
      const x1 = side < 0 ? -inset : W - inset;
      const y0 = -H * 0.5 + inset, y1 = H * 0.5 - inset;
      const pts = [[[x0, y0, z], [x1, y0, z]], [[x1, y0, z], [x1, y1, z]], [[x1, y1, z], [x0, y1, z]], [[x0, y1, z], [x0, y0, z]]];
      for (const pair of pts) {
        const geom = new THREE.BufferGeometry().setFromPoints(pair.map(p => new THREE.Vector3(...p)));
        parent.add(new THREE.Line(geom, new THREE.LineBasicMaterial({ color: 0x9a7849, transparent: true, opacity: 0.7 })));
      }
    }

    const coverWrap = makeCoverWrapTextures(CONFIG.coverImage);
    const coverEdgeLMat = new THREE.MeshStandardMaterial({ map: coverWrap.edgeL, roughness: 0.78, bumpMap: makeLeatherBump(), bumpScale: 0.2 });
    const coverEdgeRMat = new THREE.MeshStandardMaterial({ map: coverWrap.edgeR, roughness: 0.78, bumpMap: makeLeatherBump(), bumpScale: 0.28 });
    const coverEdgeTMat = new THREE.MeshStandardMaterial({ map: coverWrap.edgeT, roughness: 0.78, bumpMap: makeLeatherBump(), bumpScale: 0.28 });
    const coverEdgeBMat = new THREE.MeshStandardMaterial({ map: coverWrap.edgeB, roughness: 0.78, bumpMap: makeLeatherBump(), bumpScale: 0.28 });
    const coverInnerMat = new THREE.MeshStandardMaterial({ map: coverWrap.inner, roughness: 0.84, bumpMap: makeLeatherBump(), bumpScale: 0.24 });

    // 1. 右侧底座（精装硬壳厚度减薄至 0.034，告别木板厚重感）
    addBox(book, [W + 0.075, H + 0.09, 0.034], [W * 0.5, 0, -0.102],
      [coverEdgeRMat, leatherEdge, coverEdgeTMat, coverEdgeBMat, coverInnerMat, leather]);
    addBox(book, [W - 0.045, H - 0.045, 0.006], [W * 0.5 - 0.008, 0, -0.082], endpaperMat, false, true);
    addBorderFrame(book, 1, -0.077);
    addBox(book, [W - 0.015, H - 0.035, 0.095], [W * 0.5, 0, 0.022], paperBlockMats);

    // 2. 书脊（略微包出前后封壳 0.005，避免闭合时与封壳共面产生 Z-fighting 闪烁）
    const spineGroup = new THREE.Group();
    spineGroup.position.set(-0.015, 0, 0.0375);
    book.add(spineGroup);
    const spineTex = imageTexture(CONFIG.spineImage, 170, 1270, (g, cw, ch) => {
      const sh = g.createLinearGradient(0, 0, cw, 0);
      sh.addColorStop(0, 'rgba(0,0,0,.42)'); sh.addColorStop(.18, 'rgba(0,0,0,0)');
      sh.addColorStop(.82, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.42)');
      g.fillStyle = sh; g.fillRect(0, 0, cw, ch);
    }, true);
    // 书脊图 = 站内官方 spine-s1.webp；Box -X 面 UV 朝向本来正确，不要镜像
    const spineFace = new THREE.MeshStandardMaterial({ map: spineTex, roughness: 0.78 });
    addBox(spineGroup, [0.06, H + 0.098, 0.16],
      [0, 0, 0], [leather, spineFace, leather, leather, coverEdgeLMat, coverEdgeLMat], true, true);

    // 3. 丝带书签
    const ribbonGeo = new THREE.PlaneGeometry(0.05, 0.52, 1, 14);
    const ribbon = new THREE.Mesh(ribbonGeo, new THREE.MeshStandardMaterial({ color: 0x7a1f2b, roughness: 0.55, side: THREE.DoubleSide }));
    ribbon.position.set(0.012, -(H + 0.13) / 2 - 0.23, 0.02);
    ribbon.castShadow = true;
    book.add(ribbon);
    const ribbonBase = ribbonGeo.attributes.position.array.slice();

    const dip = u => -0.028 * Math.pow(clamp(1 - u, 0, 1), 3.2);
    function makeStaticPage(parent, side, map) {
      const g = new THREE.PlaneGeometry(W, H, 24, 1);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const u = side > 0 ? p.getX(i) / W + 0.5 : 0.5 - p.getX(i) / W;
        p.setZ(i, dip(u));
        p.setX(i, p.getX(i) + side * W * 0.5);
      }
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map, roughness: 0.96 }));
      m.position.z = paperZ + 0.004;
      m.receiveShadow = true;
      parent.add(m);
      pickables.push(m);
      return m;
    }
    makeStaticPage(book, 1, tex.rightBase);

    // 4. 左侧书页栈
    const leftBlockGroup = new THREE.Group();
    leftBlockGroup.position.set(0, 0, 0.055);
    book.add(leftBlockGroup);
    addBox(leftBlockGroup, [W - 0.015, H - 0.035, 0.095], [-W * 0.5, 0, -0.033], paperBlockMats);
    const leftStatic = makeStaticPage(leftBlockGroup, -1, tex.leftBase);
    leftStatic.position.z = paperZ + 0.004 - 0.055;
    leftBlockGroup.visible = false;

    // 5. 前封面铰链（0.034 精装薄板 + 封面外侧与内侧包边 + 环衬内嵌）
    const coverPivot = new THREE.Group();
    coverPivot.position.set(0, 0, 0.055);
    book.add(coverPivot);
    const coverFace = new THREE.MeshStandardMaterial({
      map: coverWrap.front, color: 0xffffff, roughness: 0.72, metalness: 0.02,
      bumpMap: makeLeatherBump(), bumpScale: 0.36
    });
    const coverMats = [coverEdgeRMat, leatherEdge, coverEdgeTMat, coverEdgeBMat, coverFace, coverInnerMat];
    addBox(coverPivot, [W + 0.075, H + 0.09, 0.034], [W * 0.5, 0, 0.132], coverMats, true, true);
    addBox(coverPivot, [W - 0.045, H - 0.045, 0.006], [W * 0.5 - 0.008, 0, 0.112], endpaperMat, false, true);
    addBorderFrame(coverPivot, 1, 0.107);

    /* ───────── 翻页网格 ───────── */
    const SEG_X = 38, SEG_Y = 28;
    const SHEETS = 9;
    const DZ = 0.0055;
    const sheetTex = Array.from({ length: SHEETS }, (_, i) => {
      const seed = 40 + i * 7;
      const front = drawPage({ side: 'recto', kind: i === 0 ? 'title' : 'text', n: i * 2 + 3, seed });
      const back = mirrored(drawPage({ side: 'verso', kind: 'text', n: i * 2 + 4, seed: seed + 1 }));
      return [front, back];
    });

    function createCurledPage(i) {
      const positions = new Float32Array((SEG_X + 1) * (SEG_Y + 1) * 3);
      const uvs = new Float32Array((SEG_X + 1) * (SEG_Y + 1) * 2);
      const indices = [];
      for (let iy = 0; iy <= SEG_Y; iy++) {
        for (let ix = 0; ix <= SEG_X; ix++) {
          const index = iy * (SEG_X + 1) + ix;
          uvs[index * 2] = ix / SEG_X;
          uvs[index * 2 + 1] = iy / SEG_Y;
          if (ix < SEG_X && iy < SEG_Y) {
            const a = index, b = index + 1, c = index + SEG_X + 1, d = c + 1;
            indices.push(a, b, c, b, d, c);
          }
        }
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      geometry.setIndex(indices);
      const frontMat = new THREE.MeshStandardMaterial({ map: sheetTex[i][0], side: THREE.FrontSide, roughness: 0.95 });
      frontMat.shadowSide = THREE.DoubleSide;
      const backMat = new THREE.MeshStandardMaterial({ map: sheetTex[i][1], side: THREE.BackSide, roughness: 0.97 });
      const frontMesh = new THREE.Mesh(geometry, frontMat);
      const backMesh = new THREE.Mesh(geometry, backMat);
      frontMesh.castShadow = true;
      frontMesh.frustumCulled = backMesh.frustumCulled = false;
      book.add(frontMesh, backMesh);
      pickables.push(frontMesh, backMesh);
      return { geometry, positions, last: -1 };
    }
    const sheets = Array.from({ length: SHEETS }, (_, i) => createCurledPage(i));

    function setPageProgress(page, progress, layer) {
      const p = clamp(progress, 0, 1);
      if (Math.abs(p - page.last) < 1e-5) return;
      page.last = p;
      const e = smoother(p);
      const A = Math.PI * e;
      const lead = 0.5 * Math.sin(Math.PI * clamp(e / 0.28, 0, 1));
      const lag = 1.0 * Math.sin(Math.PI * clamp((e - 0.18) / 0.82, 0, 1));
      const sway = Math.sin(Math.PI * e);
      const dipF = Math.pow(Math.cos(A), 2);
      const base = paperZ + 0.012;
      const zRight = base + (SHEETS - 1 - layer) * DZ;
      const zLeft = base + layer * DZ;
      const zBase = lerp(zRight, zLeft, e);
      const ds = W / SEG_X;
      let ptr = 0;
      for (let iy = 0; iy <= SEG_Y; iy++) {
        const v = iy / SEG_Y;
        const vv = (v - 0.5) * 2;
        const leadK = 1 - 0.3 * vv;
        const lagK = 1 + 0.4 * vv;
        let x = 0, z = 0;
        for (let ix = 0; ix <= SEG_X; ix++) {
          const u = ix / SEG_X;
          if (ix > 0) {
            const um = (ix - 0.5) / SEG_X;
            const um13 = Math.pow(um, 1.3);
            const th = clamp(A + (lead * leadK - lag * lagK) * um13, 0, Math.PI);
            x += ds * Math.cos(th);
            z += ds * Math.sin(th);
          }
          const yy = (v - 0.5) * H * (1 - 0.03 * sway * Math.sin(Math.PI * u));
          page.positions[ptr++] = x;
          page.positions[ptr++] = yy;
          page.positions[ptr++] = zBase + z + dipF * dip(u);
        }
      }
      page.geometry.attributes.position.needsUpdate = true;
      page.geometry.computeVertexNormals();
      page.geometry.computeBoundingSphere();
    }
    sheets.forEach((s, i) => setPageProgress(s, 0, i));

    /* ───────── 氛围：轻微翻页暖光（调低饱和度避免画面发黄） ───────── */
    const pageGlow = new THREE.PointLight(0xfff4e0, 0, 8, 2);
    pageGlow.position.set(0.35, 0.15, 1.1);
    book.add(pageGlow);

    /* ───────── 交互、连续相机曲线与黑屏加载流 ───────── */
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const tp = { x: 0, y: 0 };
    const par = { x: 0, y: 0 };
    let hovered = false, hoverT = 0;
    let started = false, completed = false;
    let startAt = 0, t0 = null, last = 0;
    let tipTimer = null, tipDelayTimer = null, tipIndex = 0;
    let resourcePromise = null;
    let sequenceToken = 0;

    const camStart = new THREE.Vector3();
    const lookStart = new THREE.Vector3(W * 0.44, -0.05, 0);
    const lookV = new THREE.Vector3();
    let camCurve = null;
    let lookCurve = null;

    const T = {
      openA: 0.0,  openB: 1.35,
      page0: 0.88, pageGap: 0.28, pageDur: 0.96,
      levelA: 0.05, levelB: 3.85,
      camA: 0.0,   camB: 5.6,
      glowA: 0.55, glowB: 2.85,
      fadeA: 3.95, fadeB: 5.95,
      end: 6.15
    };

    function buildCameraCurves() {
      camCurve = new THREE.CatmullRomCurve3([
        camStart.clone(),
        new THREE.Vector3(0.0, 0.12, openDist),
        new THREE.Vector3(-0.12, 0.06, openDist * 1.02),
        new THREE.Vector3(W * 0.32, 0.03, lerp(openDist, endDist, 0.62)),
        new THREE.Vector3(W * 0.5, 0.0, endDist)
      ], false, 'centripetal', 0.5);

      lookCurve = new THREE.CatmullRomCurve3([
        lookStart.clone(),
        new THREE.Vector3(0.0, -0.01, 0.02),
        new THREE.Vector3(0.0, 0.0, 0.04),
        new THREE.Vector3(W * 0.34, 0.0, paperZ * 0.7),
        new THREE.Vector3(W * 0.5, 0.0, paperZ)
      ], false, 'centripetal', 0.5);
    }

    function clearOverlayTimers() {
      if (tipTimer) { clearInterval(tipTimer); tipTimer = null; }
      if (tipDelayTimer) { clearTimeout(tipDelayTimer); tipDelayTimer = null; }
    }

    function showTip(idx) {
      tipBox.classList.remove('visible');
      setTimeout(() => {
        tipText.textContent = TIPS[idx % TIPS.length];
        tipBox.classList.add('visible');
      }, 220);
    }

    async function runBlackoutSequence(token) {
      blackout.classList.add('interactive');
      loadingPanel.classList.add('show');
      chapterPanel.classList.remove('show');
      tipIndex = Math.floor(Math.random() * TIPS.length);
      tipBox.classList.remove('visible');

      // 先展示大耳机与佩戴提示，约 900ms 后随机展示一条小贴士；若加载时间更长则继续轮播
      tipDelayTimer = setTimeout(() => {
        if (token !== sequenceToken) return;
        showTip(tipIndex++);
        tipTimer = setInterval(() => {
          if (token !== sequenceToken) return;
          showTip(tipIndex++);
        }, 3500);
      }, 900);

      // 保证黑屏提示与随机小贴士至少有完整的展示时间，即使资源在开书动画期间已提前加载完毕
      const minShowcase = new Promise(resolve => setTimeout(resolve, 3800));
      try {
        await Promise.all([resourcePromise || Promise.resolve(), minShowcase]);
      } catch (e) {
        console.error(e);
      }
      if (token !== sequenceToken) return;
      clearOverlayTimers();

      loadingPanel.classList.remove('show');
      await new Promise(r => setTimeout(r, 550));
      if (token !== sequenceToken) return;

      if (CONFIG.showChapterIntro) {
        chapterSeasonEl.textContent = CONFIG.seasonLabel;
        chapterNameEl.textContent = CONFIG.chapterLabel;
        chapterPanel.classList.add('show');
        await new Promise(r => setTimeout(r, 1800));
        if (token !== sequenceToken) return;
        chapterPanel.classList.remove('show');
        await new Promise(r => setTimeout(r, 600));
        if (token !== sequenceToken) return;
      }

      try { CONFIG.onComplete && CONFIG.onComplete(); } catch (e) { console.error(e); }
      if (typeof CONFIG.onEnterReader === 'function') {
        CONFIG.onEnterReader();
      } else {
        readerTitle.textContent = `${CONFIG.seasonLabel} · ${CONFIG.chapterLabel}`;
        readerView.classList.add('active');
      }
    }

    function setNdc(ev) {
      ndc.x = (ev.clientX / window.innerWidth) * 2 - 1;
      ndc.y = -(ev.clientY / window.innerHeight) * 2 + 1;
    }
    function hitBook() {
      raycaster.setFromCamera(ndc, camera);
      return raycaster.intersectObjects(pickables, false).length > 0;
    }
    function beginSequence() {
      if (started || !embedState) return;
      started = true;
      sequenceToken++;
      startAt = performance.now()/1000;
      camStart.copy(camera.position);
      buildCameraCurves();
      caption.classList.add('gone');
      renderer.domElement.style.cursor = 'default';
      // 点击瞬间即开始在后台静默加载资源，黑屏后无缝衔接
      try {
        resourcePromise = CONFIG.loadResources ? Promise.resolve(CONFIG.loadResources()) : Promise.resolve();
      } catch (e) {
        resourcePromise = Promise.resolve();
      }
      try { CONFIG.onStart && CONFIG.onStart(); } catch (e) { console.error(e); }
      window.dispatchEvent(new CustomEvent('book:start'));
    }
    renderer.domElement.addEventListener('pointermove', ev => {
      setNdc(ev);
      tp.x = clamp(ndc.x, -1, 1);
      tp.y = clamp(ndc.y, -1, 1);
      if (started) return;
      hovered = hitBook();
      renderer.domElement.style.cursor = hovered ? 'pointer' : 'default';
    });
    renderer.domElement.addEventListener('pointerleave', () => { tp.x = tp.y = 0; hovered = false; });
    renderer.domElement.addEventListener('pointerdown', ev => {
      if (started) return;
      setNdc(ev);
      if (hitBook()) beginSequence();
    });
    const bookOpenWrap = document.getElementById('bookOpen');
    window.addEventListener('keydown', ev => {
      if (bookOpenWrap && getComputedStyle(bookOpenWrap).pointerEvents === 'none') return;
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); beginSequence(); }

    });
    replayBtn.addEventListener('click', reset);

    function reset() {
      sequenceToken++;
      clearOverlayTimers();
      started = false; completed = false; hovered = false; hoverT = 0; t0 = null;
      blackout.classList.remove('interactive');
      loadingPanel.classList.remove('show');
      chapterPanel.classList.remove('show');
      tipBox.classList.remove('visible');
      readerView.classList.remove('active');
      sheets.forEach((s, i) => setPageProgress(s, 0, i));
      coverPivot.rotation.y = 0;
      leftBlockGroup.visible = false;
      leftBlockGroup.rotation.y = Math.PI * 0.5;
      spineGroup.position.set(-0.015, 0, 0.0375);
      spineGroup.scale.set(1, 1, 1.65);
      camera.fov = FOV; camera.updateProjectionMatrix();
      caption.classList.remove('gone', 'ready');
      pageGlow.intensity = 0;
      renderer.toneMappingExposure = 1.0;
      if (typeof setBlackout === 'function') setBlackout(0);
    }
    /* 活数据：封面/书脊/季·章文案按书注入，动画本体共用一套 */
    let artwork = Promise.resolve(), edition = 0, selectedKey = '';
    function setBookData(data = {}) {
      const key=JSON.stringify(data);
      if (selectedKey === key) return artwork;
      selectedKey=key;
      const token=++edition;
      const pending=[];
      const redo=['title','chapterTitle','runningHead','tiantanTitle','tiantanHead','tiantanChapter']
        .some(k=>data[k]!==undefined && data[k]!==CONFIG[k]);
      Object.assign(CONFIG, Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined)));
      if (data.tone) { leather.color.set(data.tone[0]); leatherEdge.color.set(data.tone[1]); }
      if (redo) {
        sheetTex.forEach((pair, i) => {
          const seed = 40 + i * 7;
          pair[0].image = drawPage({ side: 'recto', kind: i === 0 ? 'title' : 'text', n: i * 2 + 3, seed }).image;
          pair[0].needsUpdate = true;
          pair[1].image = drawPage({ side: 'verso', kind: 'text', n: i * 2 + 4, seed: seed + 1 }).image;
          pair[1].needsUpdate = true;
        });
        tex.leftBase.image = drawPage({ side: 'verso', kind: 'ornament', seed: 11 }).image;
        tex.leftBase.needsUpdate = true;
        tex.rightBase.image = drawPage({ side: 'recto', kind: 'chapter', n: 7, seed: 18 }).image;
        tex.rightBase.needsUpdate = true;
      }
      if (data.coverImage) {
        pending.push(new Promise(resolve=>{
          const wrap = makeCoverWrapTextures(data.coverImage, (ok) => {
            resolve(); if(ok===false || token!==edition) return;
            for (const k of Object.keys(coverWrap)) {
              coverWrap[k].image = wrap[k].image;
              coverWrap[k].needsUpdate = true;
            }
          });
        }));
      }
      if (data.spineImage) {
        pending.push(new Promise(resolve=>{
          const st = imageTexture(data.spineImage, 170, 1270, (g, cw, ch) => {
            const sh = g.createLinearGradient(0, 0, cw, 0);
            sh.addColorStop(0, 'rgba(0,0,0,.42)'); sh.addColorStop(.18, 'rgba(0,0,0,0)');
            sh.addColorStop(.82, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.42)');
            g.fillStyle = sh; g.fillRect(0, 0, cw, ch);
          }, true, (ok) => {
            resolve(); if(ok===false || token!==edition) return;
            spineTex.image = st.image; spineTex.needsUpdate = true;
          });
        }));
      }
      artwork=Promise.all(pending);
      return artwork;
    }

    // Match CSS perspective-origin: 50% 100% using an off-axis camera. This also
    // handles a dragged yaw and the different trim sizes of the two editions.
    function prepare({anchor, angleDeg=-28, rect}={}) {
      const vw=innerWidth, vh=innerHeight;
      const css=anchor && getComputedStyle(anchor);
      const box=anchor?.querySelector('.b3d__box');
      const m=box && new DOMMatrixReadOnly(getComputedStyle(box).transform);
      const pin=anchor?.getBoundingClientRect();
      const perspective=parseFloat(css?.perspective)||1700;
      FOV=2*Math.atan(vh/2/perspective)*180/Math.PI;
      TAN=Math.tan(THREE.MathUtils.degToRad(FOV/2));
      layout();
      const unit=(H+.09)/(box?.offsetHeight || rect?.height || 326);
      const dist=(perspective-(m?.m43||0))*unit;
      BASE.ry=m ? Math.atan2(m.m31,m.m11) : angleDeg*Math.PI/180;
      const sx=(box?.offsetWidth||200)*unit/(W+.075);
      const sz=(parseFloat(css?.getPropertyValue('--t'))||44)*unit/.323;
      const px=pin ? pin.left+pin.width/2 : rect ? rect.left+rect.width/2 : vw/2;
      const py=pin ? pin.bottom : rect ? rect.top+rect.height : vh/2+(H+.09)/unit/2;
      const center=new THREE.Vector3(W*.5*sx,0,.0425*sz).applyAxisAngle(new THREE.Vector3(0,1,0),BASE.ry);
      const offX=((m?.m41||0)+(box?.offsetWidth||0)/2)*unit-center.x;
      const offY=(H+.09)/2-BASE.y;
      embedState={dist,offX,offY,offZ:-center.z,endDist,sx,sz,dx:vw/2-px,dy:vh/2-py};
      restDist=dist;
      lookStart.set(0,0,0);
      caption.classList.add('gone');
      setBlackout(0);
    }

    async function reveal(anchor) {
      const settled=anchor.getAnimations({subtree:true})
        .filter(a=>a.transitionProperty==='transform'||a.transitionProperty==='--t')
        .map(a=>a.finished.catch(()=>{}));
      await Promise.race([Promise.all([artwork,...settled]),new Promise(ok=>setTimeout(ok,900))]);
      if(!anchor.classList.contains('is-out')) throw new Error('Book no longer on display');
      reset();
      prepare({anchor});
      // Draw before switching visibility. Do not remove a flex item from the shelf.
      frame(performance.now());
      bookOpenWrap.classList.add('show');
      anchor.style.opacity='0';
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        beginSequence();
        requestAnimationFrame(frame);
      }));
    }
    function unprepare() {
      embedState = null;
      camera.clearViewOffset();
      FOV = 34;
      TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
      BASE.ry = -28 * Math.PI / 180;
      layout();
    }
    window.floatingBook = { start: beginSequence, replay: reset, reveal, prepare, unprepare, setBookData, config: CONFIG };

    /* ───────── 主循环 ───────── */
    let blackoutShown = 1;
    function setBlackout(v) {
      v = clamp(v, 0, 1);
      if (Math.abs(v - blackoutShown) > 0.002 || v === 0 || v === 1) {
        blackoutShown = v;
        blackout.style.opacity = v.toFixed(3);
      }
    }
    const BASE = { rx: 0, ry: -28 * Math.PI / 180, rz: 0, y: 0.06, camY: 0.24 };

    function frame(ms) {
      if (!embedState || completed) return;
      const now = ms / 1000;
      if (t0 === null) { t0 = now; last = now; }
      const dt = clamp(now - last, 0, 0.05);
      last = now;
      const life = now - t0;

      par.x += (tp.x - par.x) * (1 - Math.exp(-dt * 4.5));
      par.y += (tp.y - par.y) * (1 - Math.exp(-dt * 4.5));
      hoverT += ((hovered && !started ? 1 : 0) - hoverT) * (1 - Math.exp(-dt * 6));

      const intro = embedState ? 1 : easeOutCubic(seg(life, 0.1, 2.2));
      const el = started ? now - startAt : 0;
      const damp = started ? 1 - smooth(seg(el, 0, 1.5)) : 1;
      const L = started ? smoother(seg(el, T.levelA, T.levelB)) : 0;
      const openP = started ? smoother(seg(el, T.openA, T.openB)) : 0;
      const lift = started ? smooth(seg(el, 0, 0.9)) * (1 - smooth(seg(el, 1.8, 3.6))) : 0;

      const swayAmp = started ? smooth(seg(el,0,.55)) : 0;  // 交接前静止，与 CSS 书严丝合缝
      const oy = Math.sin(now * 0.82) * 0.065 * swayAmp;
      const rz = Math.sin(now * 0.48) * 0.011 * swayAmp;
      const ry = Math.sin(now * 0.37) * 0.011 * swayAmp;
      const rx = Math.sin(now * 0.6 + 1.0) * 0.008 * swayAmp;
      const rotX = lerp(BASE.rx, 0, L) + (rx - par.y * 0.04*swayAmp) * damp;
      const rotY = lerp(BASE.ry, 0, L) + (ry + par.x * 0.06*swayAmp) * damp;
      const rotZ = lerp(BASE.rz, 0, L) + rz * damp;
      const bookY = lerp(BASE.y, 0, L) + oy * damp + lift * 0.08 - 0.28 * (1 - intro);
      const baseScale = (0.94 + 0.06 * intro) * (1 + 0.025 * hoverT);

      book.rotation.set(rotX, rotY, rotZ);
      const offX = embedState ? lerp(embedState.offX, 0, L) : 0;
      const offY = embedState ? lerp(embedState.offY, 0, L) : 0;
      book.position.set(offX, bookY + offY, lerp(embedState.offZ,0,L));
      book.scale.set(lerp(embedState.sx,1,L)*baseScale,baseScale,lerp(embedState.sz,1,L)*baseScale);
      camera.setViewOffset(innerWidth,innerHeight,embedState.dx*(1-L),embedState.dy*(1-L),innerWidth,innerHeight);

      coverPivot.rotation.y = -Math.PI * openP;
      spineGroup.position.set(lerp(-0.015, 0, openP), 0, lerp(0.0375, -0.10, openP));
      spineGroup.scale.set(1, 1, lerp(2.08, 1.0, openP));

      leftBlockGroup.visible = openP >= 0.495;
      if (leftBlockGroup.visible) {
        const leftAngle = (1 - openP) * Math.PI;
        leftBlockGroup.rotation.y = clamp(leftAngle, 0, Math.PI * 0.5);
      }

      if (started) {
        sheets.forEach((s, i) => {
          const a = T.page0 + i * T.pageGap;
          setPageProgress(s, seg(el, a, a + T.pageDur), i);
        });
      }

      let camT = 0;
      if (!started) {
        const rd = restDist * (1 + 0.08 * (1 - intro));
        camera.fov = FOV;

        camera.position.set(0,0,rd);
        camera.lookAt(lookStart);
        camera.updateProjectionMatrix();
      } else {
        const rawCam = seg(el, T.camA, T.camB);
        camT = smoother(Math.pow(rawCam, 0.78));
        camCurve.getPoint(camT, camera.position);
        lookCurve.getPoint(camT, lookV);
        camera.lookAt(lookV);
        camera.fov = lerp(FOV, 28.5, smoother(camT));
        camera.updateProjectionMatrix();
        if (camT > 0) camera.rotateZ(-0.01 * camT + 0.005 * Math.sin(Math.PI * camT));
      }
      vignette.style.opacity = (started ? 0.42 + 0.34 * camT : 0.48).toFixed(3);

      const glow = started ? smooth(seg(el, T.glowA, T.glowB)) : 0;
      pageGlow.intensity = 6 * glow;
      rimLight.intensity = 8 + 4 * hoverT;

      let f = 0;
      if (!started) {
        setBlackout(embedState ? 0 : 1 - smooth(seg(life, 0.1, 1.5)));
      } else {
        f = smooth(seg(el, T.fadeA, T.fadeB));
        setBlackout(f);
      }
      renderer.toneMappingExposure = 1.0 * (1 + 0.04 * glow) * (1 - 0.82 * smooth(seg(el, 3.6, 5.9)));  // 推进中持续压暗

      if (!started) {
        caption.classList.toggle('ready', life > 1.7);
        caption.classList.toggle('hot', hovered);
      }

      if (started && !completed && el >= T.end) {
        completed = true;
        setBlackout(1);
        window.dispatchEvent(new CustomEvent('book:blackout'));
        runBlackoutSequence(sequenceToken);
      }
      if (completed) return;

      {
        const rp = ribbonGeo.attributes.position.array;
        for (let i = 0; i < rp.length; i += 3) {
          const t = (0.26 - ribbonBase[i + 1]) / 0.52;
          rp[i] = ribbonBase[i] + Math.sin(now * 1.4 - t * 2.4) * 0.03 * t;
          rp[i + 2] = ribbonBase[i + 2] + Math.cos(now * 1.1 - t * 2.0) * 0.022 * t;
        }
        ribbonGeo.attributes.position.needsUpdate = true;
        ribbonGeo.computeVertexNormals();
      }

      renderer.render(scene, camera);
      if(started && !completed) requestAnimationFrame(frame);
    }

    window.addEventListener('resize', () => {
      layout();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75,Math.sqrt(1750000/(innerWidth*innerHeight))));
    });
  