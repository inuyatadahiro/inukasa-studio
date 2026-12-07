# 犬笠工作室站点后端（邮箱注册）

两个函数，跑在 Vercel（Node runtime），代码在 `api/` 下
（Vercel 只把 `api/` 目录里的文件当函数部署）。邮件走腾讯企业邮 SMTP，
验证码与账号存 Upstash Redis（免费额度足够）。

## 环境变量（Vercel 项目里填）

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

密码只存 scrypt 哈希 + 独立盐；验证码 10 分钟有效、最多试 5 次。
登录接口（校验密码 → 换 token）待补，token 已按 30 天有效期发放。

## 前端怎么指过来

站点在 GitHub Pages，接口在 Vercel，所以前端要知道 API 的地址：

```
仓库变量 API_BASE=https://你的-vercel-地址
（工作流构建时注入为 PUBLIC_API_BASE）
```

## 部署

```
① Upstash 建库（区域 Singapore）→ 记下 REST URL / TOKEN
② Vercel 导入仓库 → Root Directory 设为 server → 框架选 Other
③ 环境变量填上面六条 → 部署，拿到 xxx.vercel.app 地址
④ GitHub 仓库 Settings → Actions → Variables 加 API_BASE=那个地址
   → 站点重新部署后，前端就会指向接口
```
