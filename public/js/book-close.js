/* 合书归架动画（three.js CDN）— 阅读页退出时懒加载。源 reader-final.html 合书模块。
   API：window.closingBridge { setTarget, reset, setSpineImage }；事件 book:closing/book:shelved */

    import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';

    const { clamp, lerp } = THREE.MathUtils;
    const smooth = t => t * t * (3 - 2 * t);
    const smoother = t => t * t * t * (t * (t * 6 - 15) + 10);
    const easeInOutCubic = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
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

    const root = document.getElementById('closingWrap');
    const stage = root.querySelector('#stage');
    const stageBg = root.querySelector('#stageBg');
    const vignette = root.querySelector('#vignette');
    const readerLayer = root.querySelector('#readerLayer');
    const closeBtn = root.querySelector('#closeBtn');
    const shelfHint = root.querySelector('#shelfHint');
    const modePcBtn = root.querySelector('#modePcBtn');
    const modeMobileBtn = root.querySelector('#modeMobileBtn');
    const speedBtn = root.querySelector('#speedBtn');
    const replayBtn = root.querySelector('#replayBtn');
    const errorBox = root.querySelector('#error');

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (err) {
      errorBox.style.display = 'grid';
      throw err;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(stage.clientWidth, stage.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    stage.appendChild(renderer.domElement);

    /* ───────── 真实精装书比例 ───────── */
    const W = 1.48;
    const H = 2.412;  // 与书架/开书模块同一本书的比例
    const COVER_T = 0.018;
    const BLOCK_T = 0.096;
    const CLOSED_T = COVER_T * 2 + BLOCK_T + 0.012;
    const paperZ = BLOCK_T * 0.5;

    const FOV = 34;
    const TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const fitDist = (width, aspect) => width / (2 * TAN * aspect);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, stage.clientWidth / stage.clientHeight, 0.2, 60);

    let forceMode = null;
    let speedFactor = 1;
    function isMobile() {
      if (forceMode === 'mobile') return true;
      if (forceMode === 'pc') return false;
      return stage.clientWidth < 768;
    }

    let startDist = 3.6;   // 阅读器拉远匹配 3D 书页后的起始距离
    let bookDist = 5.0;    // 合上后完整看见整本书的距离
    let endDist = 5.2;     // 收镜时与书架的距离
    let rebuildCameraPath = () => {};
    function updateCameraMetrics() {
      const a = stage.clientWidth / stage.clientHeight;
      camera.aspect = a;
      camera.updateProjectionMatrix();
      const pageW = isMobile() ? W : W * 2;
      // 起始取景贴近阅读器满屏状态：书页高占屏 ~90%，阅读器缓慢拉远到与它重合
      // （旧版 0.80 边距 + 距离钳制会让手机端书页溢出屏宽，阅读器被迫放大裁切 = 跳变）
      startDist = Math.max(fitDist(pageW / (isMobile() ? 0.84 : 0.92), a), (H / 0.90) / (2 * TAN));
      bookDist = Math.max(fitDist(isMobile() ? W * 1.95 : W * 1.65, a), (H * 1.42) / (2 * TAN));
      endDist = clamp(fitDist(4.6, a), 5.0, 9.5);
      rebuildCameraPath();
    }
    updateCameraMetrics();

    scene.add(new THREE.HemisphereLight(0xe4e9ff, 0x29202a, 1.25));
    const keyLight = new THREE.DirectionalLight(0xffe6c4, 2.8);
    keyLight.position.set(-3.6, 4.8, 5.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.left = -3.4;
    keyLight.shadow.camera.right = 3.4;
    keyLight.shadow.camera.top = 3.4;
    keyLight.shadow.camera.bottom = -3.4;
    keyLight.shadow.bias = -0.0003;
    keyLight.shadow.normalBias = 0.01;
    keyLight.shadow.radius = 3;
    scene.add(keyLight);

    const coolFill = new THREE.PointLight(0x849acb, 24, 16, 2);
    coolFill.position.set(3.7, 1.2, 3.2);
    scene.add(coolFill);

    const rimLight = new THREE.PointLight(0xb77d52, 16, 14, 2);
    rimLight.position.set(-2.5, -2.4, -2.5);
    scene.add(rimLight);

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

    function makeLeatherBump() {
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      const g = c.getContext('2d');
      const r = rng(7);
      g.fillStyle = '#808080';
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 11000; i++) {
        const l = r() > 0.5 ? 255 : 0;
        g.fillStyle = `rgba(${l},${l},${l},${r() * 0.14})`;
        g.fillRect(r() * 256, r() * 256, 1 + r() * 2.4, 1 + r() * 2.4);
      }
      const t = new THREE.CanvasTexture(c);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(3, 4);
      return t;
    }

    function makeStripes(vertical) {
      const c = document.createElement('canvas');
      c.width = vertical ? 8 : 256;
      c.height = vertical ? 256 : 8;
      const g = c.getContext('2d');
      const r = rng(vertical ? 3 : 5);
      g.fillStyle = '#e9dec3';
      g.fillRect(0, 0, c.width, c.height);
      for (let i = 0; i < 256; i++) {
        g.fillStyle = `rgba(120,92,52,${0.05 + r() * 0.13})`;
        if (vertical) g.fillRect(0, i, 8, 1); else g.fillRect(i, 0, 1, 8);
      }
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    }

    const PW = 800, PH = 1178;
    function drawRicePage(kind, seed) {
      const c = document.createElement('canvas');
      c.width = PW; c.height = PH;
      const g = c.getContext('2d');
      const rnd = rng(seed);
      const recto = kind === 'rightText' || kind === 'printedLeaf';

      g.fillStyle = '#f5efe2';  // 与 DOM 纸色同一平色
      g.fillRect(0, 0, PW, PH);

      for (let i = 0; i < (kind === 'blankLeft' ? 0 : 22); i++) {
        const x = rnd() * PW, y = rnd() * PH, rad = 70 + rnd() * 160;
        const rg = g.createRadialGradient(x, y, 0, x, y, rad);
        rg.addColorStop(0, `rgba(160,126,78,${0.025 + rnd() * 0.03})`);
        rg.addColorStop(1, 'rgba(160,126,78,0)');
        g.fillStyle = rg;
        g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
      for (let i = 0; i < (kind === 'blankLeft' ? 0 : 4200); i++) {
        g.fillStyle = `rgba(100,76,42,${rnd() * 0.035})`;
        g.fillRect(rnd() * PW, rnd() * PH, 1 + rnd() * 2, 1 + rnd() * 2);
      }

      const gs = recto ? 0 : PW, ge = recto ? 170 : PW - 170;
      const gg = g.createLinearGradient(gs, 0, ge, 0);
      gg.addColorStop(0, 'rgba(60,38,16,.28)');
      gg.addColorStop(0.35, 'rgba(60,38,16,.09)');
      gg.addColorStop(1, 'rgba(60,38,16,0)');
      g.fillStyle = gg;
      g.fillRect(Math.min(gs, ge), 0, 170, PH);

      const serif = '"Noto Serif SC", "Songti SC", Georgia, serif';

      if (kind === 'blankLeft') {
        g.strokeStyle = 'rgba(158, 56, 41, 0.25)';
        g.lineWidth = 2;
        g.strokeRect(PW / 2 - 22, PH / 2 - 22, 44, 44);
        g.fillStyle = 'rgba(158, 56, 41, 0.34)';
        g.font = `16px ${serif}`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('陟遐', PW / 2, PH / 2);
      } else if (kind === 'printedLeaf' || kind === 'printedLeafBack') {
        const x0 = 96, x1 = PW - 84;
        g.strokeStyle = 'rgba(107,94,79,0.16)';
        g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(x0, 134); g.lineTo(x1, 134); g.stroke();
        g.beginPath(); g.moveTo(x0, PH - 118); g.lineTo(x1, PH - 118); g.stroke();
        g.fillStyle = 'rgba(42,36,29,0.20)';
        for (let row = 0; row < 12; row++) {
          const y = 210 + row * 66;
          const lineW = (x1 - x0) * (row % 4 === 3 ? 0.56 + rnd() * 0.25 : 0.92 + rnd() * 0.08);
          g.fillRect(x0, y, lineW, 8);
        }
        g.fillStyle = 'rgba(138,123,104,0.45)';
        g.font = `18px ${serif}`;
        g.textAlign = kind === 'printedLeaf' ? 'left' : 'right';
        g.fillText('幕间 · 奥之细道', kind === 'printedLeaf' ? x0 : x1, 112);
      } else if (kind === 'rightText') {
        const x0 = 96, x1 = PW - 84;
        g.fillStyle = '#8a7b68';
        g.font = `20px ${serif}`;
        g.textAlign = 'left';
        g.fillText('幕间 · 奥之细道', x0, 112);
        g.textAlign = 'right';
        g.fillText('第一幕', x1, 112);
        g.strokeStyle = 'rgba(107,94,79,0.22)';
        g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(x0, 134); g.lineTo(x1, 134); g.stroke();

        g.fillStyle = '#2a241d';
        g.textAlign = 'left';
        g.font = `600 40px ${serif}`;
        g.fillText('石阶尽头有风来', x0, 212);

        const paragraphs = [
          '晨雾尚未散尽时，山道上的青苔还带着昨夜的露气。风从林梢掠过，把几片迟落的樱瓣吹到石阶边缘，轻轻贴在微湿的石面上。',
          '他停下脚步，抬头望向松林深处。远处的雪峰在淡青色的天幕下露出一线冷光，山风穿过松针，发出低沉而绵长的沙沙声。',
          '翻过这一页时，纸张发出极轻的脆响。日光恰好斜斜落进窗棂，在宣纸的纤维间晕开一层温润的暖意，字迹也随之柔和下来。',
          '若此时合上书卷，墨香与山风便会一同被夹进纸页深处，静静等待下一次翻开。'
        ];
        g.font = `25px ${serif}`;
        let y = 290;
        for (const p of paragraphs) {
          let line = '';
          for (const ch of p) {
            const test = line + ch;
            if (g.measureText(test).width > (x1 - x0)) {
              g.fillText(line, x0, y);
              line = ch;
              y += 46;
            } else {
              line = test;
            }
          }
          if (line) { g.fillText(line, x0, y); y += 64; }
        }

        g.strokeStyle = 'rgba(107,94,79,0.16)';
        g.beginPath(); g.moveTo(x0, PH - 118); g.lineTo(x1, PH - 118); g.stroke();
        g.fillStyle = '#8a7b68';
        g.font = `19px ${serif}`;
        g.fillText('幕间物语', x0, PH - 82);
        g.textAlign = 'right';
        g.fillText('番外传记', x1, PH - 82);
      }

      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = maxAniso;
      return t;
    }

    function drawCoverTexture() {
      const c = document.createElement('canvas');
      c.width = 640; c.height = 940;
      const g = c.getContext('2d');
      const bg = g.createLinearGradient(0, 0, 640, 940);
      bg.addColorStop(0, '#4e5b52');
      bg.addColorStop(1, '#2f3a33');
      g.fillStyle = bg;
      g.fillRect(0, 0, 640, 940);

      g.strokeStyle = 'rgba(213, 184, 123, 0.55)';
      g.lineWidth = 3;
      g.strokeRect(42, 42, 556, 856);
      g.strokeStyle = 'rgba(213, 184, 123, 0.25)';
      g.lineWidth = 1.5;
      g.strokeRect(56, 56, 528, 828);

      const serif = '"Noto Serif SC", "Songti SC", Georgia, serif';
      g.fillStyle = '#d5b87b';
      g.textAlign = 'center';
      g.font = `22px ${serif}`;
      g.fillText('幕 间 物 语', 320, 145);

      g.font = `600 66px ${serif}`;
      ['奥', '之', '细', '道'].forEach((ch, idx) => g.fillText(ch, 320, 340 + idx * 84));

      g.font = `24px ${serif}`;
      g.fillStyle = 'rgba(213, 184, 123, 0.8)';
      g.fillText('犬弥 著', 320, 815);

      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = maxAniso;
      return t;
    }

    function drawSpineTexture() {
      const c = document.createElement('canvas');
      c.width = 128; c.height = 1024;
      const g = c.getContext('2d');
      const bg = g.createLinearGradient(0, 0, 128, 0);
      bg.addColorStop(0, '#333f37');
      bg.addColorStop(0.5, '#4e5b52');
      bg.addColorStop(1, '#2b352e');
      g.fillStyle = bg;
      g.fillRect(0, 0, 128, 1024);

      g.fillStyle = '#c5a468';
      g.fillRect(0, 92, 128, 5);
      g.fillRect(0, 110, 128, 2);
      g.fillRect(0, 912, 128, 2);
      g.fillRect(0, 928, 128, 5);

      const serif = '"Noto Serif SC", "Songti SC", Georgia, serif';
      g.fillStyle = '#e4c98e';
      g.textAlign = 'center';
      g.font = `600 42px ${serif}`;
      ['奥', '之', '细', '道'].forEach((ch, i) => g.fillText(ch, 64, 240 + i * 56));

      g.fillStyle = '#9e3829';
      g.beginPath();
      g.arc(64, 540, 8, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = 'rgba(228, 201, 142, 0.78)';
      g.font = `22px ${serif}`;
      ['犬', '弥', '著'].forEach((ch, i) => g.fillText(ch, 64, 720 + i * 32));

      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = maxAniso;
      return t;
    }

    function mirrored(t) {
      t.wrapS = THREE.RepeatWrapping;
      t.repeat.x = -1;
      t.offset.x = 1;
      return t;
    }

    const tex = {
      leftBlank: drawRicePage('blankLeft', 21),
      rightText: drawRicePage('rightText', 22),
      leafPlain: drawRicePage('printedLeaf', 23),
      leafPlainBack: mirrored(drawRicePage('printedLeafBack', 24)),
      leftSeal: mirrored(drawRicePage('blankLeft', 25)),
      coverFace: drawCoverTexture(),
      spineFace: drawSpineTexture()
    };

    /* ───────── 书本 3D 模型 ───────── */
    const bookRig = new THREE.Group();
    scene.add(bookRig);
    const book = new THREE.Group();
    book.position.set(-W * 0.5, 0, -paperZ);
    bookRig.add(book);

    const leather = new THREE.MeshStandardMaterial({
      color: 0x3c4a41, roughness: 0.78, metalness: 0.04,
      bumpMap: makeLeatherBump(), bumpScale: 0.7
    });
    const paperEdge = new THREE.MeshStandardMaterial({ color: 0xe7dcc2, roughness: 0.98 });
    const paperSideX = new THREE.MeshStandardMaterial({ map: makeStripes(false), roughness: 0.98 });
    const paperSideY = new THREE.MeshStandardMaterial({ map: makeStripes(true), roughness: 0.98 });
    const paperBlockMats = [paperSideX, paperSideX, paperSideY, paperSideY, paperEdge, paperEdge];

    function addBox(parent, size, pos, mat, cast = true, receive = true) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(...size), mat);
      m.position.set(...pos);
      m.castShadow = cast;
      m.receiveShadow = receive;
      parent.add(m);
      return m;
    }

    const coverZ = -BLOCK_T * 0.5 - COVER_T * 0.5;
    addBox(book, [W + 0.02, H + 0.03, COVER_T], [W * 0.5 + 0.006, 0, coverZ], leather);
    addBox(book, [W - 0.01, H - 0.02, BLOCK_T], [W * 0.5, 0, 0], paperBlockMats);

    const archUp = u => 0.014 * Math.sin(Math.PI * u);
    function makeStaticPage(parent, side, map, zPos = paperZ + 0.002, flat = false) {
      const g = new THREE.PlaneGeometry(W, H, 24, 1);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const u = side > 0 ? p.getX(i) / W + 0.5 : 0.5 - p.getX(i) / W;
        p.setZ(i, archUp(u));
        p.setX(i, p.getX(i) + side * W * 0.5);
      }
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, flat
        ? new THREE.MeshBasicMaterial({ map, toneMapped: false })
        : new THREE.MeshStandardMaterial({ map, roughness: 0.95, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.2 }));
      m.position.z = zPos;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    }
    makeStaticPage(book, 1, tex.rightText, paperZ + 0.002, true);

    const ribbonGeo = new THREE.PlaneGeometry(0.044, 0.48, 1, 14);
    const ribbon = new THREE.Mesh(
      ribbonGeo,
      new THREE.MeshStandardMaterial({ color: 0x7a1f2b, roughness: 0.55, side: THREE.DoubleSide })
    );
    ribbon.position.set(0.01, -(H + 0.07) / 2 - 0.21, 0.0);
    ribbon.castShadow = true;
    book.add(ribbon);
    const ribbonBase = ribbonGeo.attributes.position.array.slice();

    const leftCoverPivot = new THREE.Group();
    book.add(leftCoverPivot);

    addBox(leftCoverPivot, [W + 0.02, H + 0.03, COVER_T], [-W * 0.5 - 0.006, 0, coverZ], leather);
    const innerEndpaper = new THREE.Mesh(
      new THREE.PlaneGeometry(W - 0.01, H - 0.02),
      new THREE.MeshBasicMaterial({ map: tex.leftSeal, toneMapped: false })
    );
    innerEndpaper.position.set(-W * 0.5, 0, coverZ + COVER_T * 0.5 + 0.001);
    leftCoverPivot.add(innerEndpaper);

    const frontCoverPlate = new THREE.Mesh(
      new THREE.PlaneGeometry(W + 0.018, H + 0.028),
      new THREE.MeshStandardMaterial({ map: tex.coverFace, roughness: 0.72, metalness: 0.08 })
    );
    frontCoverPlate.position.set(-W * 0.5 - 0.006, 0, coverZ - COVER_T * 0.5 - 0.001);
    frontCoverPlate.rotation.y = Math.PI;
    leftCoverPivot.add(frontCoverPlate);

    const spineGroup = new THREE.Group();
    book.add(spineGroup);
    const spineMat = new THREE.MeshBasicMaterial({ map: tex.spineFace, toneMapped: false });  // 与 CSS 书脊同色
    const spineMats = [leather, spineMat, leather, leather, paperEdge, paperEdge];
    addBox(spineGroup, [COVER_T, H + 0.03, CLOSED_T + 0.004], [0, 0, 0], spineMats, true, true);

    /* ───────── 14 层纤薄连续翻页网格 ───────── */
    const SEG_X = 34, SEG_Y = 24;
    const SHEETS = 14;
    const DZ = 0.0014;

    function createCurledPage(layer) {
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
      const frontMat = new THREE.MeshStandardMaterial({ map: tex.leafPlain, side: THREE.FrontSide, roughness: 0.95, emissive: 0xffffff, emissiveMap: tex.leafPlain, emissiveIntensity: 0.2 });
      frontMat.shadowSide = THREE.DoubleSide;
      const backMap = tex.leftSeal;  // 书页背面不印字：左侧整叠空白页，只留印章
      const backMat = new THREE.MeshBasicMaterial({ map: backMap, side: THREE.BackSide, toneMapped: false });
      const frontMesh = new THREE.Mesh(geometry, frontMat);
      const backMesh = new THREE.Mesh(geometry, backMat);
      frontMesh.castShadow = true;
      frontMesh.frustumCulled = backMesh.frustumCulled = false;
      book.add(frontMesh, backMesh);
      return { geometry, positions, frontMesh, backMesh, last: -1, lastMix: -1, lastK: -1 };
    }
    const sheets = Array.from({ length: SHEETS }, (_, i) => createCurledPage(i));

    function setPageProgress(page, progress, layer, mix, stackK) {
      const p = clamp(progress, 0, 1);
      if (Math.abs(p - page.last) < 1e-5 && Math.abs(mix - page.lastMix) < 1e-3 && Math.abs(stackK - page.lastK) < 1e-3) return;
      page.last = p; page.lastMix = mix; page.lastK = stackK;
      const e = smooth(p);
      const A = Math.PI * e;
      const q = lerp(e, 1 - e, mix);
      const sgn = lerp(1, -1, mix);
      const jit = 1 + 0.09 * Math.sin(layer * 1.9 + 1.1);
      const lead = 0.56 * jit * Math.sin(Math.PI * clamp(q / 0.28, 0, 1));
      const lag = 1.08 * jit * Math.sin(Math.PI * clamp((q - 0.18) / 0.82, 0, 1));
      const sway = Math.sin(Math.PI * e);
      const dipF = Math.pow(Math.cos(A), 2);
      const base = paperZ + 0.005;
      const zRight = base + (SHEETS - 1 - layer) * DZ * stackK;
      const zLeft = base + layer * DZ;
      const zBase = lerp(zRight, zLeft, e);
      const ds = W / SEG_X;
      let ptr = 0;
      for (let iy = 0; iy <= SEG_Y; iy++) {
        const v = iy / SEG_Y;
        const vv = (v - 0.5) * 2;
        const leadK = 1 - 0.34 * vv;
        const lagK = 1 + 0.42 * vv;
        let x = 0, z = 0;
        for (let ix = 0; ix <= SEG_X; ix++) {
          const u = ix / SEG_X;
          if (ix > 0) {
            const um = (ix - 0.5) / SEG_X;
            const th = clamp(A + sgn * (lead * leadK - lag * lagK) * Math.pow(um, 1.35), 0, Math.PI);
            x += ds * Math.cos(th);
            z += ds * Math.sin(th);
          }
          const arch = 0.045 * sway * Math.sin(Math.PI * u);
          const yy = (v - 0.5) * H * (1 - 0.026 * sway * Math.sin(Math.PI * u));
          page.positions[ptr++] = x;
          page.positions[ptr++] = yy;
          page.positions[ptr++] = zBase + z + arch + dipF * archUp(u);
        }
      }
      page.geometry.attributes.position.needsUpdate = true;
      page.geometry.computeVertexNormals();
      page.geometry.computeBoundingSphere();
    }

    /* ───────── 3D 书架模型 ───────── */
    const shelfGroup = new THREE.Group();
    shelfGroup.position.set(0, -0.35, -3.4);
    shelfGroup.visible = false;
    scene.add(shelfGroup);

    const glowTex = radialTexture([[0, 'rgba(255,255,255,1)'], [0.4, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']]);
    const halo = new THREE.Mesh(
      new THREE.PlaneGeometry(11, 11),
      new THREE.MeshBasicMaterial({ map: glowTex, color: 0x6f78a8, transparent: true, opacity: 0.28, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })
    );
    halo.position.set(0, 0.1, -4.6);
    scene.add(halo);

    const MOTES = 110;
    const motePos = new Float32Array(MOTES * 3);
    const moteSpd = new Float32Array(MOTES);
    {
      const r = rng(99);
      for (let i = 0; i < MOTES; i++) {
        motePos[i * 3] = (r() - 0.5) * 10;
        motePos[i * 3 + 1] = (r() - 0.5) * 7;
        motePos[i * 3 + 2] = -4 + r() * 5;
        moteSpd[i] = 0.02 + r() * 0.05;
      }
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const dotTex = radialTexture([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,.5)'], [1, 'rgba(255,255,255,0)']], 64);
    const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({
      map: dotTex, color: 0xe0cfaa, size: 0.05, transparent: true, opacity: 0.45,
      sizeAttenuation: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false
    }));
    scene.add(motes);

    /* ───────── 右页纹理 = DOM 阅读器的实测排版 ─────────
       量字号/行框/位置逐行画进纹理，交叉淡化时文字重合，而不是两套排版对猜。 */
    function buildRightTextureFromDOM() {
      const layer = readerLayer;
      const lr = layer.getBoundingClientRect();
      if (!lr.width) return;
      const vw = stage.clientWidth, vh = stage.clientHeight;
      const visH = 2 * startDist * TAN;
      const visW = visH * (vw / vh);
      const pageW = isMobile() ? W : W * 2;
      const targetPxW = vw * (pageW / visW);
      const targetPxH = vh * (H / visH);
      const w0 = lr.width, h0 = lr.height;
      const sT = Math.max(targetPxW / w0, targetPxH / h0);
      const visDomW = targetPxW / sT, visDomH = targetPxH / sT;
      // 右页在 DOM 坐标中的区域（拉远裁切后剩下的那块）
      const regionW = isMobile() ? visDomW : visDomW / 2;
      const regionX = isMobile() ? (w0 - visDomW) / 2 : w0 / 2;
      const regionY = (h0 - visDomH) / 2;
      const CW = 1000, CH = Math.round(CW * H / W);
      const k = CW / regionW;
      const c = document.createElement('canvas');
      c.width = CW; c.height = CH;
      const g = c.getContext('2d');
      g.fillStyle = '#f5efe2';
      g.fillRect(0, 0, CW, CH);
      // 书脊沟阴影（与 DOM --gutter 淡入的 inset 阴影同一形状）
      const gg = g.createLinearGradient(0, 0, CW * 0.21, 0);
      gg.addColorStop(0, 'rgba(60,38,16,.28)');
      gg.addColorStop(0.35, 'rgba(60,38,16,.09)');
      gg.addColorStop(1, 'rgba(60,38,16,0)');
      g.fillStyle = gg;
      g.fillRect(0, 0, CW * 0.21, CH);

      const X = px => (px - lr.left - regionX) * k;
      const Y = py => (py - lr.top - regionY) * k;
      const setFont = el => {
        const cs = getComputedStyle(el);
        g.font = `${cs.fontWeight} ${parseFloat(cs.fontSize) * k}px ${cs.fontFamily}`;
        g.fillStyle = cs.color;
        try { g.letterSpacing = `${(parseFloat(cs.letterSpacing) || 0) * k}px`; } catch (e) {}
        return cs;
      };
      const drawSpan = el => {
        if (!el) return;
        setFont(el);
        const r = el.getBoundingClientRect();
        g.textAlign = 'left';
        g.textBaseline = 'alphabetic';
        g.fillText(el.textContent.trim(), X(r.left), Y(r.top) + parseFloat(getComputedStyle(el).fontSize) * k * 0.92);
      };
      const drawLines = el => {
        if (!el) return;
        const cs = setFont(el);
        const fs = parseFloat(cs.fontSize) * k;
        const lines = [];
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        const range = document.createRange();
        let node;
        while ((node = walker.nextNode())) {
          for (let i = 0; i < node.length; i++) {
            range.setStart(node, i);
            range.setEnd(node, i + 1);
            const r = range.getBoundingClientRect();
            if (!r.width && !r.height) continue;
            const line = lines.find(l => Math.abs(l.top - r.top) < 2);
            if (line) line.text += node.data[i];
            else lines.push({ text: node.data[i], left: r.left, top: r.top, height: r.height });
          }
        }
        g.textAlign = 'left';
        g.textBaseline = 'alphabetic';
        for (const l of lines) {
          if (!l.text.trim()) continue;
          g.fillText(l.text, X(l.left), Y(l.top) + fs * 0.92);
        }
      };
      const meta = layer.querySelector('.chapter-meta');
      const footer = layer.querySelector('.reader-footer');
      if (meta) {
        meta.querySelectorAll('span').forEach(drawSpan);
        const r = meta.getBoundingClientRect();
        g.fillStyle = 'rgba(107,94,79,0.22)';
        g.fillRect(X(r.left), Y(r.bottom), r.width * k, Math.max(1, k));
      }
      drawLines(layer.querySelector('.chapter-title'));
      layer.querySelectorAll('.chapter-body p').forEach(drawLines);
      if (footer) {
        footer.querySelectorAll('span').forEach(drawSpan);
        const r = footer.getBoundingClientRect();
        g.fillStyle = 'rgba(107,94,79,0.16)';
        g.fillRect(X(r.left), Y(r.top), r.width * k, Math.max(1, k));
      }
      tex.rightText.image = c;
      tex.rightText.needsUpdate = true;
    }

    let bridgeTarget = null;  // 桥接飞行终点（宿主注入）
    /* ───────── 时间线：阶段1 阅读器拉远对齐书页 → 阶段2 交叉淡出并开始翻页合拢 → 阶段3 飞入书架 ───────── */
    const SHELF_POS = new THREE.Vector3(0, -0.35, -3.4);

    const TL = {
      pullB: 1.35,                                  // 阅读器从全屏缓慢拉远到与 3D 书页尺寸重合
      fadeA: 1.42, fadeB: 1.88,                     // 拉远完成、尺寸重合后，DOM 阅读器与 3D 书本交叉淡化
      camA: 1.20,                                   // 与淡出同步开始拉远，避免定格裁切
      pagesA: 1.92, pGap: 0.065, pDur: 0.68,        // 14 张薄页依次合回
      coverA: 2.98, coverB: 3.82,                   // 封面合上
      antA: 3.58,                                   // 起飞前蓄力
      flyA: 3.86, flyB: 5.55,                       // 起飞 → 弧线 → 滑入书架
      end: 5.80                                     // 镜头收住（桥接版提前交接）
    };

    const flightCurve = new THREE.CubicBezierCurve3(
      new THREE.Vector3(0, 0, paperZ),
      new THREE.Vector3(0.30, 0.62, -0.75),
      new THREE.Vector3(0.0, 0.10, -2.45),
      SHELF_POS.clone()
    );

    const lamp = new THREE.PointLight(0xffc48a, 0, 7, 2);
    lamp.position.set(0.55, 0.9, -1.9);
    scene.add(lamp);

    let camPath = null, lookPath = null;
    function buildCameraPath() {
      const mob = isMobile();
      const x0 = mob ? 0 : -W * 0.5;
      const zBook = paperZ + bookDist;
      const zEnd = SHELF_POS.z + endDist;
      const zMid = lerp(zBook, zEnd, 0.62);
      const zEarly = Math.max(startDist * 1.22, bookDist * 0.94);
      const camX1 = mob ? -0.08 : lerp(x0, 0.10, 0.7);
      const camX2 = mob ? 0.08 : 0.40;
      const lookX1 = mob ? -W * 0.12 : lerp(x0, 0.12, 0.7);
      const lookX2 = mob ? -W * 0.16 : 0;
      camPath = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x0, 0, startDist),
        new THREE.Vector3(camX1, 0.14, zEarly),
        new THREE.Vector3(camX2, 0.28, zBook),
        new THREE.Vector3(mob ? 0.12 : 0.28, 0.40, zMid),
        new THREE.Vector3(0.0, 0.26, zEnd)
      ], false, 'catmullrom', 0.5);
      lookPath = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x0, 0, 0),
        new THREE.Vector3(lookX1, 0, -0.05),
        new THREE.Vector3(lookX2, -0.02, paperZ),
        new THREE.Vector3(0.06, -0.14, -2.2),
        new THREE.Vector3(0, -0.20, SHELF_POS.z)
      ], false, 'catmullrom', 0.5);
    }
    rebuildCameraPath = buildCameraPath;
    updateCameraMetrics();

    const tmpP = new THREE.Vector3();
    const tmpL = new THREE.Vector3();

    /* 计算并应用 DOM 阅读器从「当前窗口/卡片」缓慢拉远至「3D 书页投影尺寸」的同步变换 */
    function applyReaderHandoff(t) {
      const p = smoother(seg(t, 0, TL.pullB));
      const fade = smooth(seg(t, TL.fadeA, TL.fadeB));

      const bgAlpha = smooth(seg(t, 0.10, TL.pullB));
      stageBg.style.opacity = bgAlpha;
      vignette.style.opacity = bgAlpha;
      stage.style.opacity = smooth(seg(t, TL.fadeA, TL.fadeB));

      if (fade >= 1) {
        readerLayer.style.opacity = '0';
        readerLayer.style.pointerEvents = 'none';
        return;
      }

      const vw = stage.clientWidth;
      const vh = stage.clientHeight;
      const w0 = readerLayer.offsetWidth;
      const h0 = readerLayer.offsetHeight;

      const visH = 2 * startDist * TAN;
      const visW = visH * (vw / vh);
      const pageW = isMobile() ? W : W * 2;
      const targetPxW = vw * (pageW / visW);
      const targetPxH = vh * (H / visH);

      const sTarget = Math.max(targetPxW / w0, targetPxH / h0);
      const s = lerp(1, sTarget, p);

      const excessW = Math.max(0, w0 * sTarget - targetPxW) / sTarget;
      const excessH = Math.max(0, h0 * sTarget - targetPxH) / sTarget;
      const trimX = (excessW * 0.5) * p;
      const trimY = (excessH * 0.5) * p;
      const radius0 = document.body.classList.contains('force-mobile') && vw >= 768 ? 10 : 0;
      const radius = lerp(radius0, 4, p);

      readerLayer.style.opacity = String(1 - fade);
      readerLayer.style.pointerEvents = p > 0.02 ? 'none' : 'auto';
      readerLayer.style.transform = `translate(-50%, -50%) scale(${s.toFixed(4)})`;
      readerLayer.style.clipPath = `inset(${trimY.toFixed(1)}px ${trimX.toFixed(1)}px round ${radius.toFixed(1)}px)`;
      readerLayer.style.filter = `drop-shadow(0 ${(18 * p).toFixed(1)}px ${(42 * p).toFixed(1)}px rgba(84,66,38,${(0.22 * p).toFixed(3)}))`;
      readerLayer.style.setProperty('--gutter', p.toFixed(3));
    }

    function applyCamera(t, now) {
      const tau = clamp((t - TL.camA) / (TL.end - TL.camA), 0, 1);
      const u = smoother(tau);
      camPath.getPoint(u, tmpP);
      lookPath.getPoint(u, tmpL);
      const k = smooth(seg(t, TL.end - 1.3, TL.end));
      const sx = Math.sin(now * 0.55) * 0.055 * k * (bridgeTarget ? 0 : 1);
      const sy = Math.sin(now * 0.43 + 1.0) * 0.03 * k * (bridgeTarget ? 0 : 1);
      camera.position.set(tmpP.x + sx, tmpP.y + sy, tmpP.z);
      camera.lookAt(tmpL.x + sx * 0.4, tmpL.y, tmpL.z);
    }

    function applyTimeline(t, now) {
      /* 0. 阅读器拉远对齐 + 交叉淡出 */
      applyReaderHandoff(t);

      /* 1. 封面 + 书脊（移动端初始即微收于左缘，避免左侧突然从屏外冒出） */
      const mob = isMobile();
      const baseCov = mob ? 0.46 : 0;
      const covRaw = smoother(seg(t, TL.coverA, TL.coverB));
      const covT = lerp(baseCov, 1, covRaw);
      leftCoverPivot.rotation.y = covT * Math.PI;
      leftCoverPivot.position.z = 0.012 * covT;

      spineGroup.visible = true;
      spineGroup.rotation.set(0, lerp(-Math.PI * 0.5, 0, covT), 0);
      spineGroup.position.set(lerp(0, -0.015, covT), 0, lerp(coverZ, 0.006, covT));

      /* 2. 14 层薄页 */
      const stackK = 1 - smooth(seg(covRaw, 0, 0.55));
      const sheetsVisible = covT < 0.99;
      const pageStartP = mob ? 0.50 : 1;
      sheets.forEach((s, i) => {
        s.frontMesh.visible = s.backMesh.visible = sheetsVisible;
        if (!sheetsVisible) return;
        const revIdx = SHEETS - 1 - i;
        const a = TL.pagesA + revIdx * TL.pGap;
        setPageProgress(s, pageStartP * (1 - seg(t, a, a + TL.pDur)), i, closeMix, stackK);
      });

      /* 3. 书体飞行 */
      const fRaw = seg(t, TL.flyA, TL.flyB);
      const f = easeInOutCubic(fRaw);
      flightCurve.getPoint(f, tmpP);
      const ant = Math.sin(Math.PI * seg(t, TL.antA, TL.flyA));
      const tA = t - (TL.flyA + (TL.flyB - TL.flyA) * 0.9);
      const sp = tA > 0 ? Math.exp(-6 * tA) * Math.sin(18 * tA) : 0;

      bookRig.position.set(tmpP.x, tmpP.y - 0.03 * ant, tmpP.z + 0.025 * sp);
      bookRig.rotation.order = 'ZYX';
      const spineOut = (Math.PI * 0.5) * smoother(seg(f, 0, 0.66));
      const endRy = bridgeTarget
        ? lerp(spineOut, bridgeTarget.ry, smoother(seg(f, 0.60, 1)))
        : spineOut;
      bookRig.rotation.set(
        0.13 * Math.sin(Math.PI * seg(f, 0, 0.85)) * (bridgeTarget ? 1 - seg(f, 0.7, 1) : 1),
        endRy + 0.035 * sp,
        bridgeTarget ? bridgeTarget.rz * smoother(seg(f, 0.35, 0.80)) : 0
      );
      const bs = lerp(1, bridgeTarget ? bridgeTarget.scale : 0.8, smooth(fRaw));
      bookRig.scale.set(bs, bs, bs * lerp(1, bridgeTarget ? bridgeTarget.zScale : 1, smooth(fRaw)));

      /* 4. 氛围 */
      lamp.intensity = 0;  // 桥接模式无 3D 书架，不打暖光
      const pulse = tA > 0 ? (tA / 0.15) * Math.exp(1 - tA / 0.15) : 0;
      halo.material.opacity = 0;
      motes.material.opacity = 0;

      /* 5. 镜头 */
      applyCamera(t, now);
    }

    /* ───────── 状态机 ───────── */
    let state = 'reading';
    let dir = 1;
    let closeMix = 1;
    let animTime = 0;
    let lastMs = 0;
    let hoverK = 0, hoverTarget = 0;
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const emit = name => window.dispatchEvent(new CustomEvent(name));

    function resetSceneToReading() {
      state = 'reading';
      dir = 1; closeMix = 1; animTime = 0;
      hoverK = hoverTarget = 0;
      shelfGroup.visible = false;
      stage.classList.remove('is-active');
      stageBg.classList.remove('is-visible');
      vignette.classList.remove('is-visible');
      shelfHint.classList.remove('is-visible');
      renderer.domElement.style.cursor = '';
      applyTimeline(0, 0);
      readerLayer.style.opacity = '1';
      readerLayer.style.pointerEvents = 'auto';
      readerLayer.style.transform = 'translate(-50%, -50%) scale(1)';
      readerLayer.style.clipPath = 'none';
      readerLayer.style.filter = '';
      readerLayer.style.setProperty('--gutter', '0');
      closeBtn.classList.remove('is-hidden');
    }

    function startCloseSequence() {
      if (state !== 'reading') return;
      updateCameraMetrics();
      buildRightTextureFromDOM();
      state = 'playing';
      dir = 1; closeMix = 1; animTime = 0;
      shelfGroup.visible = true;
      stage.classList.add('is-active');
      stageBg.classList.add('is-visible');
      vignette.classList.add('is-visible');
      closeBtn.classList.add('is-hidden');
      applyTimeline(0, 0);
      renderer.render(scene, camera);
      emit('book:closing');
    }

    function startReopenSequence() {
      if (state !== 'shelved') return;
      state = 'playing';
      dir = -1;
      hoverTarget = 0;
      shelfHint.classList.remove('is-visible');
      renderer.domElement.style.cursor = '';
      emit('book:reopening');
    }

    function togglePlayback() {
      if (state === 'reading') startCloseSequence();
      else if (state === 'shelved') startReopenSequence();
      else if (state === 'playing') dir = -dir;
    }

    closeBtn.addEventListener('click', startCloseSequence);
    replayBtn.addEventListener('click', togglePlayback);

    modePcBtn.addEventListener('click', () => {
      forceMode = 'pc';
      document.body.classList.remove('force-mobile');
      modePcBtn.classList.add('is-active');
      modeMobileBtn.classList.remove('is-active');
      resetSceneToReading();
      updateCameraMetrics();
      buildRightTextureFromDOM();
    });

    modeMobileBtn.addEventListener('click', () => {
      forceMode = 'mobile';
      document.body.classList.add('force-mobile');
      modeMobileBtn.classList.add('is-active');
      modePcBtn.classList.remove('is-active');
      resetSceneToReading();
      updateCameraMetrics();
      buildRightTextureFromDOM();
    });

    speedBtn.addEventListener('click', () => {
      speedFactor = speedFactor === 1 ? 0.45 : 1;
      speedBtn.textContent = speedFactor === 1 ? '标准速度 1x' : '慢放调试 0.45x';
      speedBtn.classList.toggle('is-active', speedFactor !== 1);
    });

    function pickBook(ev) {
      ndc.x = (ev.clientX / stage.clientWidth) * 2 - 1;
      ndc.y = -(ev.clientY / stage.clientHeight) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      return raycaster.intersectObject(bookRig, true).length > 0;
    }
    renderer.domElement.addEventListener('pointerdown', (ev) => {
      if (state === 'shelved' && pickBook(ev)) startReopenSequence();
    });
    renderer.domElement.addEventListener('pointermove', (ev) => {
      if (state !== 'shelved') return;
      const hit = pickBook(ev);
      hoverTarget = hit ? 1 : 0;
      renderer.domElement.style.cursor = hit ? 'pointer' : '';
    });

    window.addEventListener('keydown', (ev) => {
      if (root.classList.contains('gone')) return;
      if (ev.key === 'Escape' && state === 'reading') startCloseSequence();
      else if (ev.key === 'Enter' && state === 'shelved') startReopenSequence();
    });

    window.addEventListener('resize', () => {
      renderer.setSize(stage.clientWidth, stage.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      updateCameraMetrics();
      if (state === 'reading') buildRightTextureFromDOM();
    });

    function animate(ms) {
      requestAnimationFrame(animate);
      const now = ms / 1000;
      const dt = lastMs ? clamp(now - lastMs, 0, 0.05) : 0.016;
      lastMs = now;
      if (state === 'reading') return;

      if (state === 'playing') {
        animTime += dir * dt * speedFactor;
        if (dir > 0 && animTime >= TL.end) {
          animTime = TL.end;
          state = 'shelved';
          shelfHint.classList.add('is-visible');
          emit('book:shelved');
        } else if (dir < 0 && animTime <= 0) {
          resetSceneToReading();
          emit('book:reopened');
          return;
        }
      }

      closeMix += ((dir > 0 ? 1 : 0) - closeMix) * Math.min(1, dt * 9);
      hoverK += (hoverTarget - hoverK) * Math.min(1, dt * 8);

      applyTimeline(animTime, now);
      if (state === 'shelved') {
        bookRig.position.z += hoverK * 0.08;
        bookRig.position.y += hoverK * 0.015;
      }

      const rp = ribbonGeo.attributes.position.array;
      for (let i = 0; i < rp.length; i += 3) {
        const t = (0.24 - ribbonBase[i + 1]) / 0.48;
        rp[i] = ribbonBase[i] + Math.sin(now * 1.4 - t * 2.4) * 0.025 * t;
        rp[i + 2] = ribbonBase[i + 2] + Math.cos(now * 1.1 - t * 2.0) * 0.018 * t;
      }
      ribbonGeo.attributes.position.needsUpdate = true;
      ribbonGeo.computeVertexNormals();

      const arr = moteGeo.attributes.position.array;
      for (let i = 0; i < MOTES; i++) {
        arr[i * 3 + 1] += moteSpd[i] * dt;
        arr[i * 3] += Math.sin(now * 0.3 + i) * 0.04 * dt;
        if (arr[i * 3 + 1] > 3.5) arr[i * 3 + 1] = -3.5;
      }
      moteGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    }

    /* 桥接接口：宿主把 CSS 书抽出姿态的矩形喂进来，飞行终点与之重合 */
    window.closingBridge = {
      setTarget(rect) {
      renderer.setSize(stage.clientWidth, stage.clientHeight);
        updateCameraMetrics();
        const camEnd = camPath.getPoint(1, new THREE.Vector3());
        const lookEnd = lookPath.getPoint(1, new THREE.Vector3());
        camera.position.copy(camEnd);
        camera.lookAt(lookEnd);
        camera.updateMatrixWorld();
        const ndc = new THREE.Vector3(
          ((rect.left + rect.width / 2) / stage.clientWidth) * 2 - 1,
          -(((rect.top + rect.height / 2) / stage.clientHeight) * 2 - 1),
          0.5
        ).unproject(camera);
        const dirV = ndc.sub(camera.position).normalize();
        const tHit = (SHELF_POS.z - camera.position.z) / dirV.z;
        const pos = camera.position.clone().add(dirV.multiplyScalar(tHit));
        const fwd = lookEnd.clone().sub(camEnd).normalize();
        const depth = pos.clone().sub(camera.position).dot(fwd);
        const scale = rect.height * 2 * depth * TAN / (stage.clientHeight * H);
        const toCam = camera.position.clone().sub(pos);
        const ry = Math.atan2(toCam.z, -toCam.x);
        const rz = THREE.MathUtils.degToRad(rect.rzDeg ?? 9);
        const spineOff = new THREE.Vector3(-W / 2 * scale, 0, 0)
          .applyEuler(new THREE.Euler(0, ry, rz, 'ZYX'));
        pos.sub(spineOff);
        bridgeTarget = { pos, scale, ry, rz,
          zScale: (rect.width / rect.height) / (CLOSED_T / H) };  // 厚度对齐 CSS 书脊面宽高比
        flightCurve.v3.copy(pos);
        flightCurve.v2.set(pos.x * 0.4, pos.y + 0.45, -2.45);
      },
      freezeEnd() {
        state = 'shelved'; animTime = TL.end;
        stage.classList.add('is-active');
        applyTimeline(TL.end, 0);
      },
      debugSpine() {
        bookRig.updateMatrixWorld();
        const pts = [[-W/2, H/2, -CLOSED_T/2], [-W/2, H/2, CLOSED_T/2],
                     [-W/2, -H/2, CLOSED_T/2], [-W/2, -H/2, -CLOSED_T/2]]
          .map(([x, y, z]) => {
            const v = new THREE.Vector3(x, y, z).applyMatrix4(bookRig.matrixWorld).project(camera);
            return [(v.x + 1) / 2 * stage.clientWidth, (1 - v.y) / 2 * stage.clientHeight];
          });
        return pts;
      },
      reset() {
        resetSceneToReading();
        buildRightTextureFromDOM();
      },
      setSpineImage(uri) {
        const img = new Image();
        img.onload = () => {
          const t = new THREE.Texture(img);
          t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = maxAniso;
          t.needsUpdate = true;
          tex.spineFace = t;
          spineMat.map = t;
          spineMat.needsUpdate = true;
        };
        img.src = uri;
      },
    };

    resetSceneToReading();
    buildRightTextureFromDOM();
    requestAnimationFrame(animate);
  