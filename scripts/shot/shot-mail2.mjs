import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 820, height: 1200 }, deviceScaleFactor: 2 });
await p.goto('http://localhost:4321/mail.html', { waitUntil: 'networkidle' });
await p.waitForTimeout(1000);
await p.screenshot({ path: 'shots/mail-glass.png', clip: { x: 100, y: 200, width: 620, height: 480 } });
await b.close(); console.log('ok');
