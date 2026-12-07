// POST /api/send-code  { email }
// 生成 6 位验证码 → 存 10 分钟 → 发信
import nodemailer from 'nodemailer';
import { randomInt } from 'node:crypto';
import { codeMailHtml } from '../../mail-template';

export const config = { path: '/api/send-code' };

// 前端在 GitHub Pages（自定义域名），接口在 Vercel，跨域必须放行来源
const ORIGINS = new Set([
  'https://inukasastudio.com',
  'https://www.inukasastudio.com',
  'https://inuyatadahiro.github.io',
]);

function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get('origin') ?? '';
  return {
    'access-control-allow-origin': ORIGINS.has(origin) ? origin : 'https://inukasastudio.com',
    'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': 'content-type',
    vary: 'origin',
  };
}

// Upstash REST：命令以 JSON 数组 POST 到根地址，如 ["SET", key, val, "EX", "600"]
async function kv(...cmd: string[]): Promise<string | number | null> {
  const r = await fetch(process.env.KV_REST_API_URL ?? '', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.KV_REST_API_TOKEN ?? ''}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify(cmd),
  });
  const d = (await r.json()) as { result?: string | number | null; error?: string };
  if (d.error) throw new Error('KV error: ' + d.error);
  return d.result ?? null;
}

const mailer = () =>
  nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? 'smtp.exmail.qq.com',
    port: Number(process.env.SMTP_PORT ?? 465),
    secure: true,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

export default async function handler(req: Request): Promise<Response> {
  const cors = corsHeaders(req);
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { 'content-type': 'application/json', ...cors },
    });
  const bad = (msg: string, code = 400) => json({ ok: false, error: msg }, code);

  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'POST') return bad('method', 405);

  const { email } = (await req.json().catch(() => ({}))) as { email?: string };
  const to = String(email ?? '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return bad('邮箱格式不对');

  try {
    // 已注册的邮箱不再发码，免得用户绕一圈才发现
    if (await kv('GET', `user:${to}`)) return bad('这个邮箱已经注册过了，去登录吧');

    // 同一邮箱 60 秒内只发一次
    if (await kv('GET', `lock:${to}`)) return bad('刚刚发过了，稍等一分钟', 429);

    const code = String(randomInt(100000, 1000000));
    await kv('SET', `code:${to}`, code, 'EX', '600');
    await kv('SET', `lock:${to}`, '1', 'EX', '60');
    await kv('DEL', `tries:${to}`);

    await mailer().sendMail({
      from: `"犬笠工作室" <${process.env.SMTP_USER}>`,
      to,
      subject: '注册验证码 · 犬笠工作室',
      text: `你的验证码是 ${code}，10 分钟内有效。\n\n如果不是你本人操作，忽略这封邮件即可。`,
      html: codeMailHtml(code),
    });
  } catch (e) {
    return bad('发信失败：' + String(e).slice(0, 120), 500);
  }

  return json({ ok: true, retryAfter: 60 });
}
