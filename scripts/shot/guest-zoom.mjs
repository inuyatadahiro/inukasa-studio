import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 860 }, deviceScaleFactor: 4 });
await p.goto('http://localhost:4321/', { waitUntil: 'networkidle' });
await p.waitForTimeout(1600);
await p.screenshot({ path: 'shots/guest-zoom.png', clip: { x: 1000, y: 8, width: 440, height: 54 } });
await b.close(); console.log('ok');
