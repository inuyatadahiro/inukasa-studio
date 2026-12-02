import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1160, height: 600 }, deviceScaleFactor: 2 });
await p.goto('http://localhost:4321/scene.html', { waitUntil: 'networkidle' });
await p.waitForTimeout(1000);
await p.screenshot({ path: 'shots/scene.png', fullPage: true });
await b.close(); console.log('ok');
