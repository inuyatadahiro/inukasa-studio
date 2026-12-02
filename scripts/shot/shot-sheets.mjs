import { chromium } from 'playwright';
const b = await chromium.launch();
for (const k of ['da','xia','yuan']) {
  const p = await b.newPage({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 2 });
  await p.goto(`http://localhost:4321/s-${k}.html`, { waitUntil: 'networkidle' });
  await p.waitForTimeout(700);
  await p.screenshot({ path: `shots/s-${k}.png`, fullPage: true });
  await p.close();
}
await b.close(); console.log('ok');
