---
name: codex-character-effects
description: 为犬笠工作室《大愿陟遐》设定集新增角色、选择或更新属性背光切框。用户给出人物属性时，复用统一 WebGL2 管线，不复制详情页或重画立绘。
---

# 人物设定集 · 属性特效管线

## 唯一入口

- `src/data/codex-character-profiles.ts`：人物原始资料、词条、画师署名；`effect` 是属性选择的唯一权威字段。主题 `theme` 可独立指定。
- `src/data/codex-character-effects.ts`：`elementPresets`、`getCharacterEffect(key)`、主题配置、共享生命周期、CSS 降级。类型 `CharacterElement` 定义有效键。
- `src/data/codex-character-shaders.ts`：作者提供的 GLSL 顶点及片元着色器，按 `u_mode` 选择。
- `src/data/codex-character-template.ts`：共用详情模板，自动在立绘底板后插入效果。
- `src/data/codex.ts`：设定集词条注册、所属季、搜索入口。
- `src/pages/codex/entry/[id].astro`：静态详情路由。
- `/codex/effects-preview`：同一管线的属性预览页。

## 属性键（不要把属性与角色绑定）

| 用户给出的属性 | effect | GPU 模式 | 表现 |
| --- | --- | --- | --- |
| 火 | `fire` | 0 | 焰舌与三层飞溅火星 |
| 雷 | `lightning` | 1 | 紫蓝游走电弧 |
| 风 | `wind` | 2 | 螺旋风涡与绿色落叶 |
| 水 | `water` | 3 | 流体焦散与水珠 |
| 土 | `earth` | 4 | 沙尘雾气与碎土砾石 |
| 空间 | `space` | 5 | 钻石晶格折射 |
| 暗 | `dark` | 6 | 幽紫暗影雾气与猩红余烬 |
| 无属性 | `none` | 7 | 银白呼吸微光 |
| 明·晦 | `minghui` | 8 | 黑白双星渐细长尾绕框追逐 |
| 冰 | `ice` | 9 | 窗花枝晶、寒雾与六角冰晶 |
| 光 | `light` | 待实现；临时 7 | 待实现（临时使用无属性微光） |

雷属性统一用 `lightning`，不是旧键 thunder。明·晦与光、暗均不是同义词。光属性 `light` 是待实现的保留键，不得宣称已完成或擅自拿明·晦代替；临时显示无属性微光。

## 新人物工作流

1. 读取用户提供的原始设定、立绘、署名及所属季，未经授权不创作、不修正人设。
2. 在 profiles 新增季限定的 ID；填写 source、artist、effect、theme、strikeEpithet、compactTerms。旧 element 字段只为兼容，保持与 effect 一致。主题若无指定，使用相同属性键；例如火属性 effect: 'fire', theme: 'fire'，空间可用 theme: 'navy' 或 'space'。
3. 在 codex.ts 注册相同 ID、所属季、category: 'character'、解锁状态。保证搜索与列表通过现有详情路由进入。
4. 不复制 HTML 模板、不在单个人物页创建专属 shader。需要更新属性效果时改共享模块，所有引用者同步受益。
5. 保持原版 44px 右上/左下斜切框、立绘底板、原图裁切和图标区域。效果 z-index 1，立绘 z-index 2；图标需位于上层。禁止将演示页的八角外框、3D 倾斜和控件带入正式人物页。
6. 测试无立绘、深浅模式、窄屏、Safari/WebGL2、禁用 WebGL2 时的 CSS 降级，以及离屏停帧和减少动态效果。正式发布前运行 npm run build，检查两条现有人物详情和预览页。未实机测试不得声称已验证。

## 维护规则

保留作者 GLSL 的视觉算法；主站仅将副切角 18px 改为 0px 以适配原框，并修正反向 smoothstep 的未定义行为。新属性添加 preset、shader 分支、配色与预览验证；若需要变更所有现有角色的视觉，请先明确范围。原始实验页留在实验仓库，正式站仅使用共用模块。不要重叠旧火星、旧 SVG 空间层。
