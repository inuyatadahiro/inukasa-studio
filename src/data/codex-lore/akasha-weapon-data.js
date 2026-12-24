/* Author-provided and approved for full publication, 2026-12-25 JST. */
(function (LORE) {
  'use strict';
  const TERMS = {
    taizang: {
      name: '胎藏空界', rank: 'EX++', kind: '附带词条',
      desc: '佩戴者的拇指和手指可以分别测绘出空间的尺度，随着拉伸的程度而扩大「空界」的范围，同时由于「空界」的力量会在使用者的脑海中不断推演可能性，对精神力消耗巨大。表现为流鼻血或昏迷。'
    },
    shilun: {
      name: '时轮有无', rank: 'E-EX', kind: '附带词条',
      desc: '使用者张开拇指与食指时是创造「空界」，当使用者闭合时，则可以将空界化为时轮切割现实，造成的伤害跟随使用者精神力增加而提升。'
    },
    unknownVision: {
      name: '¿¿¿视界???', rank: 'E-', kind: '附带词条',
      desc: '¿¿¿未知???'
    }
  };
  const STATE = {
    key: 'current',
    stateTag: '当前状态',
    label: '木质佛珠',
    element: 'space',
    rank: window.CODEX_LORE_CONTEXT.currentQuality,
    rankNote: window.CODEX_LORE_CONTEXT.qualityNote,
    seal: '无',
    ghost: '虚空万藏',
    glow: '116,149,216',
    name: '无界·虚空万藏（Ākāśagarbha）',
    displayName: '无界·虚空万藏',
    romanName: 'Ākāśagarbha',
    kana: 'アーカーシャ・ガルバ',
    epithet: '见川拓在北之国拓森城战死时由马基里佩戴。现在被小武拥有。',
    aliases: ['佛珠'],
    image: '',
    artist: '',
    facts: [
      ['铸造者','未知'],
      ['产地','东之国（疑似）'],
      ['材质','宝树劫波的树干与永夜之灾兽的原核制成的神器，拥有空间的力量。'],
      ['现持有者',LORE.link('小武')]
    ],
    specs: [
      ['尺寸','约6cm直径',false],
      ['类型','木质佛珠，尾端有藏蓝色的流苏',false],
      ['外观','普通的佛珠首饰，尾端有藏蓝色的流苏。透过阳光可以看到佛珠内部点点金黄色的植物纹理',false]
    ],
    passives: Object.entries(TERMS).map(([term, value]) => ({term, note:value.desc})),
    materials: [
      ['永夜之灾兽原核','未知','EX∞超越！','dark'],
      ['宝树劫波的树干','未知','EX++']
    ],
    materialsSubtitle: '构成神器的材料',
    legend: [],
    timelineSubtitle: '传承记录',
    timeline: [
      {name:'见川拓', role:'战死', cls:'gold'},
      {name:'马基里', role:'夺走'},
      {name:'小武', role:'现任持有', cls:'accent'}
    ]
  };
  window.CODEX_RELIC_DATA = {states:[STATE], terms:TERMS};
})(window.LORE);
