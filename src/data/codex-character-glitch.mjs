// Zalgo is authored data, not a font dependency. Translate only abnormal clusters
// into bounded decorations on normal glyphs, keeping normal accents intact.
export function glitchMarkup(value) {
  const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const parts = String(value).match(/[^\u0300-\u036f\u0483-\u0489][\u0300-\u036f\u0483-\u0489]*|[\u0300-\u036f\u0483-\u0489]+/gu)||[];
  return parts.map((part,i)=>{
    const marks=part.match(/[\u0300-\u036f\u0483-\u0489]/g)||[];
    if(marks.length<3) return esc(part);
    const base=part.replace(/[\u0300-\u036f\u0483-\u0489]/g,'');
    if(!base.trim()) return '<span class="codex-glitch-gap" aria-hidden="true"></span>';
    return '<span class="codex-glitch-glyph'+(marks.length>15?' is-heavy':'')+' g'+(i%3)+'">'+esc(base)+'</span>';
  }).join('');
}
export const glitchCss = `
.codex-glitch-glyph{position:relative;display:inline-block;isolation:isolate;text-shadow:.055em -.025em rgba(194,59,95,.54),-.05em .04em rgba(39,146,172,.66);line-height:inherit}
.codex-glitch-glyph::before,.codex-glitch-glyph::after{content:"";position:absolute;pointer-events:none;z-index:-1;inset:.08em -.09em;opacity:.68;background:linear-gradient(90deg,transparent 0 10%,currentColor 10% 33%,transparent 33% 62%,#6096aa 62% 85%,transparent 85%) 0 14%/100% .045em no-repeat,linear-gradient(90deg,currentColor 0 28%,transparent 28% 70%,currentColor 70% 92%,transparent 92%) 0 86%/100% .055em no-repeat}
.codex-glitch-glyph::after{z-index:1;opacity:.45;background:linear-gradient(90deg,transparent 0 38%,currentColor 38% 58%,transparent 58% 89%,#6096aa 89%) 0 46%/100% .045em no-repeat}
.codex-glitch-glyph.is-heavy::before{inset:-.08em -.16em;opacity:.8;background:linear-gradient(90deg,transparent 12%,currentColor 12% 44%,transparent 44% 68%,#6096aa 68% 91%,transparent 91%) 0 8%/100% .045em no-repeat,linear-gradient(90deg,currentColor 0 24%,transparent 24% 60%,currentColor 60% 92%,transparent 92%) 0 94%/100% .055em no-repeat,linear-gradient(90deg,transparent 0 45%,currentColor 45% 71%,transparent 71%) 0 26%/100% .04em no-repeat}
.codex-glitch-glyph.g1::before{transform:translateX(.06em) skewX(13deg)}.codex-glitch-glyph.g2::after{transform:translateY(.12em) skewX(-10deg)}
.codex-glitch-gap{display:inline-block;width:.7em;height:.68em;vertical-align:middle;background:linear-gradient(90deg,currentColor 0 35%,transparent 35% 56%,currentColor 56% 80%,transparent 80%) 0 20%/100% 1px no-repeat,linear-gradient(90deg,transparent 0 24%,currentColor 24% 68%,transparent 68%) 0 76%/100% 2px no-repeat;opacity:.5}
.codex-alternate-name{display:block;font-family:var(--font-display);font-size:clamp(17px,3.4vw,26px);font-weight:600;line-height:1.5;margin-top:8px;letter-spacing:.035em;overflow-wrap:anywhere;color:var(--muted)}
`;
