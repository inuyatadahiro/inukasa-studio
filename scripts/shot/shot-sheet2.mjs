import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1120, height: 1000 }, deviceScaleFactor: 2 });
await p.goto('http://localhost:4321/sheet2.html', { waitUntil: 'networkidle' });
await p.waitForTimeout(900);
await p.screenshot({ path: 'shots/sheet2.png', fullPage: true });
await b.close(); console.log('ok');
