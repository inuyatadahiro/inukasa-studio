/** 裁掉水墨素材的空白边，减少叠底时露出的纸底面积 */
import { chromium } from 'playwright';
import { writeFileSync, readFileSync } from 'node:fs';

const [inPath, outPath, padArg] = [process.argv[2], process.argv[3], Number(process.argv[4] || 8)];
const b = await chromium.launch();
const p = await b.newPage();
const b64 = readFileSync(inPath).toString('base64');
const ext = inPath.toLowerCase().endsWith('.png') ? 'png' : 'jpeg';

const res = await p.evaluate(async ({ b64, ext, pad }) => {
  const img = new Image();
  img.src = `data:image/${ext};base64,${b64}`;
  await img.decode();
  const W = img.naturalWidth, H = img.naturalHeight;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, W, H).data;

  // 以四角求纸底基准
  const s = (sx, sy) => ((sy * W + sx) * 4);
  const base = [0, 1, 2].map((k) => (d[s(2, 2) + k] + d[s(W - 3, 2) + k] + d[s(2, H - 3) + k]) / 3);

  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let yy = 0; yy < H; yy++) {
    for (let xx = 0; xx < W; xx++) {
      const i = (yy * W + xx) * 4;
      const dist = Math.max(
        Math.abs(d[i] - base[0]),
        Math.abs(d[i + 1] - base[1]),
        Math.abs(d[i + 2] - base[2])
      );
      if (dist > 34) {
        if (xx < x0) x0 = xx;
        if (xx > x1) x1 = xx;
        if (yy < y0) y0 = yy;
        if (yy > y1) y1 = yy;
      }
    }
  }
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad);
  x1 = Math.min(W - 1, x1 + pad); y1 = Math.min(H - 1, y1 + pad);
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1;

  const c2 = document.createElement('canvas');
  c2.width = bw; c2.height = bh;
  c2.getContext('2d').drawImage(c, x0, y0, bw, bh, 0, 0, bw, bh);
  return { png: c2.toDataURL('image/png').split(',')[1], w: bw, h: bh };
}, { b64, ext, pad: padArg });

writeFileSync(outPath, Buffer.from(res.png, 'base64'));
console.log('trim →', res.w + 'x' + res.h);
await b.close();
