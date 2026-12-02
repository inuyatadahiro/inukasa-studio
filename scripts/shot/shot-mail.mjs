import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 820, height: 1100 }, deviceScaleFactor: 2 });
await p.goto('http://localhost:4321/mail', { waitUntil: 'networkidle' });
await p.waitForTimeout(900);
await p.screenshot({ path: 'shots/mail-1.png', fullPage: true });
await b.close(); console.log('ok');
