import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 900, height: 620 }, deviceScaleFactor: 2 });
await p.goto('http://localhost:4321/logo-view.html', { waitUntil: 'networkidle' });
await p.waitForTimeout(700);
await p.screenshot({ path: 'shots/logo-h.png', fullPage: true });
await b.close(); console.log('ok');
