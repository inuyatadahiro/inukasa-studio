/**
 * 把白底水彩素材转成透明 PNG。
 * 换新公告图时重跑：node scripts/knockout.mjs 输入.jpg 输出.png
 */
import { chromium } from 'playwright';
import { writeFileSync, readFileSync } from 'node:fs';

const inPath = process.argv[2] || 'public/img/notice-board.jpg';
const outPath = process.argv[3] || 'public/img/notice-board.png';

const b = await chromium.launch();
const p = await b.newPage();
const b64 = readFileSync(inPath).toString('base64');
const ext = inPath.endsWith('.png') ? 'png' : 'jpeg';

const result = await p.evaluate(
  async ({ b64, ext }) => {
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
    for (let i = 0; i < px.length; i += 4) {
      const r = px[i], g = px[i + 1], bl = px[i + 2];
      const mx = Math.max(r, g, bl), mn = Math.min(r, g, bl);
      // 接近白且低饱和 → 透明；边缘给软过渡
      const nearWhite = mn > 238 && mx - mn < 12;
      if (nearWhite) {
        px[i + 3] = 0;
      } else if (mn > 214 && mx - mn < 22) {
        const t = (mn - 214) / (238 - 214);
        px[i + 3] = Math.round(255 * (1 - t) * 0.96);
      }
    }
    x.putImageData(d, 0, 0);
    return c.toDataURL('image/png').split(',')[1];
  },
  { b64, ext }
);

writeFileSync(outPath, Buffer.from(result, 'base64'));
console.log('→', outPath);
await b.close();
