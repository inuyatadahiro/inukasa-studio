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
