import { chromium } from 'playwright';

const base = 'http://localhost:4321/';
const browser = await chromium.launch();

const shot = async (name, { width = 1440, height = 900, scroll = 0, action } = {}) => {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  if (scroll) {
    await page.evaluate((y) => window.scrollTo(0, y), scroll);
    await page.waitForTimeout(700);
  }
  if (action) await action(page);
  await page.screenshot({ path: `shots/${name}.png` });
  await page.close();
  console.log('shot:', name);
};

await shot('01-hero');
await shot('02-works', { scroll: 900 });
await shot('03-works-mid', { scroll: 2100 });
await shot('04-drawer', {
  action: async (p) => {
    await p.click('[data-open="novels"]');
    await p.waitForTimeout(1100);
  },
});
await shot('05-about', { scroll: 3900 });
await shot('05b-contact', { scroll: 5200 });
await shot('06-mobile', { width: 390, height: 844 });

await browser.close();
