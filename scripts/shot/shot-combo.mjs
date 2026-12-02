import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1180, height: 720 }, deviceScaleFactor: 2 });
await p.goto('http://localhost:4321/combo.html', { waitUntil: 'networkidle' });
await p.waitForTimeout(1500);
await p.screenshot({ path: 'shots/combo.png' });
await b.close(); console.log('ok');
