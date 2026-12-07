// POST /api/send-code  { email }
// 生成 6 位验证码 → 存 10 分钟 → 发信
import nodemailer from 'nodemailer';

export const config = { runtime: 'nodejs' };

const KV = (key: string, init?: RequestInit) =>
  fetch(`${process.env.KV_REST_API_URL}/${key}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.KV_REST_API_TOKEN}`,
      ...(init?.headers ?? {}),
    },
  });

const mailer = () =>
  nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? 'smtp.exmail.qq.com',
    port: Number(process.env.SMTP_PORT ?? 465),
    secure: true,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

const bad = (msg: string, code = 400) =>
  new Response(JSON.stringify({ ok: false, error: msg }), {
    status: code,
    headers: { 'content-type': 'application/json' },
  });

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') return bad('method', 405);
  const { email } = (await req.json().catch(() => ({}))) as { email?: string };
  const to = String(email ?? '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) return bad('邮箱格式不对');

  // 同一邮箱 60 秒内只发一次
  const lock = await KV(`lock:${to}`);
  if (lock.status === 200) {
    const { result } = (await lock.json()) as { result: string | null };
    if (result) return bad('刚刚发过了，稍等一分钟', 429);
  }

  const code = String(Math.floor(100000 + Math.random() * 900000));
  await KV(`code:${to}`, {
    method: 'POST',
    body: `EX 600 ${code}`,
  });
  await KV(`lock:${to}`, { method: 'POST', body: 'EX 60 1' });

  try {
    await mailer().sendMail({
      from: `"犬笠工作室" <${process.env.SMTP_USER}>`,
      to,
      subject: '注册验证码 · 犬笠工作室',
      text: `你的验证码是 ${code}，10 分钟内有效。\n\n如果不是你本人操作，忽略这封邮件即可。`,
    });
  } catch (e) {
    return bad('发信失败：' + String(e).slice(0, 120), 500);
  }

  return new Response(JSON.stringify({ ok: true, retryAfter: 60 }), {
    headers: { 'content-type': 'application/json' },
  });
}
