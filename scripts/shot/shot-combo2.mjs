import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1160, height: 760 }, deviceScaleFactor: 2 });
await p.goto('http://localhost:4321/combo2.html', { waitUntil: 'networkidle' });
await p.waitForTimeout(1200);
await p.screenshot({ path: 'shots/combo2.png' });
await b.close(); console.log('ok');
