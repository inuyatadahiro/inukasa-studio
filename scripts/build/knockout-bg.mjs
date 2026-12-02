/**
 * 按四角采样去背景。适用米白/浅色纸底的水墨素材。
 * 用法：node scripts/knockout-bg.mjs 输入 输出 [容差]
 */
import { chromium } from 'playwright';
import { writeFileSync, readFileSync } from 'node:fs';

const inPath = process.argv[2];
const outPath = process.argv[3];
const tol = Number(process.argv[4] || 26);

const b = await chromium.launch();
const p = await b.newPage();
const b64 = readFileSync(inPath).toString('base64');
const ext = inPath.toLowerCase().endsWith('.png') ? 'png' : 'jpeg';

const out = await p.evaluate(
  async ({ b64, ext, tol }) => {
    const img = new Image();
    img.src = `data:image/${ext};base64,${b64}`;
    await img.decode();
    const W = img.naturalWidth, H = img.naturalHeight;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, W, H);
    const px = d.data;

    // 四角 12x12 采样求背景色
    const sample = (sx, sy) => {
      let r = 0, g = 0, bl = 0, n = 0;
      for (let yy = 0; yy < 12; yy++)
        for (let xx = 0; xx < 12; xx++) {
          const i = ((sy + yy) * W + (sx + xx)) * 4;
          r += px[i]; g += px[i + 1]; bl += px[i + 2]; n++;
        }
      return [r / n, g / n, bl / n];
    };
    const corners = [sample(0, 0), sample(W - 12, 0), sample(0, H - 12), sample(W - 12, H - 12)];
    const bg = [0, 1, 2].map((k) => corners.reduce((s, c) => s + c[k], 0) / 4);

    for (let i = 0; i < px.length; i += 4) {
      const dr = px[i] - bg[0], dg = px[i + 1] - bg[1], db = px[i + 2] - bg[2];
      const dist = Math.sqrt((dr * dr + dg * dg + db * db) / 3);
      if (dist < tol) {
        px[i + 3] = 0;
      } else if (dist < tol * 1.9) {
        // 柔和过渡，保住笔锋边缘
        const t = (dist - tol) / (tol * 0.9);
        px[i + 3] = Math.round(255 * Math.min(1, t));
      }
    }
    x.putImageData(d, 0, 0);
    return { png: c.toDataURL('image/png').split(',')[1], bg: bg.map((v) => Math.round(v)) };
  },
  { b64, ext, tol }
);

writeFileSync(outPath, Buffer.from(out.png, 'base64'));
console.log('背景色采样:', out.bg, '→', outPath);
await b.close();
