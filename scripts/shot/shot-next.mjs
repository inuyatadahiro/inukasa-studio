import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 820 } });
await p.goto('http://localhost:4321/', { waitUntil: 'networkidle' });
await p.waitForTimeout(1600);
await p.click('.deck__nav--next');
await p.waitForTimeout(1200);
await p.screenshot({ path: 'shots/show-next.png' });
await b.close(); console.log('ok');
