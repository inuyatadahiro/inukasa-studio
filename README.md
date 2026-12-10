# 犬笠工作室 · 官网

INUKASA STUDIO 官网，Astro 静态站点。主理人犬弥。

**茶色玻璃体验页**：本站设计语言「茶色玻璃」的交互演示，按住玻璃拖过树叶、宣纸、绿雾、朱砂、墨五种底色，与中性白玻璃对比——[inuyatadahiro.github.io/tea-glass](https://inuyatadahiro.github.io/tea-glass/)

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

## 入库范围（2026-12-02 整理）

**在库里的**：源码 `src/`、构建脚本 `scripts/`、站点资源 `public/`（字体 woff2 9 个 + 图片 + 邮件模板）、
设计原稿 `素材页/`、logo 变体 `work/brand/`、页面用到的版面图与 logo `assets/`（plate-01..06、horizontal、tight）。

**没入库的，以及原件在哪**：

| 目录 | 大小 | 原因 | 原件位置 |
|---|---|---|---|
| `node_modules/` | 270M | 依赖 | `npm ci` 重装 |
| `dist/` | 72M | 构建产物 | `npm run build` |
| `shots/` | 123M | Playwright 自动截图 | 重跑脚本 |
| `ref/` | 17M | 参考图 + 字体包（与 assets 重复） | 手机原目录 `工程打包/ref/` |
| `public/ref/` | 919K | 未被任何页面引用 | 手机原目录 |
| `assets/ref-src/` | 1.8M | 第三方设计参考图 | 手机原目录 `_dev/assets/ref-src/` |
| `public/fonts/KazukiReiwa-*.ttf` | 67M | 当前 CSS 未引用（只有 woff2 在用） | `工程打包/public/fonts/` |
| `.env` | - | 含 SMTP 授权码 | 本机 |

字体说明：正文用的是 `public/fonts/` 里 9 个 woff2（Inter / Noto SC / IBM Plex Mono / Instrument Serif）。
KazukiReiwa 三字重是标题备用字体，67MB 原件留在手机上，哪天要用再单独放 Releases 或对象存储，
不进 git（单文件就 26MB，会把仓库撑大且无法有效压缩）。
