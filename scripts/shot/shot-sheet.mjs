import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1000, height: 820 }, deviceScaleFactor: 2 });
await p.goto('http://localhost:4321/sheet.html', { waitUntil: 'networkidle' });
await p.waitForTimeout(800);
await p.screenshot({ path: 'shots/sheet-zhi.png', fullPage: true });
await b.close(); console.log('ok');
