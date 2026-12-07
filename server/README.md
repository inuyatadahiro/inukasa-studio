# Xolotl 站点后端（邮箱注册）

两个函数，跑在 Vercel（Node runtime）。邮件走腾讯企业邮 SMTP，
验证码与账号存 Upstash Redis（免费额度足够）。

## 环境变量

```
SMTP_HOST   smtp.exmail.qq.com
SMTP_PORT   465
SMTP_USER   info@inukasastudio.com
SMTP_PASS   邮箱密码或客户端专用密码
KV_REST_API_URL      Upstash 控制台里的 REST URL
KV_REST_API_TOKEN    Upstash 的 REST Token
```

## 接口

```
POST /api/send-code  { email }                    → { ok, retryAfter }
POST /api/register   { email, password, code }    → { ok, token }
```

## 前端怎么指过来

站点在 GitHub Pages，接口在 Vercel，所以前端要知道 API 的地址：

```
PUBLIC_API_BASE=https://api.inukasastudio.com     （或 Vercel 给的域名）
```

## 部署

```
① Vercel 导入仓库 → 框架选 Other
② 环境变量填上面六条
③ 域名 api.inukasastudio.com 指到 Vercel
```
