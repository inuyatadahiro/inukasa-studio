/* 事件页：起因经过结果、按日分组的时间线、交战双方、影响、史书与传说的落差。 */
(function (LORE) {
  'use strict';
  const { esc } = LORE;

  /* ============ 数据区：以后只改这里（示例内容） ============ */
  const DATA = {
    name: '赤月之变', kana: 'あかつきのへん', epithet: '近江国一夜倾覆的政变',
    ghost: '赤月', seal: '劫', image: '',
    types: ['政变', '战争'], scale: 'A+', status: '已终结',
    dateLabel: '天启四十年 秋', span: '三天',
    quote: '那一夜，月亮是红的，红得像刚磨好的刀。',
    quoteFrom: '《近江实录》卷九',
    facts: [
      ['发生时间', '天启四十年 九月十三日'], ['结束时间', '九月十五日'],
      ['发生地点', LORE.link('伊吹山 · 近江城')], ['事件类型', '政变 · 战争'],
      ['影响度', LORE.rank('A+')], ['当前状态', '已终结']
    ],
    summary: [
      ['起因', '近江守暗中与比叡僧众联手，想趁新月之夜夺取赤备队的兵权。'],
      ['经过', '赤月升起时，叛军封了城门，赤备队在山上点燃狼烟，守城三天。'],
      ['结果', '近江守被俘，比叡僧众退守山门，赤备队从此直属于朝廷。']
    ],
    timeline: [
      { day: '九月十三日', items: [
        { time: '戌时', title: '赤月升起', desc: '月亮在没有云的夜里变成红色，城里的狗全部不叫了。', actors: [], major: true },
        { time: '亥时', title: '城门被封', desc: '近江守的亲兵关闭了四座城门，只留一条通往比叡山的路。', actors: ['近江守', '比叡僧众'] },
        { time: '子时', title: '山上点起狼烟', desc: '赤备队的守夜人看到城门关闭，立刻点燃狼烟示警。', actors: ['赤备众'] }
      ] },
      { day: '九月十四日', items: [
        { time: '卯时', title: '第一次攻山', desc: '叛军沿东坡攻山，被山腰的暗桩拦下，死伤三百。', actors: ['近江守'] },
        { time: '午时', title: '绯雾丸出鞘', desc: '山中起了红雾，不知火 凛第一次拔出封存多年的大刀。', actors: ['不知火 凛'], major: true },
        { time: '酉时', title: '比叡僧众倒戈', desc: '僧众看见红雾里有人影，退回山门，不再前进。', actors: ['比叡僧众'] }
      ] },
      { day: '九月十五日', items: [
        { time: '黎明', title: '近江守被俘', desc: '他在城门口被自己的亲兵绑住，交给了赤备队。', actors: ['赤备众', '近江守'], major: true },
        { time: '日出', title: '赤月落下', desc: '月亮恢复了原来的颜色。', actors: [] }
      ] }
    ],
    sides: [
      { name: '赤备众', role: '守方', color: '#D6385F', leader: '不知火 凛', members: ['不知火 凛', '朱堂 兼光（旧部）', '山中守夜人'],
        strength: [['兵力', 3200, 8000], ['士气', 88, 100], ['补给', 35, 100]] },
      { name: '近江守与叛军', role: '攻方', color: '#2F73C9', leader: '近江守', members: ['近江守', '亲兵', '比叡僧众（部分）'],
        strength: [['兵力', 3600, 8000], ['士气', 52, 100], ['补给', 80, 100]] }
    ],
    neutral: ['朝廷（未出兵）', '山下商人', '比叡僧众（观望）'],
    numbers: [['参战人数', '6,800'], ['战死', '1,240'], ['焚毁建筑', '37 处'], ['持续', '三天两夜']],
    aftermath: [
      { tag: '政治', title: '赤备队直属朝廷', desc: '不再受地方守护管辖，兵权上交。', sev: 'A' },
      { tag: '地理', title: '东坡山林被烧', desc: '伊吹山东坡十年内不再长出树木。', sev: 'B' },
      { tag: '信仰', title: '比叡僧众失去声望', desc: '半数信徒转向山下的神社。', sev: 'A+' },
      { tag: '人物', title: '凛获得大刀继承权', desc: '成为第四十一任赤备大将。', sev: 'A' }
    ],
    official: { title: '《近江实录》所载', text: '天启四十年九月，近江守谋反，朝廷遣赤备队讨之。三日而定，斩首千余，近江守伏诛。' },
    folk: { title: '山下人的说法', text: '红月是山神发的怒。那天夜里，山里有人说话，没有人看清是谁。第二天早晨，所有受伤的人都没有伤口。' },
    truth: '近江守并没有被处死，他被关在伊吹山神社的地下，直到现在。红月是绯雾丸被唤醒时，吸走了整座山的灵气造成的。',
    before: ['新月之盟', '近江守的秘密会谈'], after: ['赤备队改制', '比叡山闭门'],
    terms: {}
  };

  function poster(d) {
    return `<svg viewBox="0 0 400 560" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true">
      <defs><radialGradient id="mn" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FF9AA8"/><stop offset=".6" stop-color="#E23B5E"/><stop offset="1" stop-color="#8E1735"/></radialGradient>
      <radialGradient id="mg"><stop offset="0" stop-color="#E23B5E" stop-opacity=".5"/><stop offset="1" stop-color="#E23B5E" stop-opacity="0"/></radialGradient></defs>
      <circle cx="270" cy="170" r="190" fill="url(#mg)"/><circle cx="270" cy="170" r="92" fill="url(#mn)"/>
      <circle cx="270" cy="170" r="108" fill="none" stroke="#FF9AA8" stroke-opacity=".3"/><circle cx="270" cy="170" r="126" fill="none" stroke="#FF9AA8" stroke-opacity=".15" stroke-dasharray="2 6"/>
      <path d="M0 400L60 340L110 380L170 300L230 370L290 320L350 380L400 340V560H0Z" fill="#1A1F55"/>
      <path d="M0 450L70 400L140 440L210 380L280 440L340 410L400 450V560H0Z" fill="#10143F"/>
      <path d="M0 500L90 470L180 500L270 465L360 500L400 485V560H0Z" fill="#080A25"/>
      ${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 97) % 400}" cy="${(i * 53) % 260}" r="${i % 3 ? 1 : 1.6}" fill="#fff" opacity="${.25 + (i % 4) * .15}"/>`).join('')}
    </svg>`;
  }

  function html(d) {
    return `
    <div class="wrap">
      ${LORE.crumb(['设定集', '事件', d.name])}
      <section class="hero" aria-label="事件概要">
        <div class="portrait night" style="min-height:520px">
          ${d.image ? `<img class="art" style="object-fit:cover" src="${esc(d.image)}" alt="${esc(d.name)}">` : poster(d)}
          <div class="ghost" aria-hidden="true" style="color:rgba(255,200,210,.07)">${esc(d.ghost)}</div>
          <div class="ev-vert"><span>${esc(d.name)}</span><small>${esc(d.dateLabel)}</small></div>
          <div class="seal" aria-hidden="true">${esc(d.seal)}</div>
        </div>
        <div class="card">
          <div class="titleline">${LORE.tags(d.types, 'gold')}${esc(d.epithet)}</div>
          <h1 class="name">${esc(d.name)}</h1>
          <div class="kana">${esc(d.kana)}</div>
          <div class="chips">${LORE.rank(d.scale)}<span class="tag">影响度</span><span class="tag teal">${esc(d.status)}</span><span class="tag">持续 ${esc(d.span)}</span></div>
          <p class="quote">「${esc(d.quote)}」<small style="display:block;font-family:var(--font-body);font-size:12px;color:var(--muted)">${esc(d.quoteFrom)}</small></p>
          <ol class="steps">${d.summary.map(([k, v]) => `<li><b>${esc(k)}</b><p>${esc(v)}</p></li>`).join('')}</ol>
          ${LORE.facts(d.facts)}
        </div>
      </section>

      ${LORE.sec('tl', '经过', '按日期整理，转折点用红色标出', d.timeline.map(g => `
        <div class="day"><div class="dayh"><span class="tag accent">${esc(g.day)}</span></div>
          <ul class="evl">${g.items.map(i => `<li class="${i.major ? 'major' : ''}"><div class="t">${esc(i.time)}</div><div class="mk"></div>
            <div class="ec"><b>${esc(i.title)}</b>${i.major ? '<span class="tag accent">转折</span>' : ''}<p>${esc(i.desc)}</p>
            ${i.actors.length ? `<div class="chips" style="margin-top:8px">${i.actors.map(a => LORE.link(a)).join('')}</div>` : ''}</div></li>`).join('')}</ul></div>`).join(''))}

      ${LORE.sec('sides', '交战双方', '数字是当时的估计值', `
        <div class="vs">
          ${side(d.sides[0])}
          <div class="vsmark"><span>VS</span></div>
          ${side(d.sides[1])}
        </div>
        <div class="chips"><span style="color:var(--muted);font-size:13px;align-self:center">未直接参战</span>${LORE.tags(d.neutral)}</div>
        ${LORE.nums(d.numbers)}`)}

      ${LORE.sec('after', '影响', '', `<div class="grid g2">${d.aftermath.map(a => `
        <article class="mini"><header><div class="ico teal"><span>${esc(a.tag[0])}</span></div><div><h3>${esc(a.title)}</h3><div class="meta">${esc(a.tag)}</div></div><span style="margin-left:auto">${LORE.rank(a.sev)}</span></header>
        <div class="body"><p>${esc(a.desc)}</p></div></article>`).join('')}</div>`)}

      ${LORE.sec('rec', '史书与传说', '同一件事的两种说法', `
        <div class="duo">
          <div class="panel rec"><h3>${esc(d.official.title)}</h3><p class="sub">官方记录</p><p style="font-family:var(--font-display);font-size:16px;line-height:1.9">${esc(d.official.text)}</p></div>
          <div class="panel rec folk"><h3>${esc(d.folk.title)}</h3><p class="sub">口耳相传</p><p style="font-family:var(--font-display);font-size:16px;line-height:1.9">${esc(d.folk.text)}</p></div>
        </div>
        <details class="truth"><summary>揭晓真相（含剧透）</summary><p>${esc(d.truth)}</p></details>`)}

      ${LORE.sec('rel', '前因与后续', '', `
        <div class="chain"><div class="chips" style="margin:0;justify-content:flex-end">${d.before.map(x => LORE.link(x)).join('')}</div>
          <div class="cn"><span>前因</span><i></i></div><div class="here">${esc(d.name)}</div><div class="cn"><i></i><span>后续</span></div>
          <div class="chips" style="margin:0">${d.after.map(x => LORE.link(x)).join('')}</div></div>`)}
    </div>`;
  }
  function side(s) {
    return `<article class="side" style="--sc:${s.color}"><header><span class="tag" style="border-color:${s.color};color:${s.color}">${esc(s.role)}</span><h3>${esc(s.name)}</h3><div class="meta">指挥 ${esc(s.leader)}</div></header>
      <div class="kv" style="margin:10px 0">${s.strength.map(([k, v, m]) => `<span>${esc(k)}</span><div class="bar"><i style="width:${Math.round(v / (m || 100) * 100)}%;background:${s.color}"></i></div><b>${v.toLocaleString()}</b>`).join('')}</div>
      <div class="chips" style="margin-top:6px">${s.members.map(m => `<span class="tag">${esc(m)}</span>`).join('')}</div></article>`;
  }

  LORE.pages.event = { label: '事件', data: DATA, html, css: `
    .ev-vert{position:absolute;left:28px;top:30px;writing-mode:vertical-rl;display:flex;gap:14px;align-items:flex-start;color:#fff;z-index:1}
    .ev-vert span{font-family:var(--font-display);font-weight:900;font-size:56px;letter-spacing:.14em;line-height:1;text-shadow:0 4px 18px rgba(0,0,0,.5)}
    .ev-vert small{font-size:14px;letter-spacing:.2em;opacity:.85;padding-top:6px}
    .steps{list-style:none;padding:0;margin:22px 0 0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;counter-reset:s}
    .steps li{background:var(--surface-2);padding:12px 14px;position:relative}
    .steps li:not(:last-child)::after{content:"";position:absolute;right:-10px;top:50%;width:8px;height:8px;border-top:2px solid var(--accent);border-right:2px solid var(--accent);transform:translateY(-50%) rotate(45deg)}
    .steps b{color:var(--accent);font-family:var(--font-display);font-size:15px}
    .steps p{font-size:13px;line-height:1.6;margin-top:2px}
    .day{margin-bottom:26px}
    .dayh{margin-bottom:10px}
    .evl{list-style:none;padding:0;margin:0;position:relative}
    .evl::before{content:"";position:absolute;left:86px;top:6px;bottom:6px;width:2px;background:var(--line)}
    .evl li{display:grid;grid-template-columns:70px 30px minmax(0,1fr);padding:7px 0;align-items:start}
    .evl .t{text-align:right;color:var(--muted);font-size:13px;padding-top:12px}
    .evl .mk{width:10px;height:10px;background:var(--surface);border:2px solid var(--muted);border-radius:50%;margin:17px 0 0 11px;position:relative;z-index:1}
    .evl .major .mk{width:16px;height:16px;border-color:var(--accent);background:var(--accent);transform:rotate(45deg);border-radius:0;margin:14px 0 0 8px;box-shadow:0 0 0 5px color-mix(in srgb,var(--accent) 22%,transparent)}
    .evl .ec{background:var(--surface);border:1px solid var(--line);padding:12px 16px;min-width:0}
    .evl .major .ec{border-color:var(--accent);box-shadow:var(--shadow)}
    .evl .ec b{font-family:var(--font-display);font-size:17px;margin-right:8px}
    .evl .ec p{color:var(--muted);font-size:14px;margin-top:2px}
    .vs{display:grid;grid-template-columns:minmax(0,1fr) 64px minmax(0,1fr);gap:0;align-items:stretch;margin-bottom:16px}
    .side{background:var(--surface);border:1px solid var(--line);border-top:4px solid var(--sc);padding:18px 20px;box-shadow:var(--shadow);min-width:0}
    .side h3{font-family:var(--font-display);font-weight:900;font-size:22px;margin-top:6px}
    .side .meta{font-size:12px;color:var(--muted)}
    .vsmark{display:grid;place-content:center}
    .vsmark span{position:relative;width:46px;height:46px;color:var(--bg);display:grid;place-content:center;font-family:var(--font-display);font-weight:900;font-size:15px;z-index:0}
    .vsmark span::before{content:"";position:absolute;inset:3px;transform:rotate(45deg);background:var(--ink);z-index:-1}
    .rec{background:repeating-linear-gradient(180deg,transparent 0 31px,color-mix(in srgb,var(--line) 70%,transparent) 31px 32px),var(--surface)}
    .rec.folk{border-style:dashed;border-color:var(--teal)}
    .truth{margin-top:16px;background:var(--surface);border:1px solid var(--line);padding:14px 20px}
    .truth summary{cursor:pointer;font-weight:700;color:var(--accent)}
    .truth p{margin-top:10px;font-family:var(--font-display);font-size:16px;line-height:1.9}
    .chain{display:grid;grid-template-columns:minmax(0,1fr) auto auto auto minmax(0,1fr);gap:14px;align-items:center}
    .chain .here{background:var(--ink);color:var(--bg);padding:8px 18px;font-family:var(--font-display);font-weight:900;font-size:18px}
    .chain .cn{display:flex;align-items:center;gap:6px;color:var(--muted);font-size:13px}
    .chain .cn i{width:28px;height:2px;background:var(--accent);position:relative}
    @media (max-width:760px){
      .steps{grid-template-columns:minmax(0,1fr)}.steps li:not(:last-child)::after{display:none}
      .vs{grid-template-columns:minmax(0,1fr)}.vsmark{padding:12px 0}
      .chain{grid-template-columns:minmax(0,1fr)}.chain .chips{justify-content:flex-start!important}.chain .cn i{display:none}
      .evl::before{left:66px}.evl li{grid-template-columns:50px 30px minmax(0,1fr)}
    }
  ` };
})(window.LORE);
