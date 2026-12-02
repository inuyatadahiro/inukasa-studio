import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 860 }, deviceScaleFactor: 1 });
const errs = [];
p.on('pageerror', (e) => errs.push('PAGEERROR: ' + e.message));
await p.goto('http://localhost:4321/', { waitUntil: 'networkidle' });
await p.waitForTimeout(1800);

// 打开登录
await p.click('.top__auth[data-auth="login"]');
await p.waitForTimeout(700);

// 先试错密码
await p.fill('input[name="email"]', 'inuyatadahiro');
await p.fill('input[name="password"]', 'wrong');
await p.click('#authSubmit');
await p.waitForTimeout(500);
await p.screenshot({ path: 'shots/login-fail.png' });

// 正确密码
await p.fill('input[name="password"]', '123');
await p.click('#authSubmit');
await p.waitForTimeout(1200);
await p.screenshot({ path: 'shots/login-success.png' });

// 打开用户菜单
await p.click('#userBtn');
await p.waitForTimeout(500);
await p.screenshot({ path: 'shots/login-menu.png', clip: { x: 900, y: 0, width: 540, height: 340 } });

// 刷新验证持久化
await p.reload({ waitUntil: 'networkidle' });
await p.waitForTimeout(1500);
await p.screenshot({ path: 'shots/login-persist.png', clip: { x: 900, y: 0, width: 540, height: 200 } });

console.log(errs.length ? errs.join('\n') : 'no errors');
await b.close();
