// GET /api/me  Authorization: Bearer <token>
// 返回当前登录用户的资料：自定义字段没填的一律给空，显示名回退「用户+UID」
export const config = { runtime: 'nodejs' };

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
    'access-control-allow-headers': 'content-type, authorization',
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

export type UserRecord = {
  email: string;
  pw: string;
  uid: number;
  createdAt: number;
  name?: string;
  signature?: string;
  birthday?: string;
  city?: string;
};

export function publicProfile(u: UserRecord) {
  return {
    email: u.email,
    uid: u.uid,
    name: u.name ?? null,
    displayName: u.name || `用户${u.uid}`,
    signature: u.signature ?? '',
    birthday: u.birthday ?? '',
    city: u.city ?? '',
    createdAt: u.createdAt,
  };
}

export async function authUser(req: Request): Promise<UserRecord | null> {
  const m = /^Bearer\s+(.+)$/.exec(req.headers.get('authorization') ?? '');
  if (!m) return null;
  const email = await kv('GET', `token:${m[1]}`);
  if (!email) return null;
  const raw = await kv('GET', `user:${email}`);
  if (!raw) return null;
  return JSON.parse(String(raw)) as UserRecord;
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
  if (req.method !== 'GET') return bad('method', 405);

  try {
    const user = await authUser(req);
    if (!user) return bad('登录已过期，请重新登录', 401);
    return json({ ok: true, profile: publicProfile(user) });
  } catch (e) {
    return bad('服务器开小差了：' + String(e).slice(0, 120), 500);
  }
}
