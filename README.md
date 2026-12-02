# 犬笠工作室 · 官网

INUKASA STUDIO 官网，Astro 静态站点。主理人犬弥。

## 技术栈

| 用途 | 依赖 |
|---|---|
| 框架 | Astro 5（`src/pages` 下的 `.astro` 就是路由） |
| 动效 | GSAP、Lenis（平滑滚动）、Swiper |
| 字体/图形 | opentype.js、potrace、sharp（scripts 里生成 logo 与字体） |
| 邮件 | nodemailer（`scripts/send-test-mail.mjs`，配置走 `.env`） |
| 浏览器自动化 | Playwright（截图/回归，`shots/` 不入库） |

## 目录

```
src/
  components/   Atmosphere / Book3D / Logo / Plate / Rail / TopBar
  data/         books.ts · codex.ts · site.ts · user.ts   ← 内容都在这里改
  layouts/      Base.astro
  pages/        index / account / codex / login / register / mail / notice / read
public/
  fonts/        KazukiReiwa 三字重（中文标题用）
  img/ ref/ mail.html favicon.svg
scripts/
  build/        字体抓取、logo 生成、版面合成
  其他          发信、校验
素材页/         原始设计素材（logo 各尺寸、封面、书脊）
work/brand/      logo 变体 SVG（设计过程留档）
ref/            角色设计参考
```

## 本地跑

```bash
npm ci
cp .env.example .env      # 填 SMTP 授权码，不填也能跑页面
npm run dev               # 默认 http://localhost:4321
npm run build             # 产物在 dist/
```

## 不入库的东西

`node_modules/`、`dist/`、`.astro/`、`shots/`、`_dev/`、`.env`，以及 `*.zip`。
`dist/` 是构建产物可重新生成；`shots/` 是自动截图；`.env` 里有 SMTP 授权码。

## 维护备忘

- 内容改动基本都在 `src/data/*.ts`，不用碰组件。
- 字体体积大（public/fonts 约 69MB），改字重前先看 `scripts/build/fetch-cjk.mjs`。
- 站点 `astro.config.mjs` 里的 `site` 还是 `https://example.com`，上线前要改。

## 素材归档说明

- `assets/`：原 `_dev/assets` 里的独有素材（plate 六张、logo 变体、calli2/xia/yuan 设计参考），
  2026-12-02 补入仓库；其中 `plate-01..06.svg` 同时复制到 `public/images/`，源码里 `/images/plate-0X.svg`
  才解析得到。
- `shots/`（151 张界面截图，123MB）与 `dist/`、`node_modules/` 未入库，随时可重新生成。
- `ref/kr.zip`（50MB）是 KazukiReiwa 字体发布包，字体本体已在 `public/fonts/`。
- `src` 里还引用了 `/img/avatar-placeholder.png`，原项目里就没有这个文件，属于缺失占位，待补。
