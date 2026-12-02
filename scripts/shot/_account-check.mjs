import { chromium } from 'playwright';

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const errs = [];
p.on('console', (m) => {
  if (m.type() === 'error') errs.push(m.text());
});
p.on('pageerror', (e) => errs.push('PAGEERROR: ' + e.message));

await p.goto('http://localhost:4321/account', { waitUntil: 'networkidle' });
await p.waitForTimeout(1400);
await p.screenshot({ path: 'shots/_acc-1-profile.png' });

// 滚动 → topbar 收起
await p.evaluate(() => window.scrollTo(0, 400));
await p.waitForTimeout(900);
await p.screenshot({ path: 'shots/_acc-2-compact.png' });

// 各分栏
await p.evaluate(() => window.scrollTo(0, 0));
await p.waitForTimeout(400);
for (const key of ['prefs', 'security', 'shelf']) {
  await p.click(`[data-tab="${key}"]`);
  await p.waitForTimeout(700);
  await p.screenshot({ path: `shots/_acc-3-${key}.png` });
}

// 移动端
const m = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await m.goto('http://localhost:4321/account', { waitUntil: 'networkidle' });
await m.waitForTimeout(1200);
await m.screenshot({ path: 'shots/_acc-4-mobile.png', fullPage: false });
await m.evaluate(() => window.scrollTo(0, 300));
await m.waitForTimeout(800);
await m.screenshot({ path: 'shots/_acc-5-mobile-compact.png' });

console.log('errors:', errs.length ? errs.join('\n') : 'none');
await b.close();
