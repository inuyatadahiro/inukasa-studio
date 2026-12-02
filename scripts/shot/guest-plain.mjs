import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 500, height: 500 } });
await p.goto('http://localhost:4321/', { waitUntil: 'networkidle' });
await p.waitForTimeout(1200);
// 直接在浅色背景上单独渲染头像
const ok = await p.evaluate(() => {
  return new Promise((res) => {
    const img = new Image();
    img.src = '/img/guest-avatar.png';
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = 400; c.height = 400;
      const x = c.getContext('2d');
      x.fillStyle = '#e9e4d8';
      x.fillRect(0, 0, 400, 400);
      x.drawImage(img, 40, 40, 320, 320);
      document.body.appendChild(c);
      res(true);
    };
    img.onerror = () => res(false);
  });
});
await p.waitForTimeout(400);
await p.screenshot({ path: 'shots/guest-plain.png' });
await b.close();
console.log('loaded:', ok);
