import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1000, height: 900 }, deviceScaleFactor: 2 });
await p.goto('http://localhost:4321/compare-da.html', { waitUntil: 'networkidle' });
await p.waitForTimeout(900);
await p.screenshot({ path: 'shots/cmp-da.png', fullPage: true });
await b.close(); console.log('ok');
