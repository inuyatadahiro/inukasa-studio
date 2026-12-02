import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const errs = [];
p.on('pageerror', (e) => errs.push('PAGEERROR: ' + e.message));
p.on('console', (m) => m.type() === 'error' && errs.push('CONSOLE: ' + m.text().slice(0, 140)));
await p.goto('http://localhost:4321/', { waitUntil: 'networkidle' });
await p.waitForTimeout(2600);
await p.screenshot({ path: 'shots/home-1.png' });
for (const [i, y] of [[2, 950], [3, 1900], [4, 2800]]) {
  await p.evaluate((v) => window.scrollTo(0, v), y);
  await p.waitForTimeout(1400);
  await p.screenshot({ path: `shots/home-${i}.png` });
}
console.log(errs.length ? errs.join('\n') : 'no errors');
await b.close();
