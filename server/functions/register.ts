// POST /api/register { email, password, code }
// 校验验证码 → 建账号 → 返回 token
export const config = { runtime: 'nodejs' };

const KV = (key: string, init?: RequestInit) =>
  fetch(`${process.env.KV_REST_API_URL}/${key}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.KV_REST_API_TOKEN}`,
      ...(init?.headers ?? {}),
    },
  });

const bad = (msg: string, code = 400) =>
  new Response(JSON.stringify({ ok: false, error: msg }), {
    status: code,
    headers: { 'content-type': 'application/json' },
  });

async function hash(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') return bad('method', 405);
  const { email, password, code } = (await req.json().catch(() => ({}))) as {
    email?: string;
    password?: string;
    code?: string;
  };
  const to = String(email ?? '').trim().toLowerCase();
  if (!to || !password || !code) return bad('缺字段');
  if (password.length < 8) return bad('密码至少 8 位');

  const stored = await KV(`code:${to}`);
  const { result } = (await stored.json()) as { result: string | null };
  if (!result) return bad('验证码过期了，重新发一次');
  if (result !== code.trim()) return bad('验证码不对');

  const exists = await KV(`user:${to}`);
  if (exists.status === 200) {
    const { result: u } = (await exists.json()) as { result: string | null };
    if (u) return bad('这个邮箱已经注册过了');
  }

  const salt = crypto.randomUUID();
  const hashHex = await hash(password, salt);
  const token = crypto.randomUUID();

  await KV(`user:${to}`, {
    method: 'POST',
    body: JSON.stringify({ email: to, salt, hash: hashHex, createdAt: Date.now() }),
  });
  await KV(`token:${token}`, { method: 'POST', body: `EX 2592000 ${to}` });
  await KV(`code:${to}`, { method: 'DELETE' });

  return new Response(JSON.stringify({ ok: true, token }), {
    headers: { 'content-type': 'application/json' },
  });
}
