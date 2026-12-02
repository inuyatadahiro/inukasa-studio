export type Work = {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  year: string;
  role: string;
  image: string;
  tone: 'wide' | 'tall' | 'square';
};

export const works: Work[] = [
  {
    id: 'nocturne',
    index: '01',
    title: 'Nightfall Archive',
    subtitle: '长夜档案馆 · 视觉系统与叙事页面',
    year: '2026',
    role: 'Art Direction / Front-end',
    image: '/images/plate-01.svg',
    tone: 'tall',
  },
  {
    id: 'grating',
    index: '02',
    title: 'Aliased Gratings',
    subtitle: '周期与折叠 · 数据图谱可视化',
    year: '2025',
    role: 'Interface / Motion',
    image: '/images/plate-02.svg',
    tone: 'wide',
  },
  {
    id: 'paper',
    index: '03',
    title: 'Paper Machines',
    subtitle: '纸机关 · 交互装置记录',
    year: '2025',
    role: 'Concept / Build',
    image: '/images/plate-03.svg',
    tone: 'square',
  },
  {
    id: 'ink',
    index: '04',
    title: 'Ink Cartography',
    subtitle: '墨线制图 · 地方志数字重制',
    year: '2024',
    role: 'Research / Design',
    image: '/images/plate-04.svg',
    tone: 'wide',
  },
  {
    id: 'belt',
    index: '05',
    title: 'The Quiet Belt',
    subtitle: '静默带 · 声音与空间',
    year: '2024',
    role: 'Sound / Space',
    image: '/images/plate-05.svg',
    tone: 'tall',
  },
  {
    id: 'atlas',
    index: '06',
    title: 'Small Atlas',
    subtitle: '小图集 · 出版设计',
    year: '2023',
    role: 'Editorial',
    image: '/images/plate-06.svg',
    tone: 'square',
  },
];

export type Novel = {
  id: string;
  title: string;
  en: string;
  kind: string;
  status: '连载中' | '已完结' | '筹备中';
  words: string;
  excerpt: string;
};

export const novels: Novel[] = [
  {
    id: 'n1',
    title: '犬笠之下',
    en: 'Beneath the Kasa',
    kind: '长篇 / 幻想',
    status: '连载中',
    words: '18.4 万字',
    excerpt: '雨落在斗笠上，声音像有人在很远的地方敲字。他数到第七下，才承认自己在等人。',
  },
  {
    id: 'n2',
    title: '混叠纪',
    en: 'The Aliasing Era',
    kind: '中篇 / 科幻',
    status: '已完结',
    words: '6.2 万字',
    excerpt: '所有周期在折叠之后都会说谎，除了那一个——它只是换了个更小的名字。',
  },
  {
    id: 'n3',
    title: '纸的第二种读法',
    en: 'Reading Paper Twice',
    kind: '短篇集 / 散文',
    status: '连载中',
    words: '3.1 万字',
    excerpt: '我把书翻过来，看见背面压着另一个人的指纹。',
  },
  {
    id: 'n4',
    title: '未命名手记',
    en: 'Untitled Notes',
    kind: '随笔 / 草稿',
    status: '筹备中',
    words: '—',
    excerpt: '这一栏留空。有些东西写下来就不成立了。',
  },
];

export const site = {
  name: 'INUKASA',
  nameCn: '犬笠工作室',
  tagline: '独立创作工作室 — 视觉、界面与文字',
  email: 'hello@inukasa.studio', // 占位，上线前换成公开商务邮箱
  year: new Date().getFullYear(),
};
