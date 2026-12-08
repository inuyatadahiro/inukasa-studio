// POST /api/login  { email, password }
// 校验密码 → 发新 token
import { randomUUID, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

export const config = { path: '/api/login' };

const scryptAsync = promisify(scryptCb) as (
  password: string,
  salt: Buffer,
  keylen: number,
) => Promise<Buffer>;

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

// 与 register 的 hashPassword 同格式：scrypt:salt:dk
async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, saltHex, dkHex] = stored.split(':');
  if (scheme !== 'scrypt' || !saltHex || !dkHex) return false;
  const dk = await scryptAsync(password, Buffer.from(saltHex, 'hex'), 64);
  const want = Buffer.from(dkHex, 'hex');
  if (want.length !== dk.length) return false;
  return timingSafeEqual(dk, want);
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

  // 同 IP 每小时最多 30 次登录尝试（账号级 10 次锁定之外，再挡同 IP 换号撞库）
  if (await ipRateLimited(req, 'login', 30, 3600))
    return bad('请求太频繁了，稍后再试', 429);

  const { email, password } = (await req.json().catch(() => ({}))) as {
    email?: string;
    password?: string;
  };
  const to = String(email ?? '').trim().toLowerCase();
  if (!to || !password) return bad('邮箱和密码都要填');

  try {
    // 同一个邮箱连错 10 次锁 10 分钟
    const fails = Number((await kv('GET', `fail:${to}`)) ?? 0);
    if (fails >= 10) return bad('试错太多次了，10 分钟后再来', 429);

    const raw = await kv('GET', `user:${to}`);
    if (!raw) return bad('邮箱或密码不对');
    const user = JSON.parse(String(raw)) as { pw?: string; uid?: number };
    if (!user.pw) return bad('邮箱或密码不对');

    const ok = await verifyPassword(password, user.pw);
    if (!ok) {
      await kv('INCR', `fail:${to}`);
      await kv('EXPIRE', `fail:${to}`, '600');
      return bad('邮箱或密码不对');
    }

    await kv('DEL', `fail:${to}`);
    const token = randomUUID();
    await kv('SET', `token:${token}`, to, 'EX', '2592000');
    return json({ ok: true, token, uid: user.uid ?? null });
  } catch (e) {
    return bad('服务器开小差了：' + String(e).slice(0, 120), 500);
  }
}
