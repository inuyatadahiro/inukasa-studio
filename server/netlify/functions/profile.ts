// POST /api/profile  Authorization: Bearer <token>
// body: { name?, signature?, birthday?, city? } —— 只更新传入的字段；
// name 传空字符串 = 清除自定义昵称，恢复默认「用户+UID」
export const config = { path: '/api/profile' };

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

type UserRecord = {
  email: string;
  pw: string;
  uid: number;
  createdAt: number;
  name?: string;
  signature?: string;
  birthday?: string;
  city?: string;
};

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

  try {
    const m = /^Bearer\s+(.+)$/.exec(req.headers.get('authorization') ?? '');
    if (!m) return bad('登录已过期，请重新登录', 401);
    const email = await kv('GET', `token:${m[1]}`);
    if (!email) return bad('登录已过期，请重新登录', 401);
    const raw = await kv('GET', `user:${email}`);
    if (!raw) return bad('登录已过期，请重新登录', 401);
    const user = JSON.parse(String(raw)) as UserRecord;

    const body = (await req.json().catch(() => ({}))) as {
      name?: string;
      signature?: string;
      birthday?: string;
      city?: string;
    };

    if (body.name !== undefined) {
      const name = String(body.name).trim();
      if (name.length > 24) return bad('昵称最长 24 个字');
      if (name) user.name = name;
      else delete user.name;
    }
    if (body.signature !== undefined) {
      const signature = String(body.signature).trim();
      if (signature.length > 80) return bad('签名最长 80 个字');
      if (signature) user.signature = signature;
      else delete user.signature;
    }
    if (body.birthday !== undefined) {
      const birthday = String(body.birthday).trim();
      if (birthday && !/^\d{4}-\d{2}-\d{2}$/.test(birthday)) return bad('生日格式不对');
      if (birthday) user.birthday = birthday;
      else delete user.birthday;
    }
    if (body.city !== undefined) {
      const city = String(body.city).trim();
      if (city.length > 30) return bad('所在地最长 30 个字');
      if (city) user.city = city;
      else delete user.city;
    }

    await kv('SET', `user:${user.email}`, JSON.stringify(user));

    return json({
      ok: true,
      profile: {
        email: user.email,
        uid: user.uid,
        name: user.name ?? null,
        displayName: user.name || `用户${user.uid}`,
        signature: user.signature ?? '',
        birthday: user.birthday ?? '',
        city: user.city ?? '',
        createdAt: user.createdAt,
      },
    });
  } catch (e) {
    return bad('服务器开小差了：' + String(e).slice(0, 120), 500);
  }
}
