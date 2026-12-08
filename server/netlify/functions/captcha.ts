// GET /api/captcha → 雨幕验证码新题
// payload 只有像素（服务端渲染的字形精灵）与布局，答案只存 Redis，客户端拿不到
import { createChallenge, upstashStore } from '../../captcha-core';

export const config = { path: '/api/captcha' };

const ORIGINS = new Set([
  'https://inukasastudio.com',
  'https://www.inukasastudio.com',
  'https://inuyatadahiro.github.io',
]);

function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get('origin') ?? '';
  return {
    'access-control-allow-origin': ORIGINS.has(origin) ? origin : 'https://inukasastudio.com',
    'access-control-allow-methods': 'GET, OPTIONS',
    'access-control-allow-headers': 'content-type',
    vary: 'origin',
  };
}

// Upstash REST：命令以 JSON 数组 POST 到根地址，如 ["GET", key]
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

function clientIp(req: Request): string {
  return (
    req.headers.get('x-nf-client-connection-ip') ??
    (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() ??
    'unknown'
  );
}

// 出题也要限流：换一题是给人的路，不是给机器人刷 Redis 的口子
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

export default async function handler(req: Request): Promise<Response> {
  const cors = corsHeaders(req);
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { 'content-type': 'application/json', ...cors },
    });

  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'GET') return json({ ok: false, error: 'method' }, 405);

  if (await ipRateLimited(req, 'captcha', 60, 3600))
    return json({ ok: false, error: '请求太频繁了，稍后再试' }, 429);

  try {
    const payload = await createChallenge(upstashStore(kv));
    return json(payload);
  } catch (e) {
    return json({ ok: false, error: '出题失败：' + String(e).slice(0, 120) }, 500);
  }
}
