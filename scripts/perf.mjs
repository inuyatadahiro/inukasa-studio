import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 860 } });

const t0 = Date.now();
await p.goto('http://localhost:4321/notice', { waitUntil: 'networkidle' });
const loadTime = Date.now() - t0;
await p.waitForTimeout(600);

const data = await p.evaluate(() => {
  const nav = performance.getEntriesByType('navigation')[0];
  const res = performance.getEntriesByType('resource').map((r) => ({
    name: r.name.replace(location.origin, ''),
    type: r.initiatorType,
    dur: Math.round(r.duration),
    size: r.transferSize || 0,
  }));
  return {
    ttfb: nav ? Math.round(nav.responseStart) : -1,
    domReady: nav ? Math.round(nav.domContentLoadedEventEnd) : -1,
    load: nav ? Math.round(nav.loadEventEnd) : -1,
    resources: res.sort((a, b) => b.dur - a.dur).slice(0, 12),
    count: res.length,
  };
});

console.log('goto→networkidle:', loadTime + 'ms');
console.log(`TTFB ${data.ttfb}ms | DOMReady ${data.domReady}ms | Load ${data.load}ms | 请求数 ${data.count}`);
console.log('--- 最慢资源 ---');
for (const r of data.resources) {
  console.log(`${String(r.dur).padStart(5)}ms ${String(r.size).padStart(8)}b ${r.type.padEnd(9)} ${r.name.slice(0, 64)}`);
}
await b.close();
