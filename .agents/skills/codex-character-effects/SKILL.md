---
name: codex-character-effects
description: 为犬笠工作室《大愿陟遐》设定集维护角色、神器、统一属性珠、品质等级和十二种共享边框及登场动效；严禁复制详情页、重画立绘或重复制造视觉组件。
---

# 人物与神器设定集 · 十二属性、品质与登场管线

## 唯一入口
- `src/data/codex-character-profiles.ts`：按季登记原始人物资料、词条、立绘、画师署名；`effect` 是唯一权威属性键，`theme` 可独立覆盖。
- `src/data/codex-character-effects.ts`：elementPresets、getCharacterEffect(key)、主题、边框生命周期与 CSS 降级。
- `src/data/codex-character-shaders.ts`：12套背光 GLSL，按 u_mode 选择；原十套作为编译失败的兼容备用。
- `src/data/codex-character-reveals.ts`：独立前景登场库，revealPresets、characterRevealLayer、getCharacterRevealScript；不与背光共用着色器程序。
- `src/data/codex-character-template.ts`：共用详情模板，调用 getCharacterEffect(profile.effect)、getCharacterBadge 和 renderCharacterEquipment，无需单独接动画。
- `src/data/codex-character-badges.ts`：唯一属性珠组件 getCharacterBadgeMarkup(key, 'character' | 'equipment')；`public/codex/attribute-icons/<effect>.svg` 是作者精修的十二种矢量资产，`public/css/codex-character-badges.css` 统一小珠样式；共用圆形背光渲染器按所有珠子实例挂载。
- `src/data/codex-character-equipment.ts`：角色的武器／神器关联及独立武器属性；品质读 `src/data/codex.ts` 对应神器的 `quality`，不要复制品阶数据。
- `public/css/codex-ranks.css`：全设定集 EX／EX++ 等级视觉规范唯一实现，人物词条、提示框、武器品质及未来神器详情 `.rkb[data-rank]` 引用同一文件。
- `src/data/codex.ts`：列表、搜索、季别与词条注册；`src/pages/codex/entry/[id].astro`：详情路由。
- `/codex/effects-preview`：主站同一管线，属性切换、重播及状态诊断。
- 实验源：`inuyatadahiro/inuyatadahiro.github.io/character/effects-lab/index.html` V7.3（blob b50f1d4d4daf91193fd65bf68c9da02d6ac645e5），保持独立，不整页复制。

## 属性表
| 属性 | effect | GPU 模式 | 背光 | 登场 |
|---|---|---:|---|---|
| 火 | `fire` | 0 | 焰舌与三层飞溅火星 | V8 寒星蓄势→疾斩/冲击帧→燃裂展开（1.95s） |
| 雷 | `lightning` | 1 | 紫蓝游走电弧 | 蓄电→主放电/回击→电灼纹烧穿（2.7s） |
| 风 | `wind` | 2 | 螺旋风涡与绿色落叶 | 风涡开幕与落叶（1.55s） |
| 水 | `water` | 3 | 流体焦散与水珠 | 水滴入水、实际立绘折射与退水（3.1s） |
| 土 | `earth` | 4 | 沙尘雾气与碎土砾石 | 岩层崩裂与碎块（2.15s） |
| 空间 | `space` | 5 | 钻石晶格折射 | 切面受光、色散与碎晶剥离（2.5s） |
| 暗 | `dark` | 6 | 幽紫暗影雾气与猩红余烬 | 黑洞吞噬及余烬（2.1s） |
| 无属性 | `none` | 7 | 银白呼吸微光 | 微光退散与颗粒（1.2s） |
| 明·晦 | `minghui` | 8 | 黑白气流绕框相生 | 墨流交融→镜面→碎镜（2.75s） |
| 冰 | `ice` | 9 | 窗花枝晶、寒雾与六角冰晶 | 结晶→裂纹/冰棱破碎（2.45s） |
| 光 | `light` | 10 | 金色圣辉、四芒星光 | V6 圣星金光开幕、少量单羽（2.05s） |
| 精神 | `psychic` | 11 | 紫绿雾气、游走竖瞳与伸缩触须 | V8 紫绿幻象、巨眼与带吸盘触须溶解（2.7s） |

雷统一 lightning，不用 thunder。明·晦与光、暗不是同义词。十二属性 V6 登场各自独立，禁止错用另一属性的动画。明·晦 real page 不自动循环；仅在作者明确提供第二立绘（人物 CHARACTER.portraitAlternate）且两张图成功加载时才在遮幕遮蔽期间切图，否则保留原立绘。预览页可手动重播与两种文字占位交替。

## 新人物工作流
1. 读取用户给出的原始资料、所属季、属性、立绘、署名。不擅自编写或修改人设；未提供立绘保留暂无。
2. profiles 新增季限定 ID，填写 name、source、artist、effect、theme、strikeEpithet、compactTerms。旧 element 仅兼容，与 effect 一致。默认主题使用属性键；空间可保留 navy。内部 CHARACTER.element 同步。
3. codex.ts 注册相同 ID、季别、category: 'character'、解锁状态；复用详情路由和列表搜索。
4. getCharacterEffect(profile.effect) 自动提供背光和十二属性登场；无需复制 renderer 或按人物写 shader。自动在首度进入视口、立绘加载后播放一次；预览页可重播。未完成登场、减少动态效果、离屏、隐藏、渲染失败均直接显示立绘。
5. 保留原44px右上/左下切角，背光 z-index 1，立绘 z-index 2，前景登场 z-index 3；不带入八角框、倾斜、60秒自动重播或实验控件。火幕裁切到原双切角；火星可在外侧飞散。精神 Canvas2D 虹膜纹理缓存、圆管局部光照、噪声溶解共享遮罩。
6. 测试深浅色、无立绘、窄屏、Safari/WebGL2、CSS降级、首次非透明像素、离屏与减少动态效果。运行 npm run build 检查已录入角色、神器链接及预览页。未运行实机或构建须明确披露。

## 维护
- 背光从实验 V7.3 适配副切角18→0；保持 safeRamp 修复。V6 背光着色器编译失败时，旧模式仍用旧 shader、10/11 用 CSS 降级。
- 新登场以属性为键，先独立实验并确认，再接入 revealPresets 和相应 renderer，按需创建资源；不得影响已认可的火/精神。不要引入未获授权的图片或第三方代码。不要复制旧火星或旧SVG空间层。
- 前景独立于背光，编译/像素失败后清理并显示角色；一次性播放，不循环。预览页 `window.setCardElement(key)` 与 `window.replayCardReveal()` 仅用于调试。

## 特殊等级与主题
- 露露琪亚（`s1-runa`）使用 `effect: 'psychic'`、独立紫白主题 `theme: 'luna'`，主题不改变精神系边框和登场。
- 特殊词条等级 `EX++`、`E-` 按作者原文显示，不降级、不更改六维能力等级标尺；未指定等级时 rank 留空，隐藏空等级标签。保留乱码、遮蔽文字、问号与古天坛语，技能描述支持原文换行。

- 词条 EX 与 EX++ 共用独立动态虹彩样式；EX++ 加强棱镜流光、扫光及外缘光晕，详情提示框同步。支持减少动态效果。露露琪亚的战略家等级为 A+（作者补充）。

## 属性珠 · 角色与武器必须一致
- 不允许只插入裸 SVG。姓名旁的角色属性珠与武器槽右侧的武器属性珠都使用 `getCharacterBadgeMarkup`；右侧武器珠仅调整大小，必须保留精修 SVG、底部对应属性背光、动态粒子及属性名称。属性键取自角色 `effect` 或独立武器 `element`，不能自动把人物属性当成武器设定。
- 复用 V6 真实的属性背光着色器：将边框距离场转换为圆形，使用柔和下半区遮罩，后方能量托起珠子。保留 WebGL2 不可用时的 CSS 底光与备用粒子；离屏暂停、减少动态效果时静止。不要增加第二套登场动画，不能把整张立绘边框硬缩进武器珠。
- 共享圆珠脚本在角色模板中只注入一次，遍历 `.profile-badge-fx` 实例，分别管理各自属性、画布和生命周期；立绘原始背光及登场独立。新武器或神器页应复用这一组件，不另画珠子或写重复 shader。
- 武器槽整张卡片链接真实、已录入的神器词条；品质从神器 `quality` 共享读取，避免重复录入导致不一致。未录入武器不显示占位卡，不擅自创造名字、属性、品质或链接。当前忠孝的伊那真炎（伊那正铭）品质 EX++、火属性珠底部用火焰背光。

## EX++ 完整视觉验收（适用于所有设定页面和品阶位置）
- EX++ 不是单纯渐变颜色：必须同时具备独立棱镜虹彩、循环扫光（白色斜向亮带从左向右穿过品质标记，`codexPrismGlint`，周期 2.8s）和适度外缘光晕。以露露琪亚「契约？」EX++ 的现有表现为对照，不能省略伪元素扫光。EX 与 EX++ 区分，普通等级不套用 EX++；减少动态效果时停掉虹彩运动和扫光，保留静态辨识。
- 使用共享 `public/css/codex-ranks.css`：`.term[data-rank] .rk`（天赋）、`#tip[data-rank] .rk`（提示框）、`.equipment-quality[data-rank] b`（武器品阶）、`.rkb[data-rank]`（神器详情/未来其他设定卡）统一由同一组选择器和 `--explus-prism`、`codexPrismBorder`、`codexPrismBadge`、`codexPrismGlint` 控制。新页面加载共享样式后不要覆盖扫光，也不要复制一份局部虹彩 CSS。
- 每次修改品阶或属性珠，构建完成后运行 `node scripts/test-character-badges.mjs`，并在浏览器检验忠孝武器 EX++ 和露露琪亚「契约？」天赋的 `::after` 均有 `codexPrismGlint`；两者具有同样周期、渐变、色彩、运动方向。检查忠孝人物珠与武器珠均存在 `.profile-badge-fx` 实例、武器为 fire，WebGL2 或 CSS 降级均可见底部能量，且只有一个小珠共享渲染脚本。实测链接、窄屏布局与减少动态效果；不得只验证文本。

## 神器详情页接入（作者设计稿为准）
- `design/lore-pages/artifact.html` 及 `source/pages/artifact.js` 是已确认的神器视觉设计；原始设计稿继续独立保存，不能默认把将来尚未批准的设计稿推到公开站。正式组件为 `src/data/codex-relic-template.ts`，共享版式和渲染位于 `src/data/codex-lore/`，每个已获准公开的神器使用独立的数据脚本。未批准的条目仍走占位页面。
- 伊那真炎（伊那正铭）当前形态与原始形态的原稿全文（包括觉醒经过）已由作者在 2026-12-24 22:25 日本时间明确批准公开。保持单一神器 ID `s1-ina-weapon`。当前品质取 `codex.ts` 的 `quality`（EX++），原始 A- 由该神器数据定义；全部等级用 `codex-ranks.css`。保持作者的形制、词条、铸造、材料、关联设定及双形态切换。只链接已经注册并解锁的真实站内词条，未录入的关联保留文字，不创建虚假的 URL。
- 之后接入事件、势力、地理或其他神器时，不得将设计稿中的示例数据误当正式设定，不将未公开章节正文打包至公开 HTML/JS。先逐页确认作者提供的数据和解锁范围。构建完成后运行 `node scripts/test-codex-relic.mjs`；浏览器切换形态要验证当前与原始的品质、内容及焦点，不影响人物模板。

## 神器立绘署名与传承时间线
- 神器当前形态的属性珠放在类别、状态标签右侧；伊那真炎为 fire，原始伊那正铭为 none（无属性），必须同样显示无属性珠及底部共享背光；明确无属性与属性未知是不同状态。复用 getCharacterBadgeMarkup 和共用圆珠背光/CSS 降级，不另造图标；形态切换用 mountCodexAttributeBadges(root, LORE.onCleanup) 释放旧画布、监听器与观察器，避免重复渲染。
- 神器立绘占位亦须在立绘右下方保留人物同规格的 artist-credit 署名栏。未预约画师显示「画师：暂时没有预约画师，请等待后续更新」；不虚构画师或图片。
- 传承以纵向时间线代替并列关系卡：按作者提供的顺序显示名字、角色/行为、下箭头；只链接真实已解锁的记录。伊那最新作者校订：千子（锻造者）→ 武顷（赠送）→ 忠孝（持有）→ 祸斗的嗔火（伊那真炎），铸造者名称以此次为准。保留既有的形制、词条、材料、传说与双形态等级。

- 无属性珠要有真正可见的银白呼吸底光及微粒：在浅色主题也要能看清颗粒轮廓，补充的八枚微粒在珠子前缘漂浮，WebGL2 与 CSS 降级均保留，减少动态效果时静止。只调整 `data-element="none"` 的小珠，不改变其它十一属性或原有无属性立绘边框。

## 新神器信息工作流与特殊品质
- 作者填写神器名称、读音、别称、类型、品阶、属性、持有者、锻造者、产地、材质、印章字、一句话简介、立绘/画师、形制、词条（名称/等级/效果/来源）、材料（名称/用途/等级）、传说、传承时间线和公开范围。只有明确获准公开的数据进入正式站。空白、问号、未知按原样保留，不补写设定；未提供传说显示待更新说明，未提供原画仍为占位与标准画师栏。
- 单形态神器不生成伪切换按钮；多形态才显示可交互切换。外文原名和日文读音按作者给出的文字独立呈现。每个已确认神器在 codex.ts 登记单一 ID、品质及可选 qualityNote，独立数据脚本在 codex-lore/；codex-relic-template.ts 注册其数据及属性键，复用同一 artifact-layout.js。持有者的武器槽用真实已解锁 ID、独立神器属性及品质，人物与神器互链。
- 无界·虚空万藏（Ākāśagarbha）全文由作者在 2026-12-25 00:30 JST 明确批准公开。id s1-akasha-weapon；小武持有，空间属性，品阶 EX—未知，说明「无法判定的阶级」。三条词条、两项材料和见川拓／马基里／小武三节点按作者原稿呈现。铸造与传说暂无，立绘、画师暂无。
- 特殊品阶不能一概套 EX++：E-EX 保持从左侧 E 灰色向右侧 EX 镭射彩渐变，亮带限于彩色区；EX—未知 表现为 EX 光谱逐步收束至不确定的墨灰色，另列「无法判定的阶级」说明；E- 原样灰色显示，保留问号正文。
- EX∞ 是独立基础品阶，不是暗属性阶级；超越！是独立观测状态。EX∞ 的品质与来源属性分离，按作者给出的材料/灾兽来源属性使用相应十二属性动态背光；仅明确加上超越！才叠加额外扫光。永夜之灾兽原核明确是 dark；其他材料可为 fire、space 或其他属性，绝不可默认暗、自动继承持有者或神器属性。若作者尚未提供来源属性，保留中性阶级牌，无属性动效不等于无属性键 none。
- **输入语法**：品阶：EX∞超越！；品阶特效属性：火属性（或空间属性、暗属性等）。代码：材料数组 [名称, 用途, 'EX∞超越！', 'fire']；词条 {rank:'EX∞超越！', rankEffect:'space'}；神器整体品阶字段 quality:'EX∞超越！', qualityEffect:'dark'（多形态按 state.rankEffect 独立显示）。以上属性键使用本规范十二属性表；无属性明确用 none；未知则不指定。该材料为 ['永夜之灾兽原核','未知','EX∞超越！','dark']。
- `getRankFxMarkup(rank,effect)` 使用指定的实际共享 renderer（所有十二模式），`LORE.rank(rank,effect)`、词条、tooltip 和角色武器槽复用；文字盖在效果之上，离屏暂停，减少动态效果时静止；暗色暗涡降级仅针对 dark，其他属性用对应预设色，绝不统一黑紫。EX++ 无论来源属性仍保留既定棱镜与扫光。
- 构建后运行 node scripts/test-codex-akasha.mjs、node scripts/test-codex-relic.mjs、node scripts/test-character-badges.mjs；验证空间珠、未知等级、E-EX、EX∞ 的来源属性及独立超越状态（十二属性参数回归、WebGL2 或 CSS 降级；当前永夜原核仍为暗）、无虚假切换，以及小武武器槽真链接。

## 多属性人物
- 人物属性可由作者明确提供多个；`effect` 始终是唯一主属性、控制立绘背光及独立登场；`secondaryElements` 为有序的附加属性键，仅分别生成共用属性珠，不能叠加第二个立绘边框或登场，也不能推断神器的属性。两个珠都保留各自粒子与标签，共用一次渲染脚本。
- 间田刚（s1-madagou）：主风 wind，副雷 lightning，独立军绿色 military 主题；人物卡原文已经作者明确批准公开。神器茈鸣·灰鸷羽切正式档案已获作者批准并双向连接。种族作者要求将狸猫划掉再显示貉，使用事实行可选第三项划线前缀。


## 新神器 JSON 数据输入
- 茈鸣·灰鸷羽切（s1-haishihagiri-weapon）作者于 2026-12-25 日本时间明确批准全文公开。普通品阶 EX++、独立雷属性；雷之灾兽的原核为 EX∞超越！并明确使用 lightning。持有者间田刚，传承海大（见川海）→间田刚，铸造传说和立绘暂缺。
- 从此新神器可在 `src/data/codex-lore/<id>.json` 保存纯数据：entry 为唯一目录/品质/摘要来源，elements 为形态属性列表，states 为形态，terms 为词条。单形态的 name、epithet、rank 从 entry/统一上下文导出；facts 可用显式 {link:"人物名"}，traitKeys 引用词条自动呈现 desc，未登记名只保留文本。现有 JS 档案兼容同一个 artifact-layout.js，绝不为新条目复制页面或渲染器。后续可逐步迁移旧条目，保持 URL 与视觉不变。
- 运行 node scripts/test-codex-feather.mjs 检验 JSON 解析、雷属性超越材质、EX++、A-、单形态、双向真实链接及缺省内容。

## 雷属性 EX∞ 铭牌可辨识度
- EX∞ 的 lightning 配色不得沿用中性黑底；用独立紫蓝渐变、亮紫描边，保持白字可读，真实雷电 shader 持续存在并适当提亮，保留 CSS 降级底光。按作者最新确认，移除横贯铭牌的辅助 SVG 电弧，不要添加持续点亮、围绕字体的装饰线。只作用于 data-rank-effect="lightning"，不可影响暗属性或 EX++ 扫光。

## 新角色 JSON 与跨设备故障字
- 新角色优先独立 JSON：`src/data/codex-character/<id>.json`，包括 entry、character、terms、effect、theme；在 `codex.ts` 与 `codex-character-data.ts` 注册，共用原角色模板，不复制 HTML。人物主体名用于索引和大标题，长别名用 character.alternateName 独立小字层。
- 作者故障字（Zalgo）原始 Unicode 必须在资料 JSON 中原样保存。页面标题别名、基础字段、人物简介调用共享 `glitchMarkup`：异常叠加组合字符转换为普通字与有界 CSS 错位、细碎横纹，不依赖终端特殊字形，不显示大量方块；正常重音、文字和作者的 █ 遮挡原样保留。不得借渲染修复擅自补写隐藏设定。其他角色的对应字段自动复用。
- EX—未知表示无法判定的阶级，调用已有彩虹至暗灰特效；不等于 EX∞超越！。无现成效果文本的复用词条待作者确认，不猜数值。

- 幸运 A++ 共用效果：幸运 +15，闪避率额外增加 5%；`幸运（孩童）` 使用此模板。若作者明确另设变体，则按原稿。

- 故障字 V2：统一 RGB 三层裁切与错相动画，主字/备用字争夺同一字位。明确成对的字可用 `⟦主字|备用字⟧` 或给异常字传入显式映射，未指定则同字错位自争，不自行猜测其他字；原始数据与正常重音、遮挡符保持。帕鲁、露露琪亚共用模块；数学变体数字在显示层转普通数字，暗色模式使用 screen 混合，离开视口暂停，减少动态/强制色模式显示稳定字形。


## 品阶体系（2026-12-25 作者确认）
- 不再将 EX∞超越！当成一个不可拆分的品阶。统一 `parseRank` + `rankPresentation`；品阶 base 如 A++、EX、EX++、EX∞、E-EX、EX—未知，元素 rankEffect（明确另填，可空），观测状态 transcendent（有「超越！」后缀才为 true）分别解析。EX♾️、EX 无限兼容规范化为 EX∞；旧文本 EX∞超越！保持兼容，无需修改已发表原稿。
- 「超越！」的含义为超规格、无法观测或测量，不是更强或比其他品阶更高，不能从 +、++、EX∞ 自动推断。任何明确基础等级都可附加，例如 A++超越！、EX超越！、EX++超越！、EX∞超越！。
- 有限品阶超越：复用基础等级底色，叠加同色系局部漂浮微粒；EX/EX++ 使用镭射色微粒。普通 EX++ 原有扫描及镭射色保持，只有加超越后才多粒子。EX∞ 的明确属性效果独立，单独 EX∞ 不加扫光，只有 EX∞超越！在原底色及明确元素上加一条间歇扫光；禁止常亮静态电弧。无明确来源仍为中性底色，绝不默认暗或推断持有者属性。
- 角色被动、词条提示、神器主品质/素材、角色装备卡共同调用同一渲染函数。动画局限在铭牌内，不左右布局，减少动态模式关闭额外动效但保留文字。不得凭特效修改已发表品阶或暗示新的数值。
