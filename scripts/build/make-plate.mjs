import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 400 }, deviceScaleFactor: 1 });
await p.goto('http://localhost:4321/_glass-plate.html', { waitUntil: 'networkidle' });
await p.waitForTimeout(500);
await p.screenshot({ path: 'public/img/mail-glass-plate.png', clip: { x: 0, y: 0, width: 1200, height: 400 } });
await b.close(); console.log('ok');
