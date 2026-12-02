import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 400, height: 400 } });
await p.setContent(`
  <body style="margin:0;background:#e9e4d8">
    <img src="http://localhost:4321/img/guest-avatar.png" style="width:320px;height:320px;margin:40px">
  </body>`);
await p.waitForTimeout(800);
await p.screenshot({ path: 'shots/guest-solo.png' });
await b.close();
console.log('ok');
