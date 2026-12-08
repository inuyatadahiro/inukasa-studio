// POST /api/register { email, password, code }
// 校验验证码 → 建账号 → 返回 token
import { randomBytes, randomUUID, scrypt } from 'node:crypto';
import { promisify } from 'node:util';

export const config = { path: '/api/register' };

const scryptAsync = promisify(scrypt);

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

// 密码只存 scrypt 哈希（慢哈希 + 每人独立盐），永不存明文
async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const dk = (await scryptAsync(password, salt, 64)) as Buffer;
  return `scrypt:${salt.toString('hex')}:${dk.toString('hex')}`;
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

  const { email, password, code, hp, ft } = (await req.json().catch(() => ({}))) as {
    email?: string;
    password?: string;
    code?: string;
    hp?: string;
    ft?: number;
  };
  // 蜜罐 + 提交耗时：蜜罐字段真人看不见，填了即机器人；表单 1.2 秒内提交完的也不是人手
  if (typeof hp === 'string' && hp.length > 0) return bad('注册失败，稍后再试');
  if (typeof ft !== 'number' || !(ft >= 1200)) return bad('提交异常，请刷新页面重试');
  // 同 IP 每小时最多 10 次注册尝试
  if (await ipRateLimited(req, 'register', 10, 3600))
    return bad('请求太频繁了，稍后再试', 429);
  const to = String(email ?? '').trim().toLowerCase();
  if (!to || !password || !code) return bad('缺字段');
  if (password.length < 8) return bad('密码至少 8 位');

  try {
    // 人机验证标记：发码时通过了雨幕验证码才有（10 分钟），没有就先回去过验证
    if (!(await kv('GET', `cappass:${to}`))) return bad('请先完成人机验证');

    const stored = await kv('GET', `code:${to}`);
    if (!stored) return bad('验证码过期了，重新发一次');

    if (String(stored) !== code.trim()) {
      // 同一个码最多试 5 次，超了作废，防爆破
      const tries = Number((await kv('INCR', `tries:${to}`)) ?? 0);
      if (tries === 1) await kv('EXPIRE', `tries:${to}`, '600');
      if (tries >= 5) {
        await kv('DEL', `code:${to}`);
        return bad('验证码错误次数太多，重新发一次');
      }
      return bad('验证码不对');
    }

    if (await kv('GET', `user:${to}`)) return bad('这个邮箱已经注册过了');

    // 随机 7 位 UID：不连续发号（连续号会暴露注册量）；与 uid: 索引查重，撞号重摇
    let uid = 0;
    for (let i = 0; i < 10 && !uid; i++) {
      const cand = 1000000 + Math.floor(Math.random() * 9000000);
      if (!(await kv('GET', `uid:${cand}`))) uid = cand;
    }
    if (!uid) return bad('服务器开小差了，稍后再试', 500);

    const pw = await hashPassword(password);
    const token = randomUUID();

    await kv(
      'SET',
      `user:${to}`,
      JSON.stringify({ email: to, pw, uid, createdAt: Date.now() }),
    );
    await kv('SET', `uid:${uid}`, to);
    await kv('SET', `token:${token}`, to, 'EX', '2592000'); // 30 天
    await kv('DEL', `code:${to}`);
    await kv('DEL', `tries:${to}`);
    await kv('DEL', `cappass:${to}`);

    return json({ ok: true, token, uid });
  } catch (e) {
    return bad('服务器开小差了：' + String(e).slice(0, 120), 500);
  }
}
