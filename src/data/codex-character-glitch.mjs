// Zalgo is authored data, not a font dependency: abnormal clusters are drawn on
// normal glyphs in three RGB layers. Source strings are never modified.
// Two characters fighting for one cell:  ⟦主字|备用字⟧  (paired position by position)
// or glitchMarkup(text, {"死":"生"}) for abnormal (Zalgo) glyphs.
export function glitchMarkup(value, alternates) {
  const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const MARK = /[\u0300-\u036f\u0483-\u0489]/g;
  const split = s => s.match(/[^\u0300-\u036f\u0483-\u0489][\u0300-\u036f\u0483-\u0489]*|[\u0300-\u036f\u0483-\u0489]+/gu)||[];
  // math alphanumerics (𝟘 etc.) are missing from some phone fonts
  const safe = c => /[\u{1D400}-\u{1D7FF}]/u.test(c) ? c.normalize('NFKC') : c;
  const bare = p => (p.match(MARK)||[]).length<3 ? p : p.replace(MARK,'');
  let n = 0;
  const glyph = (base, alt, heavy) => {
    const h = Math.imul(++n, 2654435761)>>>0;
    const data = ' data-a="'+esc(safe(base))+'" data-b="'+esc(safe(alt))+'"';
    const layer = c => '<span class="gx-l gx-'+c+'"'+data+' aria-hidden="true"></span>';
    return '<span class="codex-glitch-glyph'+(heavy?' is-heavy':'')+(base===alt?' is-echo':'')+
      '" style="--t:'+(2.3+(h%130)/100).toFixed(2)+'s;--o:-'+((h>>>8)%2000/1000).toFixed(2)+'s">'+
      '<span class="gx-base">'+esc(safe(base))+'</span>'+layer('r')+layer('g')+layer('b')+'</span>';
  };
  const plain = text => split(text).map(part=>{
    const count=(part.match(MARK)||[]).length;
    if(count<3) return esc(part);
    const base=part.replace(MARK,'');
    if(!base.trim()) return '<span class="codex-glitch-gap" aria-hidden="true"></span>';
    const alt = alternates && Object.prototype.hasOwnProperty.call(alternates,base) ? String(alternates[base]) : base;
    return glyph(base, alt, count>15);
  }).join('');
  const source = String(value), pair = /⟦([^⟦⟧|]+)\|([^⟦⟧|]+)⟧/g;
  let out = '', last = 0, m;
  while((m = pair.exec(source))) {
    out += plain(source.slice(last, m.index));
    const a = split(m[1]), b = split(m[2]);
    for(let i=0;i<Math.max(a.length,b.length);i++) {
      const x = bare(a[i] ?? '\u3000'), y = bare(b[i] ?? '\u3000');
      out += glyph(x, y, (a[i]?.match(MARK)||[]).length>15);
    }
    last = pair.lastIndex;
  }
  return out + plain(source.slice(last));
}
export const glitchCss = `
.codex-glitch-glyph{position:relative;display:inline-block;isolation:isolate;line-height:inherit;text-indent:0;white-space:pre;--dx:.07em}
.codex-glitch-glyph.is-heavy{--dx:.12em}
.codex-glitch-glyph .gx-base{color:transparent;-webkit-text-fill-color:transparent;text-shadow:none}
.codex-glitch-glyph .gx-l{position:absolute;inset:0;pointer-events:none;mix-blend-mode:var(--gx-blend,multiply);animation:gx-shake var(--t) steps(1,end) var(--o) infinite}
.codex-glitch-glyph .gx-r{color:var(--gx-red,#ff1f3d);--x:calc(var(--dx)*-1);--y:-.02em}
.codex-glitch-glyph .gx-g{color:var(--gx-green,#00d447);--x:0em;--y:.04em;animation-delay:calc(var(--o) - .07s)}
.codex-glitch-glyph .gx-b{color:var(--gx-blue,#1f55ff);--x:var(--dx);--y:-.01em;animation-delay:calc(var(--o) - .15s)}
.codex-glitch-glyph .gx-l::before,.codex-glitch-glyph .gx-l::after{position:absolute;left:50%;top:0;transform:translateX(-50%);white-space:pre;-webkit-text-fill-color:currentColor;animation:var(--t) steps(1,end) infinite;animation-delay:inherit}
.codex-glitch-glyph .gx-l::before{content:attr(data-a);content:attr(data-a) / "";clip-path:inset(-20% -60% 48%);animation-name:gx-a}
.codex-glitch-glyph .gx-l::after{content:attr(data-b);content:attr(data-b) / "";clip-path:inset(52% -60% -20%);animation-name:gx-b}
.codex-glitch-glyph.is-echo .gx-l::after{margin-left:.06em;margin-top:-.03em}
@keyframes gx-shake{0%{transform:translate(calc(var(--x)*-1.8),calc(var(--y)*-2)) skewX(0deg)}7%{transform:translate(calc(var(--x)*0.4),calc(var(--y)*1.5)) skewX(22deg)}14%{transform:translate(calc(var(--x)*1),calc(var(--y)*0)) skewX(11deg)}21%{transform:translate(calc(var(--x)*1),calc(var(--y)*-1)) skewX(0deg)}29%{transform:translate(calc(var(--x)*1),calc(var(--y)*-1)) skewX(0deg)}36%{transform:translate(calc(var(--x)*1),calc(var(--y)*0)) skewX(-16deg)}43%{transform:translate(calc(var(--x)*0.4),calc(var(--y)*1)) skewX(0deg)}50%{transform:translate(calc(var(--x)*0.4),calc(var(--y)*-2)) skewX(22deg)}57%{transform:translate(calc(var(--x)*1),calc(var(--y)*1.5)) skewX(0deg)}64%{transform:translate(calc(var(--x)*1),calc(var(--y)*-2)) skewX(0deg)}71%{transform:translate(calc(var(--x)*-1.8),calc(var(--y)*-2)) skewX(22deg)}79%{transform:translate(calc(var(--x)*1),calc(var(--y)*1)) skewX(0deg)}86%{transform:translate(calc(var(--x)*-1.8),calc(var(--y)*1.5)) skewX(22deg)}93%{transform:translate(calc(var(--x)*1),calc(var(--y)*0)) skewX(22deg)}}
@keyframes gx-a{0%{clip-path:polygon(-60% -20%,160% -20%,160% 47%,-60% 47%,-60% -20%,-60% 68%,160% 68%,160% 82%,-60% 82%,-60% 68%);transform:translateX(-50%)}7%{clip-path:polygon(-60% 19%,160% 19%,160% 47%,-60% 47%,-60% 19%);transform:translateX(-50%)}14%{clip-path:polygon(-60% -20%,160% -20%,160% 54%,-60% 54%,-60% -20%,-60% 75%,160% 75%,160% 82%,-60% 82%,-60% 75%);transform:translateX(-74%)}21%{clip-path:polygon(-60% 19%,160% 19%,160% 40%,-60% 40%,-60% 19%,-60% 75%,160% 75%,160% 89%,-60% 89%,-60% 75%);transform:translateX(-74%)}29%{clip-path:polygon(-60% -20%,160% -20%,160% 47%,-60% 47%,-60% -20%,-60% 61%,160% 61%,160% 89%,-60% 89%,-60% 61%);transform:translateX(-62%)}36%{clip-path:polygon(-60% 12%,160% 12%,160% 40%,-60% 40%,-60% 12%,-60% 47%,160% 47%,160% 89%,-60% 89%,-60% 47%);transform:translateX(-30%)}43%{clip-path:polygon(-60% -20%,160% -20%,160% 54%,-60% 54%,-60% -20%,-60% 89%,160% 89%,160% 120%,-60% 120%,-60% 89%);transform:translateX(-62%)}50%{clip-path:polygon(-60% 19%,160% 19%,160% 26%,-60% 26%,-60% 19%,-60% 47%,160% 47%,160% 61%,-60% 61%,-60% 47%);transform:translateX(-50%)}57%{clip-path:polygon(-60% -20%,160% -20%,160% 26%,-60% 26%,-60% -20%,-60% 40%,160% 40%,160% 54%,-60% 54%,-60% 40%);transform:translateX(-41%)}64%{clip-path:polygon(-60% 12%,160% 12%,160% 19%,-60% 19%,-60% 12%,-60% 40%,160% 40%,160% 61%,-60% 61%,-60% 40%);transform:translateX(-50%) scaleX(-1)}71%{clip-path:polygon(-60% -20%,160% -20%,160% 12%,-60% 12%,-60% -20%,-60% 19%,160% 19%,160% 75%,-60% 75%,-60% 19%);transform:translateX(-50%)}79%{clip-path:polygon(-60% 47%,160% 47%,160% 61%,-60% 61%,-60% 47%,-60% 68%,160% 68%,160% 82%,-60% 82%,-60% 68%);transform:translateX(-62%)}86%{clip-path:polygon(-60% -20%,160% -20%,160% 12%,-60% 12%,-60% -20%,-60% 47%,160% 47%,160% 61%,-60% 61%,-60% 47%,-60% 82%,160% 82%,160% 120%,-60% 120%,-60% 82%);transform:translateX(-50%)}93%{clip-path:polygon(-60% 61%,160% 61%,160% 82%,-60% 82%,-60% 61%);transform:translateX(-74%)}}
@keyframes gx-b{0%{clip-path:polygon(-60% 47%,160% 47%,160% 68%,-60% 68%,-60% 47%,-60% 82%,160% 82%,160% 120%,-60% 120%,-60% 82%);transform:translateX(-50%)}7%{clip-path:polygon(-60% -20%,160% -20%,160% 19%,-60% 19%,-60% -20%,-60% 47%,160% 47%,160% 120%,-60% 120%,-60% 47%);transform:translateX(-50%)}14%{clip-path:polygon(-60% 54%,160% 54%,160% 75%,-60% 75%,-60% 54%,-60% 82%,160% 82%,160% 120%,-60% 120%,-60% 82%);transform:translateX(-70%)}21%{clip-path:polygon(-60% -20%,160% -20%,160% 19%,-60% 19%,-60% -20%,-60% 40%,160% 40%,160% 75%,-60% 75%,-60% 40%,-60% 89%,160% 89%,160% 120%,-60% 120%,-60% 89%);transform:translateX(-50%)}29%{clip-path:polygon(-60% 47%,160% 47%,160% 61%,-60% 61%,-60% 47%,-60% 89%,160% 89%,160% 120%,-60% 120%,-60% 89%);transform:translateX(-25%) scaleY(-1)}36%{clip-path:polygon(-60% -20%,160% -20%,160% 12%,-60% 12%,-60% -20%,-60% 40%,160% 40%,160% 47%,-60% 47%,-60% 40%,-60% 89%,160% 89%,160% 120%,-60% 120%,-60% 89%);transform:translateX(-37%)}43%{clip-path:polygon(-60% 54%,160% 54%,160% 89%,-60% 89%,-60% 54%);transform:translateX(-70%)}50%{clip-path:polygon(-60% -20%,160% -20%,160% 19%,-60% 19%,-60% -20%,-60% 26%,160% 26%,160% 47%,-60% 47%,-60% 26%,-60% 61%,160% 61%,160% 120%,-60% 120%,-60% 61%);transform:translateX(-37%)}57%{clip-path:polygon(-60% 26%,160% 26%,160% 40%,-60% 40%,-60% 26%,-60% 54%,160% 54%,160% 120%,-60% 120%,-60% 54%);transform:translateX(-50%)}64%{clip-path:polygon(-60% -20%,160% -20%,160% 12%,-60% 12%,-60% -20%,-60% 19%,160% 19%,160% 40%,-60% 40%,-60% 19%,-60% 61%,160% 61%,160% 120%,-60% 120%,-60% 61%);transform:translateX(-50%)}71%{clip-path:polygon(-60% 12%,160% 12%,160% 19%,-60% 19%,-60% 12%,-60% 75%,160% 75%,160% 120%,-60% 120%,-60% 75%);transform:translateX(-25%)}79%{clip-path:polygon(-60% -20%,160% -20%,160% 47%,-60% 47%,-60% -20%,-60% 61%,160% 61%,160% 68%,-60% 68%,-60% 61%,-60% 82%,160% 82%,160% 120%,-60% 120%,-60% 82%);transform:translateX(-50%)}86%{clip-path:polygon(-60% 12%,160% 12%,160% 47%,-60% 47%,-60% 12%,-60% 61%,160% 61%,160% 82%,-60% 82%,-60% 61%);transform:translateX(-70%)}93%{clip-path:polygon(-60% -20%,160% -20%,160% 61%,-60% 61%,-60% -20%,-60% 82%,160% 82%,160% 120%,-60% 120%,-60% 82%);transform:translateX(-25%)}}
.codex-glitch-gap{display:inline-block;width:.7em;height:.68em;vertical-align:middle;background:linear-gradient(90deg,#ff1f3d 0 35%,transparent 35% 56%,#1f55ff 56% 80%,transparent 80%) 0 20%/100% 2px no-repeat,linear-gradient(90deg,transparent 0 24%,#00d447 24% 68%,transparent 68%) 0 76%/100% 2px no-repeat;opacity:.7}
@media (prefers-reduced-motion:reduce){.codex-glitch-glyph .gx-l,.codex-glitch-glyph .gx-l::before,.codex-glitch-glyph .gx-l::after{animation:none}.codex-glitch-glyph .gx-l{transform:translate(calc(var(--x)*.6),var(--y))}}

:root[data-theme=dark]{--gx-blend:screen}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]){--gx-blend:screen}}
:root[data-theme=light]{--gx-blend:multiply}
[data-glitch-visible="false"] .gx-l,[data-glitch-visible="false"] .gx-l::before,[data-glitch-visible="false"] .gx-l::after{animation-play-state:paused}
@supports not ((clip-path:inset(0)) and (mix-blend-mode:multiply)){
  .codex-glitch-glyph .gx-base{color:inherit;-webkit-text-fill-color:currentColor;text-shadow:.045em 0 #a35572,-.045em 0 #558baf}
  .codex-glitch-glyph .gx-l{display:none}
}
@media (prefers-reduced-motion:reduce),(forced-colors:active){
  .codex-glitch-glyph .gx-base{color:inherit;-webkit-text-fill-color:currentColor;text-shadow:none}
  .codex-glitch-glyph .gx-l{display:none}
}
.codex-alternate-name{display:block;font-family:var(--font-display);font-size:clamp(17px,3.4vw,26px);font-weight:600;line-height:1.5;margin-top:8px;letter-spacing:.035em;overflow-wrap:anywhere;color:var(--muted)}
`;
