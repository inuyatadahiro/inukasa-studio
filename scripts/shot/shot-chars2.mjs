import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 1000 }, deviceScaleFactor: 2 });
await p.goto('http://localhost:4321/char-test.html', { waitUntil: 'networkidle', timeout: 90000 });
await p.waitForTimeout(2500);
const el = await p.$('h2:has-text("小尺寸")');
await el.scrollIntoViewIfNeeded();
await p.waitForTimeout(400);
const box = await p.evaluate(() => {
  const h = [...document.querySelectorAll('h2')].find(x => x.textContent.includes('小尺寸'));
  const top = h.getBoundingClientRect().top + window.scrollY - 20;
  window.scrollTo(0, top);
  return top;
});
await p.waitForTimeout(500);
await p.screenshot({ path: 'shots/chars-small.png' });
const h2 = await p.evaluate(() => {
  const h = [...document.querySelectorAll('h2')].find(x => x.textContent.includes('竖排'));
  window.scrollTo(0, h.getBoundingClientRect().top + window.scrollY - 20);
});
await p.waitForTimeout(500);
await p.screenshot({ path: 'shots/chars-vert.png' });
await b.close();
console.log('done');
