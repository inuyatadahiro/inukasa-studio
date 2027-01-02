// After npm run build. Exercise the real CSS and psychic renderer with a deterministic clock.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const root = 'dist/codex/entry';
const read = id => readFileSync(root + '/' + id + '/index.html', 'utf8');
const profiles = readdirSync(root).filter(id => read(id).includes('id="portraitWrap"'));
assert(profiles.includes('s1-haida') && profiles.includes('s1-runa'));
for (const id of profiles) {
  const html = read(id);
  assert.match(html, /<title>[^<]+｜设定集 — 犬笠工作室<\/title>/);
  assert.match(html, /#portraitWrap > \.portrait[^{}]*\{[^}]*mask-image: var\(--portrait-mask\)/);
}

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--disable-accelerated-2d-canvas']
});
try {
  const page = await browser.newPage({
    viewport: {width: 411, height: 850}, deviceScaleFactor: 2.375, isMobile: true, hasTouch: true
  });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.hostname !== 'localhost') return route.abort();
    if (url.pathname === '/') return route.fulfill({contentType: 'text/html', body: read('s1-runa')});
    if (url.pathname.endsWith('.css')) return route.fulfill({path: 'dist' + url.pathname});
    return route.abort();
  });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(kind, ...args) {
      return kind === 'webgl2' ? null : original.call(this, kind, ...args);
    };
    let time = 0, seq = 0;
    const frames = new Map();
    performance.now = () => time;
    window.requestAnimationFrame = fn => { frames.set(++seq, fn); return seq; };
    window.cancelAnimationFrame = id => frames.delete(id);
    window.step = ms => {
      time += ms;
      const queue = [...frames.values()];
      frames.clear();
      queue.forEach(fn => fn(time));
    };
    const ctx = CanvasRenderingContext2D.prototype;
    const make = ctx.createImageData;
    window.allocations = 0;
    ctx.createImageData = function(...args) {
      window.allocations++;
      return make.apply(this, args);
    };
  });
  await page.goto('http://localhost/');
  await page.waitForFunction(() => document.querySelector('.codex-reveal-layer').dataset.revealStatus === 'playing', null, {polling: 50});
  // Simulate a missing clip on the base only. The contrasting layer must be visible
  // right up to the diagonal, including after the foreground has disappeared.
  await page.addStyleTag({content: `
    #portrait { clip-path:none!important }
    #portraitWrap > .codex-element-fx { background:#00ff66 }
    #portraitWrap > .codex-element-fx > * { visibility:hidden }
  `});
  async function checkCorners() {
    const rect = await page.locator('#portraitWrap').boundingBox();
    const {data,info:{width:w,height:h,channels}} = await sharp(await page.screenshot({
      clip:rect, scale:'css'
    })).raw().toBuffer({resolveWithObject:true});
    const isBacking = (x,y) => {
      const i = (y*w+x)*channels;
      return data[i]<8 && data[i+1]>247 && Math.abs(data[i+2]-102)<8;
    };
    for (const [dx,dy] of [[5,5],[5,34],[34,5],[5,44],[44,5],[27,27]]) {
      assert.equal(isBacking(w-1-dx,dy), dx+dy<44, 'top right '+[dx,dy]);
      assert.equal(isBacking(dx,h-1-dy), dx+dy<44, 'bottom left '+[dx,dy]);
    }
    assert(!isBacking(6,6) && !isBacking(w-7,h-7));
  }
  await checkCorners();
  const first = await page.evaluate(() => window.allocations);
  await page.evaluate(() => [120,300,540,490,530].forEach(window.step));
  assert.equal(await page.evaluate(() => window.allocations), first, 'reuse fog, mask and irises');
  assert.equal(await page.locator('.codex-reveal-psychic').isVisible(), false);
  assert.equal(await page.locator('.codex-reveal-particles').isVisible(), true);
  await page.evaluate(() => window.step(720));
  assert.equal(await page.locator('.codex-reveal-layer').getAttribute('data-reveal-status'), 'complete');
  await page.emulateMedia({colorScheme:'dark'});
  await checkCorners();
  assert.deepEqual(errors, []);
  console.log('PASS:', profiles.length, 'profiles, mobile cut corners, psychic texture reuse, 2.7s exit');
} finally {
  await browser.close();
}
