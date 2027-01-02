/** 12种属性背光与独立登场管线；effect 为唯一权威属性键。 */
import { vertexSource, fragmentSource, legacyFragmentSource } from './codex-character-shaders';
import { characterRevealCss, characterRevealLayer, getCharacterRevealScript } from './codex-character-reveals';
export const elementPresets = {
  "fire": {
    "mode": 0,
    "label": "火",
    "description": "焰舌与三层飞溅火星",
    "palette": [
      "#ff5714",
      "#fbbf24",
      "#dc2626",
      "#fff5c0"
    ],
    "status": "ready"
  },
  "lightning": {
    "mode": 1,
    "label": "雷",
    "description": "紫蓝游走电弧",
    "palette": [
      "#8b5cf6",
      "#38bdf8",
      "#6366f1",
      "#e0f2fe"
    ],
    "status": "ready"
  },
  "wind": {
    "mode": 2,
    "label": "风",
    "description": "螺旋风涡与绿色落叶",
    "palette": [
      "#16a34a",
      "#4ade80",
      "#0d9488",
      "#ecfdf5"
    ],
    "status": "ready"
  },
  "water": {
    "mode": 3,
    "label": "水",
    "description": "流体焦散与水珠",
    "palette": [
      "#0284c7",
      "#38bdf8",
      "#0ea5e9",
      "#e0f2fe"
    ],
    "status": "ready"
  },
  "earth": {
    "mode": 4,
    "label": "土",
    "description": "沙尘雾气与碎土砾石",
    "palette": [
      "#b45309",
      "#d97706",
      "#78350f",
      "#fef3c7"
    ],
    "status": "ready"
  },
  "space": {
    "mode": 5,
    "label": "空间",
    "description": "钻石晶格折射",
    "palette": [
      "#22d3ee",
      "#818cf8",
      "#f59e0b",
      "#ec4899"
    ],
    "status": "ready"
  },
  "dark": {
    "mode": 6,
    "label": "暗",
    "description": "幽紫暗影雾气与猩红余烬",
    "palette": [
      "#7c3aed",
      "#c084fc",
      "#be123c",
      "#f3e8ff"
    ],
    "status": "ready"
  },
  "none": {
    "mode": 7,
    "label": "无属性",
    "description": "银白呼吸微光",
    "palette": [
      "#94a3b8",
      "#cbd5e1",
      "#64748b",
      "#f8fafc"
    ],
    "status": "ready"
  },
  "minghui": {
    "mode": 8,
    "label": "明·晦",
    "description": "黑白气流绕框相生",
    "palette": [
      "#f8fafc",
      "#334155",
      "#090d16",
      "#ffffff"
    ],
    "status": "ready"
  },
  "ice": {
    "mode": 9,
    "label": "冰",
    "description": "窗花枝晶、寒雾与六角冰晶",
    "palette": [
      "#bae6fd",
      "#38bdf8",
      "#0369a1",
      "#f0f9ff"
    ],
    "status": "ready"
  },
  "light": {
    "mode": 10,
    "label": "光",
    "description": "金色圣辉、四芒星光",
    "palette": [
      "#fde68a",
      "#f59e0b",
      "#b45309",
      "#fffbeb"
    ],
    "status": "ready"
  },
  "psychic": {
    "mode": 11,
    "label": "精神",
    "description": "紫绿雾气、游走竖瞳与伸缩触须",
    "palette": [
      "#c084fc",
      "#2dd4bf",
      "#4c1d95",
      "#f5d0fe"
    ],
    "status": "ready"
  }
} as const;
export type CharacterElement = keyof typeof elementPresets;
export const characterThemes = {
  "abyssPurple": ":root{--character-accent:#5a307e;--character-accent-dark:#d0a9ff;--character-hex:rgba(111,51,164,.28);--character-hex-dark:rgba(172,112,245,.30);--character-el-1:124,58,237;--character-el-2:192,132,252;--character-el-core:243,232,255}:root:root{--bg:#e9e2ee;--surface:#f7f2fa;--surface-2:#ddd1e6;--ink:#291d36;--muted:#685875;--line:#cbbad6}@media(prefers-color-scheme:dark){:root:root{--bg:#110c1b;--surface:#20162d;--surface-2:#2b1d3c;--ink:#f4ebff;--muted:#cab6dd;--line:#49365b}}:root:root[data-theme=dark]{--bg:#110c1b;--surface:#20162d;--surface-2:#2b1d3c;--ink:#f4ebff;--muted:#cab6dd;--line:#49365b}:root:root[data-theme=light]{--bg:#e9e2ee;--surface:#f7f2fa;--surface-2:#ddd1e6;--ink:#291d36;--muted:#685875;--line:#cbbad6}",
  "blue": ":root{--character-accent:#3865ab;--character-accent-dark:#a4c5f4;--character-hex:rgba(56,101,171,.23);--character-hex-dark:rgba(164,197,244,.26);--character-el-1:148,163,184;--character-el-2:203,213,225;--character-el-core:248,250,252}:root:root{--bg:#e9eef6;--surface:#f8faff;--surface-2:#dce6f4;--ink:#243957;--muted:#566d88;--line:#c6d6eb}@media(prefers-color-scheme:dark){:root:root{--bg:#172131;--surface:#23344c;--surface-2:#30445f;--ink:#eff5ff;--muted:#bbcde6;--line:#435c7c}}:root:root[data-theme=dark]{--bg:#172131;--surface:#23344c;--surface-2:#30445f;--ink:#eff5ff;--muted:#bbcde6;--line:#435c7c}:root:root[data-theme=light]{--bg:#e9eef6;--surface:#f8faff;--surface-2:#dce6f4;--ink:#243957;--muted:#566d88;--line:#c6d6eb}",
  "brown": ":root{--character-accent:#795535;--character-accent-dark:#d9b78f;--character-hex:rgba(121,85,53,.24);--character-hex-dark:rgba(217,183,143,.26);--character-el-1:34,211,238;--character-el-2:129,140,248;--character-el-core:236,72,153}:root:root{--bg:#efe8df;--surface:#fcf8f1;--surface-2:#e8dbcc;--ink:#372c23;--muted:#746354;--line:#d6c6b3}@media(prefers-color-scheme:dark){:root:root{--bg:#211a15;--surface:#30261e;--surface-2:#403227;--ink:#f4e9db;--muted:#cdbba8;--line:#5d4a37}}:root:root[data-theme=dark]{--bg:#211a15;--surface:#30261e;--surface-2:#403227;--ink:#f4e9db;--muted:#cdbba8;--line:#5d4a37}:root:root[data-theme=light]{--bg:#efe8df;--surface:#fcf8f1;--surface-2:#e8dbcc;--ink:#372c23;--muted:#746354;--line:#d6c6b3}",
  "paperWhite": ":root{--character-accent:#73767a;--character-accent-dark:#e1e4e7;--character-hex:rgba(130,135,140,.18);--character-hex-dark:rgba(225,228,231,.24);--character-el-1:148,163,184;--character-el-2:203,213,225;--character-el-core:248,250,252}:root:root{--bg:#f4f4f2;--surface:#ffffff;--surface-2:#eeeeeb;--ink:#333536;--muted:#686c70;--line:#dedfdf}@media(prefers-color-scheme:dark){:root:root{--bg:#1f2021;--surface:#2c2e30;--surface-2:#383b3e;--ink:#f7f7f5;--muted:#ccd0d2;--line:#525659}}:root:root[data-theme=dark]{--bg:#1f2021;--surface:#2c2e30;--surface-2:#383b3e;--ink:#f7f7f5;--muted:#ccd0d2;--line:#525659}:root:root[data-theme=light]{--bg:#f4f4f2;--surface:#ffffff;--surface-2:#eeeeeb;--ink:#333536;--muted:#686c70;--line:#dedfdf}",
  "deepBlue": ":root{--character-accent:#244b82;--character-accent-dark:#a2c4f1;--character-hex:rgba(36,75,130,.23);--character-hex-dark:rgba(162,196,241,.26);--character-el-1:186,230,253;--character-el-2:56,189,248;--character-el-core:240,249,255}:root:root{--bg:#e7edf5;--surface:#f7faff;--surface-2:#dce6f3;--ink:#243952;--muted:#566d86;--line:#c6d5e8}@media(prefers-color-scheme:dark){:root:root{--bg:#141f31;--surface:#20324c;--surface-2:#2c4260;--ink:#eef5ff;--muted:#b2c8e4;--line:#405b7d}}:root:root[data-theme=dark]{--bg:#141f31;--surface:#20324c;--surface-2:#2c4260;--ink:#eef5ff;--muted:#b2c8e4;--line:#405b7d}:root:root[data-theme=light]{--bg:#e7edf5;--surface:#f7faff;--surface-2:#dce6f3;--ink:#243952;--muted:#566d86;--line:#c6d5e8}",
  "paleBlue": ":root{--character-accent:#397d9f;--character-accent-dark:#a0d6ed;--character-hex:rgba(57,125,159,.23);--character-hex-dark:rgba(160,214,237,.26);--character-el-1:2,132,199;--character-el-2:56,189,248;--character-el-core:224,242,254}:root:root{--bg:#eaf2f6;--surface:#f8fcff;--surface-2:#dfeef5;--ink:#263f50;--muted:#5d7485;--line:#cadfe9}@media(prefers-color-scheme:dark){:root:root{--bg:#15222c;--surface:#20343f;--surface-2:#2a4352;--ink:#eff9fd;--muted:#b0cbd9;--line:#435e70}}:root:root[data-theme=dark]{--bg:#15222c;--surface:#20343f;--surface-2:#2a4352;--ink:#eff9fd;--muted:#b0cbd9;--line:#435e70}:root:root[data-theme=light]{--bg:#eaf2f6;--surface:#f8fcff;--surface-2:#dfeef5;--ink:#263f50;--muted:#5d7485;--line:#cadfe9}",
  "orangeYellow": ":root{--character-accent:#a86316;--character-accent-dark:#f0c478;--character-hex:rgba(168,99,22,.23);--character-hex-dark:rgba(240,196,120,.26);--character-el-1:148,163,184;--character-el-2:203,213,225;--character-el-core:248,250,252}:root:root{--bg:#f5eee2;--surface:#fffbf3;--surface-2:#f0e3ca;--ink:#3d3020;--muted:#796147;--line:#e3cfad}@media(prefers-color-scheme:dark){:root:root{--bg:#241c12;--surface:#30251a;--surface-2:#43331f;--ink:#f8ecd6;--muted:#cfbea1;--line:#665036}}:root:root[data-theme=dark]{--bg:#241c12;--surface:#30251a;--surface-2:#43331f;--ink:#f8ecd6;--muted:#cfbea1;--line:#665036}:root:root[data-theme=light]{--bg:#f5eee2;--surface:#fffbf3;--surface-2:#f0e3ca;--ink:#3d3020;--muted:#796147;--line:#e3cfad}",
  "brownRed": ":root{--character-accent:#8d4235;--character-accent-dark:#e4a39a;--character-hex:rgba(141,66,53,.24);--character-hex-dark:rgba(228,163,154,.26);--character-el-1:148,163,184;--character-el-2:203,213,225;--character-el-core:248,250,252}:root:root{--bg:#f1eae5;--surface:#fcf8f4;--surface-2:#e8dcd5;--ink:#3d2925;--muted:#745d54;--line:#d9c4bc}@media(prefers-color-scheme:dark){:root:root{--bg:#211917;--surface:#2b211f;--surface-2:#3a2b27;--ink:#f6e8e1;--muted:#cdb6ae;--line:#5d433d}}:root:root[data-theme=dark]{--bg:#211917;--surface:#2b211f;--surface-2:#3a2b27;--ink:#f6e8e1;--muted:#cdb6ae;--line:#5d433d}:root:root[data-theme=light]{--bg:#f1eae5;--surface:#fcf8f4;--surface-2:#e8dcd5;--ink:#3d2925;--muted:#745d54;--line:#d9c4bc}.prow p,#tip>p{white-space:pre-wrap}",
  "gray": ":root{--character-accent:#56565b;--character-accent-dark:#c2c2c7;--character-hex:rgba(100,100,107,.24);--character-hex-dark:rgba(194,194,199,.26);--character-el-1:110,110,116;--character-el-2:190,190,195;--character-el-core:248,248,249}:root:root{--bg:#eeeeef;--surface:#fafafa;--surface-2:#e3e3e5;--ink:#29292c;--muted:#626266;--line:#cfcfd2}@media(prefers-color-scheme:dark){:root:root{--bg:#1c1c1f;--surface:#28282c;--surface-2:#35353b;--ink:#f2f2f3;--muted:#bbbbc1;--line:#4b4b51}}:root:root[data-theme=dark]{--bg:#1c1c1f;--surface:#28282c;--surface-2:#35353b;--ink:#f2f2f3;--muted:#bbbbc1;--line:#4b4b51}:root:root[data-theme=light]{--bg:#eeeeef;--surface:#fafafa;--surface-2:#e3e3e5;--ink:#29292c;--muted:#626266;--line:#cfcfd2}",
  "darkPurple": ":root{--character-accent:#503568;--character-accent-dark:#c7a7eb;--character-hex:rgba(80,53,104,.24);--character-hex-dark:rgba(199,167,235,.27);--character-el-1:186,230,253;--character-el-2:56,189,248;--character-el-core:240,249,255}:root:root{--bg:#eee9f1;--surface:#faf7fc;--surface-2:#e6deec;--ink:#30233c;--muted:#6b6079;--line:#d3c9dc}@media(prefers-color-scheme:dark){:root:root{--bg:#17131f;--surface:#24202e;--surface-2:#30273d;--ink:#f2eaf8;--muted:#c6b9d7;--line:#51405f}}:root:root[data-theme=dark]{--bg:#17131f;--surface:#24202e;--surface-2:#30273d;--ink:#f2eaf8;--muted:#c6b9d7;--line:#51405f}:root:root[data-theme=light]{--bg:#eee9f1;--surface:#faf7fc;--surface-2:#e6deec;--ink:#30233c;--muted:#6b6079;--line:#d3c9dc}.prow p,#tip>p{white-space:pre-wrap}",
  "purpleFire": ":root{--character-accent:#70428e;--character-accent-dark:#d5a2ff;--character-hex:rgba(112,66,142,.24);--character-hex-dark:rgba(166,105,218,.32);--character-el-1:108,47,180;--character-el-2:181,90,248;--character-el-core:239,209,255}:root:root{--bg:#eeebf2;--surface:#faf7fc;--surface-2:#e5ddec;--ink:#30233c;--muted:#6b6079;--line:#d3c9dc}@media(prefers-color-scheme:dark){:root:root{--bg:#17131f;--surface:#24202e;--surface-2:#30273d;--ink:#f2eaf8;--muted:#c6b9d7;--line:#51405f}}:root:root[data-theme=dark]{--bg:#17131f;--surface:#24202e;--surface-2:#30273d;--ink:#f2eaf8;--muted:#c6b9d7;--line:#51405f}:root:root[data-theme=light]{--bg:#eeebf2;--surface:#faf7fc;--surface-2:#e5ddec;--ink:#30233c;--muted:#6b6079;--line:#d3c9dc}#portraitWrap>.codex-element-fx[data-effect=fire],#portraitWrap>.codex-reveal-layer[data-effect=fire]{filter:hue-rotate(258deg) saturate(1.2)}#portraitWrap{min-height:0;width:100%;aspect-ratio:1060/1150;align-self:start;justify-self:stretch}@media(max-width:860px){#portraitWrap{width:calc(100% - 16px)}}#portraitWrap .portrait{background:#17182b;min-height:0}.prow p,#tip>p{white-space:pre-wrap}",
  "fire": ":root{--character-accent:#D6385F;--character-accent-dark:#FF5F84;--character-hex:rgba(214,56,95,.22);--character-hex-dark:rgba(255,95,132,.26);--character-el-1:238,38,24;--character-el-2:255,92,32;--character-el-core:255,176,88}",
  "navy": ":root{--character-accent:#1e3a5f;--character-accent-dark:#2c5282;--character-hex:rgba(30,58,95,.22);--character-hex-dark:rgba(30,58,95,.30);--character-el-1:30,58,95;--character-el-2:44,82,130;--character-el-core:140,175,215}\n:root{--accent:#1e3a5f;--accent2:#2c5282}.moon{background:radial-gradient(circle at 35% 35%,#3a6396,#1e3a5f 70%)!important}.hex polygon{fill:rgba(30,58,95,.25);stroke:#1e3a5f}\n.skill header{background:linear-gradient(100deg,rgba(30,58,95,.18),transparent)}.skill .sico{background:linear-gradient(140deg,#2c5282,#1e3a5f);color:#fff}",
  "lightning": ":root{--character-accent:#6366f1;--character-accent-dark:#38bdf8;--character-hex:rgba(139,92,246,.22);--character-hex-dark:rgba(56,189,248,.26);--character-el-1:139,92,246;--character-el-2:56,189,248;--character-el-core:224,242,254}",
  "wind": ":root{--character-accent:#0d9488;--character-accent-dark:#4ade80;--character-hex:rgba(22,163,74,.22);--character-hex-dark:rgba(74,222,128,.26);--character-el-1:22,163,74;--character-el-2:74,222,128;--character-el-core:236,253,245}",
  "water": ":root{--character-accent:#0ea5e9;--character-accent-dark:#38bdf8;--character-hex:rgba(2,132,199,.22);--character-hex-dark:rgba(56,189,248,.26);--character-el-1:2,132,199;--character-el-2:56,189,248;--character-el-core:224,242,254}",
  "earth": ":root{--character-accent:#78350f;--character-accent-dark:#d97706;--character-hex:rgba(180,83,9,.22);--character-hex-dark:rgba(217,119,6,.26);--character-el-1:180,83,9;--character-el-2:217,119,6;--character-el-core:254,243,199}",
  "space": ":root{--character-accent:#f59e0b;--character-accent-dark:#818cf8;--character-hex:rgba(34,211,238,.22);--character-hex-dark:rgba(129,140,248,.26);--character-el-1:34,211,238;--character-el-2:129,140,248;--character-el-core:236,72,153}",
  "dark": ":root{--character-accent:#be123c;--character-accent-dark:#c084fc;--character-hex:rgba(124,58,237,.22);--character-hex-dark:rgba(192,132,252,.26);--character-el-1:124,58,237;--character-el-2:192,132,252;--character-el-core:243,232,255}",
  "none": ":root{--character-accent:#64748b;--character-accent-dark:#cbd5e1;--character-hex:rgba(148,163,184,.22);--character-hex-dark:rgba(203,213,225,.26);--character-el-1:148,163,184;--character-el-2:203,213,225;--character-el-core:248,250,252}",
  "minghui": ":root{--character-accent:#090d16;--character-accent-dark:#334155;--character-hex:rgba(248,250,252,.22);--character-hex-dark:rgba(51,65,85,.26);--character-el-1:248,250,252;--character-el-2:51,65,85;--character-el-core:255,255,255}",
  "ice": ":root{--character-accent:#0369a1;--character-accent-dark:#38bdf8;--character-hex:rgba(186,230,253,.22);--character-hex-dark:rgba(56,189,248,.26);--character-el-1:186,230,253;--character-el-2:56,189,248;--character-el-core:240,249,255}",
  "light": ":root{--character-accent:#a66b16;--character-accent-dark:#fde68a;--character-hex:rgba(245,158,11,.22);--character-hex-dark:rgba(253,230,138,.26);--character-el-1:253,230,138;--character-el-2:245,158,11;--character-el-core:255,251,235}",
  "psychic": ":root{--character-accent:#713ca3;--character-accent-dark:#c084fc;--character-hex:rgba(113,60,163,.22);--character-hex-dark:rgba(45,212,191,.26);--character-el-1:192,132,252;--character-el-2:45,212,191;--character-el-core:245,208,254}",
  "palu": ":root{--character-accent:#6096AA;--character-accent-dark:#9cc8d5;--character-hex:rgba(96,150,170,.24);--character-hex-dark:rgba(156,200,213,.26);--character-el-1:148,163,184;--character-el-2:203,213,225;--character-el-core:248,250,252}:root:root{--bg:#eaf0f3;--surface:#f8fbfc;--surface-2:#e0eaf0;--ink:#243b49;--muted:#567381;--line:#cbdbe2}@media(prefers-color-scheme:dark){:root:root{--bg:#172730;--surface:#243a45;--surface-2:#304954;--ink:#ebf5f9;--muted:#b4ced8;--line:#46616c}}:root:root[data-theme=dark]{--bg:#172730;--surface:#243a45;--surface-2:#304954;--ink:#ebf5f9;--muted:#b4ced8;--line:#46616c}:root:root[data-theme=light]{--bg:#eaf0f3;--surface:#f8fbfc;--surface-2:#e0eaf0;--ink:#243b49;--muted:#567381;--line:#cbdbe2}",
  "military": ":root{--character-accent:#596642;--character-accent-dark:#b6c68b;--character-hex:rgba(89,102,66,.24);--character-hex-dark:rgba(182,198,139,.27);--character-el-1:89,102,66;--character-el-2:152,169,109;--character-el-core:233,241,210}:root:root{--bg:#edf0e8;--surface:#f9faf5;--surface-2:#e4e9db;--ink:#273228;--muted:#58654c;--line:#cbd3c2}@media(prefers-color-scheme:dark){:root:root{--bg:#1c241b;--surface:#293226;--surface-2:#364333;--ink:#eef3e7;--muted:#c0cbb0;--line:#4c5d45}}:root:root[data-theme=dark]{--bg:#1c241b;--surface:#293226;--surface-2:#364333;--ink:#eef3e7;--muted:#c0cbb0;--line:#4c5d45}:root:root[data-theme=light]{--bg:#edf0e8;--surface:#f9faf5;--surface-2:#e4e9db;--ink:#273228;--muted:#58654c;--line:#cbd3c2}",
  "luna": ":root{--character-accent:#7957b1;--character-accent-dark:#e5d9ff;--character-hex:rgba(121,87,177,.24);--character-hex-dark:rgba(229,217,255,.28);--character-el-1:121,87,177;--character-el-2:234,223,255;--character-el-core:255,255,255}:root:root{--bg:#F0ECF7;--surface:#FDFBFF;--surface-2:#E9E2F4;--ink:#302341;--muted:#6F6183;--line:#D9CDEB}@media(prefers-color-scheme:dark){:root:root{--bg:#1a1425;--surface:#282035;--surface-2:#362a48;--ink:#f4efff;--muted:#c6b8dc;--line:#534269}}:root:root[data-theme=dark]{--bg:#1a1425;--surface:#282035;--surface-2:#362a48;--ink:#f4efff;--muted:#c6b8dc;--line:#534269}:root:root[data-theme=light]{--bg:#F0ECF7;--surface:#FDFBFF;--surface-2:#E9E2F4;--ink:#302341;--muted:#6F6183;--line:#D9CDEB}.moon{background:radial-gradient(circle at 35% 35%,#fff 0%,#f5efff 34%,#b9a0e6 72%)!important}.skill header{background:linear-gradient(100deg,rgba(161,129,213,.20),transparent)}.skill .sico{background:linear-gradient(140deg,#a48ad0,#654694);color:#fff}"
} as const;
// A 45° mask cuts both corners at the same 44px as the reveal, even if the
// browser drops the portrait clip during compositing. Keep the outer FX free.
const portraitMaskCss = `
#portraitWrap > .portrait, .codex-effect-host > .portrait {
  --cut-distance: calc(44px * .70710678);
  --portrait-mask: linear-gradient(45deg,
    transparent var(--cut-distance), #000 var(--cut-distance),
    #000 calc(100% - var(--cut-distance)), transparent calc(100% - var(--cut-distance)));
  -webkit-mask-image: var(--portrait-mask);
  mask-image: var(--portrait-mask);
}
`;
export const characterEffectCss = portraitMaskCss + "\n\n/* All backlight stays behind the original two-cut portrait. No pointer capture. */\n#portraitWrap,.codex-effect-host{position:relative;isolation:isolate;overflow:visible}\n.codex-element-fx{position:absolute;inset:0;z-index:1;pointer-events:none;overflow:visible;--fx-1:#94a3b8;--fx-2:#cbd5e1;--fx-3:#64748b;--fx-4:#f8fafc}\n.codex-element-fx canvas{position:absolute;inset:-64px;width:calc(100% + 128px);height:calc(100% + 128px);display:block;opacity:0;clip-path:inset(0 24px 0 24px)}\n.codex-element-fx[data-renderer=\"webgl2\"] canvas{opacity:1}\n.codex-element-fx .fx-fallback{position:absolute;inset:-20px;pointer-events:none;opacity:.9;transition:opacity .25s}\n.codex-element-fx[data-renderer=\"webgl2\"] .fx-fallback{opacity:.08}\n.codex-element-fx .fx-fallback::before,.codex-element-fx .fx-fallback::after{content:\"\";position:absolute;width:112px;height:112px;background:radial-gradient(ellipse,var(--fx-2) 0%,var(--fx-1) 19%,transparent 68%);animation:codex-fx-breathe 4.8s ease-in-out infinite}\n.codex-element-fx .fx-fallback::before{right:0;top:0}\n.codex-element-fx .fx-fallback::after{left:0;bottom:0;animation-delay:-2.2s}\n.codex-element-fx .fx-rim{position:absolute;inset:-1px;clip-path:polygon(0 0,calc(100% - 44px) 0,100% 44px,100% 100%,44px 100%,0 calc(100% - 44px));background:linear-gradient(125deg,var(--fx-1),transparent 25%,var(--fx-2) 48%,transparent 72%,var(--fx-3));opacity:.55}\n.codex-element-fx[data-effect=\"none\"] .fx-fallback{opacity:.35}\n.codex-element-fx[data-renderer=\"webgl2\"][data-effect=\"none\"] .fx-fallback{opacity:.04}\n@keyframes codex-fx-breathe{0%,100%{transform:scale(.92);opacity:.65}50%{transform:scale(1.08);opacity:1}}\n@media(max-width:900px){.codex-element-fx canvas{clip-path:inset(0 40px 0 40px)}}\n/* 明·晦的鱼头更大，单独放宽可见区域 */\n.codex-element-fx[data-effect=\"minghui\"] canvas{clip-path:inset(0 8px 0 8px)}\n@media(prefers-reduced-motion:reduce){.codex-element-fx .fx-fallback::before,.codex-element-fx .fx-fallback::after{animation:none}}\n" + characterRevealCss;
const rendererSource = "\n(() => {\n  const presets = __PRESETS__;\n  const vsSrc = __VERTEX__;\n  const fsSrc = __FRAGMENT__;\n  const legacyFsSrc = __LEGACY__;\n  const layer = document.querySelector('.codex-element-fx');\n  if (!layer) return;\n  const canvas = layer.querySelector('canvas');\n  const host = layer.parentElement;\n  const reduce = matchMedia('(prefers-reduced-motion: reduce)');\n  const dark = matchMedia('(prefers-color-scheme: dark)');\n  let gl, program, buffer, uniforms, raf = 0, visible = true, lost = false, disposed = false;\n  let elapsed = 0, last = 0, pointer = false, tx = .25, ty = .25, cx = .25, cy = .25;\n  let mode = 7, firstFrame = true, legacy = false, form = 0;\n  function setElement(key) {\n    if (!Object.prototype.hasOwnProperty.call(presets,key)) return false;\n    const p = presets[key];\n    layer.dataset.effect = key;\n    layer.dataset.effectStatus = p.status;\n    mode = p.mode;\n    if(legacy && mode>9) fallback('new border shader unavailable');\n    p.palette.forEach((color,i)=>layer.style.setProperty('--fx-'+(i+1),color));\n    firstFrame = true;\n    wake();\n    return true;\n  }\n  function fallback(reason) {\n    layer.dataset.renderer = 'css';\n    layer.dataset.renderError = reason;\n  }\n  function compile(type, source) {\n    const shader = gl.createShader(type);\n    gl.shaderSource(shader, source); gl.compileShader(shader);\n    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {\n      const error = gl.getShaderInfoLog(shader); gl.deleteShader(shader); throw new Error(error || 'shader compile failed');\n    }\n    return shader;\n  }\n  function init() {\n    try {\n      gl = canvas.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true});\n      if (!gl) {fallback('WebGL2 unavailable');return;}\n      const v=compile(gl.VERTEX_SHADER,vsSrc);\n      let f; legacy=false;\n      try{f=compile(gl.FRAGMENT_SHADER,fsSrc);}catch(err){legacy=true;console.warn('Codex 12-mode border fallback:',err);f=compile(gl.FRAGMENT_SHADER,legacyFsSrc);}\n      program=gl.createProgram(); gl.attachShader(program,v); gl.attachShader(program,f); gl.linkProgram(program);\n      gl.deleteShader(v);gl.deleteShader(f);\n      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program)||'link failed');\n      gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);\n      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);\n      const loc=gl.getAttribLocation(program,'a_pos');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);\n      uniforms=Object.fromEntries(['res','time','light','dark','mode','dpr','form'].map(k=>[k,gl.getUniformLocation(program,'u_'+k)]));\n      lost=false;firstFrame=true;delete layer.dataset.renderError;wake();\n    }catch(err){program=null;fallback(String(err));console.warn('Codex element FX:',err);}\n  }\n  function wake(){if(!raf && program && visible && !document.hidden && !lost && !disposed)raf=requestAnimationFrame(tick);}\n  function tick(now){\n    raf=0;if(!program || lost || disposed || !visible || document.hidden)return;\n    if(legacy&&mode>9){fallback('new border shader unavailable');return;}\n    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;\n    // Cap pixel workload on small screens, preserve logical pixel geometry.\n    const mobilePsychic=mode===11 && innerWidth<=900;\n    const dpr=Math.min(devicePixelRatio||1, mobilePsychic?1:innerWidth<=900?1.25:1.75);\n    const bw=Math.round(w*dpr),bh=Math.round(h*dpr);\n    if(canvas.width!==bw||canvas.height!==bh){canvas.width=bw;canvas.height=bh;firstFrame=true;}\n    if(!reduce.matches && last && now-last<30){wake();return;}\n    const dt=last?Math.min((now-last)/1000,.05):0;last=now;\n    if(!reduce.matches)elapsed+=dt;\n    if(!pointer){tx=Math.sin(elapsed*.55)*.55;ty=Math.cos(elapsed*.42)*.45;}\n    cx+=(tx-cx)*.08;cy+=(ty-cy)*.08;\n    gl.viewport(0,0,bw,bh);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);\n    gl.uniform2f(uniforms.res,bw,bh);gl.uniform1f(uniforms.time,elapsed);gl.uniform2f(uniforms.light,cx,cy);\n    const theme=document.documentElement.dataset.theme;\n    gl.uniform1f(uniforms.dark,theme==='dark'||(theme!=='light'&&dark.matches)?1:0);\n    form+=((layer.dataset.form==='hui'?1:0)-form)*.08;\n    if(!legacy)gl.uniform1f(uniforms.form,form);\n    gl.uniform1f(uniforms.mode,!legacy&&mode===8&&!host.hasAttribute('data-ming-fish')?8.25:mode);gl.uniform1f(uniforms.dpr,dpr);\n    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);\n    if(firstFrame){\n      if(gl.getError()!==gl.NO_ERROR){fallback('draw failed');program=null;return;}\n      // Confirm actual nontransparent output, not merely a successful draw call.\n      const hasAlpha=(y,h)=>{\n        const pixels=new Uint8Array(bw*h*4);\n        gl.readPixels(0,y,bw,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);\n        for(let i=3;i<pixels.length;i+=4)if(pixels[i]>12)return true;\n        return false;\n      };\n      // Probe both sides of the fog first. Retain the full check for sparse frames.\n      const seen=(mobilePsychic && hasAlpha(bh>>1,1)) || hasAlpha(0,bh);\n      if(seen){layer.dataset.renderer='webgl2';firstFrame=false;}\n      else fallback('transparent frame');\n      if(reduce.matches&&!seen)firstFrame=false;\n    }\n    if(!reduce.matches)wake();\n  }\n  function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;}\n  function move(e){if(e.pointerType==='touch')return;const r=host.getBoundingClientRect();pointer=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;if(pointer){tx=(e.clientX-r.left)/r.width*2-1;ty=(e.clientY-r.top)/r.height*2-1;wake();}}\n  const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)wake();else stop();}):null;\n  observer?.observe(host);\n  const resize=typeof ResizeObserver==='function'?new ResizeObserver(wake):null;resize?.observe(host);\n  const themeObserver=new MutationObserver(()=>wake());themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});\n  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else wake();});\n  window.addEventListener('pointermove',move,{passive:true});\n  reduce.addEventListener?.('change',()=>{stop();wake();});dark.addEventListener?.('change',wake);\n  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;stop();fallback('context lost');});\n  canvas.addEventListener('webglcontextrestored',init);\n  window.addEventListener('pagehide',e=>{stop();if(!e.persisted){disposed=true;observer?.disconnect();resize?.disconnect();themeObserver.disconnect();window.removeEventListener('pointermove',move);if(gl&&!lost){if(buffer)gl.deleteBuffer(buffer);if(program)gl.deleteProgram(program);}}});\n  window.addEventListener('pageshow',wake);\n  if(host.hasAttribute('data-effects-preview'))window.setCardElement=(key)=>{const ok=setElement(key);if(ok)host.dispatchEvent(new CustomEvent('codex:element',{detail:key}));return ok;};\n  setElement(layer.dataset.effect || 'none');init();\n})();\n";
export function getCharacterEffect(key: CharacterElement) {
  const preset = elementPresets[key];
  const palette = preset.palette.map((color,i) => '--fx-'+(i+1)+':'+color).join(';');
  return {
    css: characterEffectCss,
    layer: '<div class="codex-element-fx" data-effect="'+key+'" data-effect-status="'+preset.status+'" data-renderer="css" style="'+palette+'" aria-hidden="true"><span class="fx-fallback"></span><span class="fx-rim"></span><canvas></canvas></div>' + characterRevealLayer(key),
    script: rendererSource.replace('__PRESETS__', () => JSON.stringify(elementPresets)).replace('__VERTEX__', () => JSON.stringify(vertexSource)).replace('__FRAGMENT__', () => JSON.stringify(fragmentSource)).replace('__LEGACY__', () => JSON.stringify(legacyFragmentSource)) + '\n' + getCharacterRevealScript(),
  };
}
