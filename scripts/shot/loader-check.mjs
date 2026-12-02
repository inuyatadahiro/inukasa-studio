import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 860 }, deviceScaleFactor: 2 });
const errs = [];
p.on('pageerror', (e) => errs.push(e.message));

await p.goto('http://localhost:4321/', { waitUntil: 'networkidle' });
await p.waitForTimeout(1600);

// 游客头像
await p.screenshot({ path: 'shots/guest-avatar.png', clip: { x: 980, y: 8, width: 450, height: 54 } });

// 点击公告链接，截加载层
await p.evaluate(() => {
  const l = document.getElementById('pageLoader');
  l.classList.add('is-on');
});
await p.waitForTimeout(320);
await p.screenshot({ path: 'shots/loader-on.png' });

console.log(errs.length ? errs.join('\n') : 'no errors');
await b.close();
