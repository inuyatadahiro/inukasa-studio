---
name: codex-character-effects
description: 为犬笠工作室《大愿陟遐》设定集新增角色，按属性调用十二种共享边框和已完成的登场动效，严禁复制详情页或重画立绘。
---

# 人物设定集 · 十二属性与登场管线

## 唯一入口
- `src/data/codex-character-profiles.ts`：按季登记原始人物资料、词条、立绘、画师署名；`effect` 是唯一权威属性键，`theme` 可独立覆盖。
- `src/data/codex-character-effects.ts`：elementPresets、getCharacterEffect(key)、主题、边框生命周期与 CSS 降级。
- `src/data/codex-character-shaders.ts`：12套背光 GLSL，按 u_mode 选择；原十套作为编译失败的兼容备用。
- `src/data/codex-character-reveals.ts`：独立前景登场库，revealPresets、characterRevealLayer、getCharacterRevealScript；不与背光共用着色器程序。
- `src/data/codex-character-template.ts`：共用详情模板，调用 getCharacterEffect(profile.effect)，无需单独接动画。
- `src/data/codex.ts`：列表、搜索、季别与词条注册；`src/pages/codex/entry/[id].astro`：详情路由。
- `/codex/effects-preview`：主站同一管线，属性切换、重播及状态诊断。
- 实验源：`inuyatadahiro/inuyatadahiro.github.io/character/effects-lab/index.html` V7.3（blob b50f1d4d4daf91193fd65bf68c9da02d6ac645e5），保持独立，不整页复制。

## 属性表
| 属性 | effect | GPU 模式 | 背光 | 登场 |
|---|---|---:|---|---|
| 火 | `fire` | 0 | 焰舌与三层飞溅火星 | V6 银白斩击→火幕沿刀痕退散→飞溅余烬（1.42s） |
| 雷 | `lightning` | 1 | 紫蓝游走电弧 | 待制作，不播放替代动画 |
| 风 | `wind` | 2 | 螺旋风涡与绿色落叶 | 待制作，不播放替代动画 |
| 水 | `water` | 3 | 流体焦散与水珠 | 待制作，不播放替代动画 |
| 土 | `earth` | 4 | 沙尘雾气与碎土砾石 | 待制作，不播放替代动画 |
| 空间 | `space` | 5 | 钻石晶格折射 | 待制作，不播放替代动画 |
| 暗 | `dark` | 6 | 幽紫暗影雾气与猩红余烬 | 待制作，不播放替代动画 |
| 无属性 | `none` | 7 | 银白呼吸微光 | 待制作，不播放替代动画 |
| 明·晦 | `minghui` | 8 | 阴阳双鱼渐细长尾绕框相生 | 待制作，不播放替代动画 |
| 冰 | `ice` | 9 | 窗花枝晶、寒雾与六角冰晶 | 待制作，不播放替代动画 |
| 光 | `light` | 10 | 金色圣辉、四芒星光 | 待制作，不播放替代动画 |
| 精神 | `psychic` | 11 | 紫绿雾气、游走竖瞳与伸缩触须 | V7.3 紫绿幻象→竖瞳闭合、触须溶解→微粒（1.72s） |

雷统一 lightning，不用 thunder。明·晦与光、暗不是同义词。光及精神边框已接入；其余十种登场待制作，禁止误用火焰斩。明·晦未来登场：黑白纠缠缓慢散开；空间未来方向：钻石切面与折射剥离，尚未定稿。

## 新人物工作流
1. 读取用户给出的原始资料、所属季、属性、立绘、署名。不擅自编写或修改人设；未提供立绘保留暂无。
2. profiles 新增季限定 ID，填写 name、source、artist、effect、theme、strikeEpithet、compactTerms。旧 element 仅兼容，与 effect 一致。默认主题使用属性键；空间可保留 navy。内部 CHARACTER.element 同步。
3. codex.ts 注册相同 ID、季别、category: 'character'、解锁状态；复用详情路由和列表搜索。
4. getCharacterEffect(profile.effect) 自动提供背光和已完成登场；无需复制 renderer 或按人物写 shader。自动在首度进入视口、立绘加载后播放一次；预览页可重播。未完成登场、减少动态效果、离屏、隐藏、渲染失败均直接显示立绘。
5. 保留原44px右上/左下切角，背光 z-index 1，立绘 z-index 2，前景登场 z-index 3；不带入八角框、倾斜、60秒自动重播或实验控件。火幕裁切到原双切角；火星可在外侧飞散。精神 Canvas2D 虹膜纹理缓存、圆管局部光照、噪声溶解共享遮罩。
6. 测试深浅色、无立绘、窄屏、Safari/WebGL2、CSS降级、首次非透明像素、离屏与减少动态效果。运行 npm run build 检查现有两位角色及预览页。未运行实机或构建须明确披露。

## 维护
- 背光从实验 V7.3 适配副切角18→0；保持 safeRamp 修复。新边框编译失败时旧模式用旧 shader、10/11用 CSS 降级。
- 新登场以属性为键，先独立实验并确认，再接入 revealPresets 和相应 renderer，按需创建资源；不得影响已认可的火/精神。不要引入未获授权的图片或第三方代码。不要复制旧火星或旧SVG空间层。
- 前景独立于背光，编译/像素失败后清理并显示角色；一次性播放，不循环。预览页 `window.setCardElement(key)` 与 `window.replayCardReveal()` 仅用于调试。

## 特殊等级与主题
- 露露琪亚（`s1-runa`）使用 `effect: 'psychic'`、独立紫白主题 `theme: 'luna'`，主题不改变精神系边框和登场。
- 特殊词条等级 `EX++`、`E-` 按作者原文显示，不降级、不更改六维能力等级标尺；未指定等级时 rank 留空，隐藏空等级标签。保留乱码、遮蔽文字、问号与古天坛语，技能描述支持原文换行。

- 词条 EX 与 EX++ 共用独立动态虹彩样式；EX++ 加强棱镜流光、扫光及外缘光晕，详情提示框同步。支持减少动态效果。露露琪亚的战略家等级为 A+（作者补充）。
