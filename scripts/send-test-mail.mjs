/**
 * 发一封真实的验证码邮件到指定邮箱，用来测渲染。
 *
 * 用法：
 *   1. 复制 .env.example 为 .env，填 QQ 邮箱授权码（不是登录密码）
 *   2. node scripts/send-test-mail.mjs 你的邮箱@qq.com
 *
 * QQ 邮箱授权码在：设置 → 账户 → POP3/IMAP/SMTP 服务 → 开启后获取
 */
import { readFileSync, existsSync } from 'node:fs';
import nodemailer from 'nodemailer';

const to = process.argv[2];
if (!to) {
  console.error('用法: node scripts/send-test-mail.mjs 收件邮箱');
  process.exit(1);
}

if (!existsSync('.env')) {
  console.error('缺少 .env，请先从 .env.example 复制并填写 SMTP 信息');
  process.exit(1);
}

// 极简 .env 解析
const env = Object.fromEntries(
  readFileSync('.env', 'utf8')
    .split('\n')
    .filter((l) => l.trim() && !l.startsWith('#'))
    .map((l) => {
      const i = l.indexOf('=');
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    })
);

const code = String(Math.floor(100000 + Math.random() * 900000));

let html = readFileSync('public/mail.html', 'utf8');

// 1) 换验证码（邮件里出现的两处：预览摘要 + 正文大字）
html = html.replace(/482913/g, code);

// 2) 玻璃板图内联成 base64，避免外链发不出去
const platePath = 'public/img/mail-glass-plate.png';
if (existsSync(platePath)) {
  const b64 = readFileSync(platePath).toString('base64');
  const dataUri = `data:image/png;base64,${b64}`;
  html = html.replace(/url\('https:\/\/[^']*mail-glass-plate\.png'\)/g, `url('${dataUri}')`);
  html = html.replace(/url\(https:\/\/[^)]*mail-glass-plate\.png\)/g, `url(${dataUri})`);
}

const transport = nodemailer.createTransport({
  host: env.SMTP_HOST || 'smtp.163.com',
  port: Number(env.SMTP_PORT || 465),
  secure: true,
  auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
});

const info = await transport.sendMail({
  from: `"犬笠工作室" <${env.SMTP_USER}>`,
  to,
  subject: `【犬笠工作室】邮箱验证码 ${code}`,
  text: `您的验证码是 ${code}，10 分钟内有效。`,
  html,
  // 提高送达率的几个头
  headers: {
    'X-Entity-Ref-ID': `inukasa-${Date.now()}`,
    'List-Unsubscribe': `<mailto:${env.SMTP_USER}?subject=unsubscribe>`,
  },
});

console.log('已发送 →', to);
console.log('验证码:', code);
console.log('messageId:', info.messageId);
