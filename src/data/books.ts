/**
 * 书架数据。只放真实存在的书，没封面就别编。
 * 加新书：往数组里加一项。有 cover 就能翻出封面；没有就只剩占位封面 + 书脊。
 * 摆位参数：ry 朝角（90 书脊朝外 / 0 封面正对）、dz 拉出距离、rz 站姿倾斜、slot 占位宽度。
 * thickness 建议按书脊图的比例算：height × 图宽 ÷ 图高。
 */

export type BookStatus = '连载中' | '已完结' | '筹备中';

export type Book = {
  id: string;
  /** 书脊上的竖排文字（没有书脊图时才会画出来） */
  title: string;
  vol: string;
  status: BookStatus;
  /** 字数，留空就不显示 */
  words: string;
  /** 标签，用 / 连接展示 */
  tags: string[];
  cover?: string;
  /** 书脊图 */
  spineImage?: string;
  /** 已批准公开的 R2 正文 JSON；无地址时只显示封面。 */
  readerSource?: string;
  tone: [string, string];
  /** 程序化书脊的底色，有 spineImage 时只作为兜底 */
  spine: string;
  thickness: number;
  /** 抽出时的厚度，不填按常态 1.6 倍 */
  thicknessOut?: number;
  height: number;
  ry: number;
  dz?: number;
  rz?: number;
  slot: number;
  ml?: number;
  out?: boolean;
  /** 开书动画活数据：季/章文案与天坛语内页字。缺省用模块默认值 */
  open?: {
    seasonLabel?: string;
    chapterLabel?: string;
    tiantanTitle?: string;
    tiantanChapter?: string;
    tiantanHead?: string;
  };
};

export const shelfBooks: Book[] = [
  {
    id: 's1-1',
    title: '第一季 · 启航篇',
    vol: '卷之一',
    status: '已完结',
    words: '10 万字',
    tags: ['长篇', '搞笑', '幻想', '公路', '热血'],
    cover: '/img/book-s1-cover.jpg',
    spineImage: '/img/spine-s1.webp',
    tone: ['#3d5170', '#22304a'],
    spine: '#2b3a55',
    thickness: 38,
    // 与开书动画的书厚对齐，交接时不变形
    thicknessOut: 44,
    height: 326,
    ry: 90,
    // 随手一插，站得不算正
    rz: -1,
    slot: 42,
    open: {
      seasonLabel: '第一季',
      chapterLabel: '第一章 · 第一幕',
      tiantanTitle: 'KaZu NaMi SoRa',
      tiantanChapter: 'HaNa SaKu Ra',
      tiantanHead: 'KaZu NaMi',
    },
  },
  {
    id: 'x-1',
    readerSource: 'https://media.inukasastudio.com/books/okuno.json',
    title: '幕间 · 奥之细道',
    vol: '幕间物语',
    status: '连载中',
    words: '',
    tags: ['吐槽', '搞笑', '漫才'],
    // 封面还没做，先用占位
    spineImage: '/img/spine-okuno.webp',
    tone: ['#4e5b52', '#2f3a33'],
    spine: '#3c4a41',
    thickness: 34,
    thicknessOut: 44,
    height: 312,
    ry: 90,
    // 靠在左边那本肩上
    rz: -9,
    dz: 6,
    slot: 44,
    ml: 26,
    // 章节文案占位，等正式章节数据
    open: {
      seasonLabel: '幕间',
      chapterLabel: '奥之细道 · 第一幕',
      tiantanTitle: 'MiChi No HoSo',
      tiantanChapter: 'HaNa SaKu Ra',
      tiantanHead: 'MiChi No',
    },
  },
];

export const getBook = (id: string) => shelfBooks.find((b) => b.id === id);
