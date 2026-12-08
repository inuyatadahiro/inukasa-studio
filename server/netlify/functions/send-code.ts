// POST /api/send-code  { email }
// 生成 6 位验证码 → 存 10 分钟 → 发信
import nodemailer from 'nodemailer';
import { randomInt } from 'node:crypto';
import { codeMailHtml } from '../../mail-template';
import { verifyChallenge, upstashStore } from '../../captcha-core';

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


// 客户端 IP：Netlify 注入 x-nf-client-connection-ip；其他环境退回 x-forwarded-for 首段
function clientIp(req: Request): string {
  return (
    req.headers.get('x-nf-client-connection-ip') ??
    (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() ??
    'unknown'
  );
}

// 同 IP 固定窗口限流：窗口内超过 limit 次返回 true（拒绝）。
// 计数走 Redis（键带窗口号，过期自动清理）；Redis 异常时放行，不能把正常用户挡在门外
async function ipRateLimited(
  req: Request,
  scope: string,
  limit: number,
  windowSec: number,
): Promise<boolean> {
  try {
    const bucket = Math.floor(Date.now() / 1000 / windowSec);
    const key = `rl:${scope}:${clientIp(req)}:${bucket}`;
    const n = Number((await kv('INCR', key)) ?? 0);
    if (n === 1) await kv('EXPIRE', key, String(windowSec));
    return n > limit;
  } catch {
    return false;
  }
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

  // 同 IP 每小时最多 10 次发码，挡批量刷码
  if (await ipRateLimited(req, 'send-code', 10, 3600))
    return bad('请求太频繁了，稍后再试', 429);

  const { email, hp, captchaId, captchaAnswer } = (await req.json().catch(() => ({}))) as {
    email?: string;
    hp?: string;
    captchaId?: string;
    captchaAnswer?: string;
  };
  // 蜜罐：真人看不见这个字段，填了就是机器人（不点破，装作普通失败）
  if (typeof hp === 'string' && hp.length > 0) return bad('发送失败，稍后再试');
  const to = String(email ?? '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return bad('邮箱格式不对');

  try {
    // 已注册的邮箱不再发码，免得用户绕一圈才发现
    if (await kv('GET', `user:${to}`)) return bad('这个邮箱已经注册过了，去登录吧');

    // 同一邮箱 60 秒内只发一次
    if (await kv('GET', `lock:${to}`)) return bad('刚刚发过了，稍等一分钟', 429);

    // 雨幕验证码：答对才发码。通过后给该邮箱记 10 分钟标记，注册时核验——全程只解一次
    const cap = await verifyChallenge(
      upstashStore(kv),
      String(captchaId ?? ''),
      String(captchaAnswer ?? ''),
    );
    if (!cap.ok) {
      // 重发豁免：该邮箱 10 分钟内已通过过人机验证（cappass 还在），允许直接重发，
      // 不必把用户打回第一步重解——重发仍受上面的 60 秒锁与 IP 限流约束
      if (!(await kv('GET', `cappass:${to}`)))
        return json(
          { ok: false, error: '人机验证没通过，看清两组数字再试一次', captchaRetry: true },
          400,
        );
    }

    const code = String(randomInt(100000, 1000000));
    await kv('SET', `code:${to}`, code, 'EX', '600');
    await kv('SET', `lock:${to}`, '1', 'EX', '60');
    await kv('DEL', `tries:${to}`);
    await kv('SET', `cappass:${to}`, '1', 'EX', '600');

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
