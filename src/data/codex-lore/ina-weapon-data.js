/* Approved weapon data: author source b82d61f; publication confirmed 2026-12-24. */
(function(LORE){
  'use strict';
  const STATES = [
    {
      key: 'current',
      tabLabel: '伊那真炎',
      stateTag: '当前状态',
      label: '打刀',
      rank: window.CODEX_LORE_CONTEXT.currentQuality,
      seal: '炎',
      ghost: '真炎',
      glow: '214,56,95',
      name: '伊那真炎',
      epithet: '忠孝的佩刀，斩杀火之灾兽·祸斗后，嗔火缠绕刀身而觉醒的形态。',
      aliases: ['伊那', '伊那太刀'],
      image: '',
      facts: [
        ['铸造者', '东之国铁匠 千治'],
        ['产地', '东之国伊津地区'],
        ['材质', '钢铁合金'],
        ['现持有者', LORE.link('忠孝')]
      ],
      specs: [
        ['全长', '105 cm', true],
        ['刀镡', '流云样式', false],
        ['刀鞘', '尾部有金属嵌合的流云护尾', false],
        ['刀身外观', '殷红色，散发淬火般的火光，高温灼烧空气中的杂质，挥刀时带动一圈火焰', false]
      ],
      passives: [
        { term: 'chenhuo', note: '被伊那真炎所伤者，火焰会持续燃烧，直至宿主死亡。', origin: '源自火之灾兽·祸斗的嗔火。忠孝斩杀祸斗时，嗔火缠绕刀身，伊那觉醒为伊那真炎。' }
      ],
      materials: [
        ['钢铁合金', '刀身本体', ''],
        ['祸斗的嗔火', '觉醒时附着', 'EX++']
      ],
      legend: [
        '伊那正铭原是一把打刀，全称伊那正铭，由东之国铁匠千治锻造，东之国将军武顷在忠孝年幼时赠予。',
        '忠孝斩杀火之灾兽·祸斗时，祸斗的嗔火缠绕刀身，从而变为伊那真炎。刀身变为殷红色，散发淬火般的火光，高温会燃烧空气中的杂质；挥刀时带动一圈火焰。被伊那真炎的嗔火所伤者，火焰会持续燃烧，直至宿主死亡。'
      ],
      related: [
        { kind: '角色', name: '忠孝', sub: '现持有者', cls: 'accent' },
        { kind: '角色', name: '武顷', sub: '赠刀者 · 东之国将军', cls: '' },
        { kind: '灾兽', name: '火之灾兽 祸斗', sub: '嗔火来源', cls: 'accent' },
        { kind: '人物', name: '千治', sub: '东之国伊津地区铁匠', cls: 'gold' },
        { kind: '势力', name: '东之国伊津地区', sub: '锻造产地', cls: 'teal' }
      ]
    },
    {
      key: 'origin',
      tabLabel: '伊那正铭',
      stateTag: '原始状态',
      label: '打刀',
      rank: 'A-',
      seal: '铭',
      ghost: '正铭',
      glow: '130,152,216',
      name: '伊那正铭',
      epithet: '忠孝的佩刀原形，由东之国铁匠千治锻造，东之国将军武顷在忠孝年幼时赠予。',
      aliases: ['伊那', '伊那太刀'],
      image: '',
      facts: [
        ['铸造者', '东之国铁匠 千治'],
        ['产地', '东之国伊津地区'],
        ['材质', '钢铁合金'],
        ['现持有者', LORE.link('忠孝')]
      ],
      specs: [
        ['全长', '105 cm', true],
        ['刀镡', '流云样式', false],
        ['刀鞘', '尾部有金属嵌合的流云护尾', false]
      ],
      passives: [],
      materials: [
        ['钢铁合金', '刀身本体', 'A-']
      ],
      legend: [
        '伊那正铭原是一把打刀，全称伊那正铭，由东之国铁匠千治锻造，东之国将军武顷在忠孝年幼时赠予。',
        '忠孝斩杀火之灾兽·祸斗时，祸斗的嗔火缠绕刀身，从而变为伊那真炎。刀身变为殷红色，散发淬火般的火光，高温会燃烧空气中的杂质；挥刀时带动一圈火焰。被伊那真炎的嗔火所伤者，火焰会持续燃烧，直至宿主死亡。'
      ],
      related: [
        { kind: '角色', name: '忠孝', sub: '现持有者', cls: 'accent' },
        { kind: '角色', name: '武顷', sub: '赠刀者 · 东之国将军', cls: '' },
        { kind: '灾兽', name: '火之灾兽 祸斗', sub: '嗔火来源', cls: 'accent' },
        { kind: '人物', name: '千治', sub: '东之国伊津地区铁匠', cls: 'gold' },
        { kind: '势力', name: '东之国伊津地区', sub: '锻造产地', cls: 'teal' }
      ]
    }
  ];

  const TERMS = {
    chenhuo: {
      name: '嗔火',
      rank: 'EX++',
      kind: '附带词条',
      desc: '源自火之灾兽·祸斗的嗔火。忠孝斩杀祸斗时，嗔火缠绕刀身，伊那觉醒为伊那真炎；被伊那真炎所伤者，火焰会持续燃烧，直至宿主死亡。'
    }
  };

  window.CODEX_RELIC_DATA = {states: STATES, terms: TERMS};
})(window.LORE);
