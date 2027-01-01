/** Shared character attribute badge. The profile's effect key is the single source of truth. */
import { parseRank } from './codex-rank-system.mjs';
import { getCharacterEffect, elementPresets, type CharacterElement } from './codex-character-effects';
import { getCharacterRevealScript } from './codex-character-reveals';

/** This markup is shared by character portraits and equipment. Never emit a bare attribute SVG. */
export function getCharacterBadgeMarkup(key: CharacterElement, variant: 'character'|'equipment' = 'character') {
  const preset = elementPresets[key];
  const label = key === 'none' ? '无属性' : preset.label + '属性';
  const palette = preset.palette.map((color,i)=>'--fx-'+(i+1)+':'+color).join(';');
  const variantClass = variant === 'equipment' ? ' equipment-attribute' : '';
  return `<div class="profile-attribute${variantClass}" data-element="${key}" style="${palette}"><div class="profile-orb"><div class="profile-orb-fx-mask" aria-hidden="true"><div class="profile-orb-fx-source"><div class="codex-element-fx profile-badge-fx" data-effect="${key}" data-effect-status="ready" data-renderer="css" style="${palette}"><span class="fx-fallback"></span><canvas></canvas></div></div></div><span class="profile-fallback-particles" aria-hidden="true"><i></i><i></i><i></i><i></i>${key === 'none' ? '<i></i><i></i><i></i><i></i>' : ''}</span><img src="/codex/attribute-icons/${key}.svg" alt="" width="96" height="96" /></div><strong class="profile-attribute-label">${label}</strong></div>`;
}

/** Compact psychic ornaments: the shared renderer supplies the animated field;
 * edge eyes and tapered bioluminescent tendrils remain legible on tiny plaques,
 * including when WebGL2 falls back to CSS. Not part of the full portrait effect. */
const psychicRankOrnament = `<svg class="codex-psychic-rank-ornament" viewBox="0 0 152 60" preserveAspectRatio="none" aria-hidden="true" focusable="false">
  <g class="psychic-rank-tendril psychic-tendril-top">
    <path d="M105 16 C111 7 118 2 128 5 C143 9 148 1 143 1 C154 1 154 17 138 18 C125 18 122 9 116 14 L111 21Z" fill="#7136a6" stroke="#b88bfa" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M111 16 Q124 5 134 12 Q144 15 149 8" stroke="#c99bff" stroke-width="1.25" fill="none" stroke-linecap="round" opacity=".9"/>
    <path d="M116 13 Q123 9 129 12" stroke="#76ebc9" stroke-width="1" fill="none" stroke-linecap="round"/>
    <circle cx="120" cy="11" r="1.4" fill="#b9ffe7"/><circle cx="125" cy="10.8" r="1.2" fill="#5ff6c7"/>
  </g>
  <g class="psychic-rank-tendril psychic-tendril-bottom">
    <path d="M31 45 C25 49 16 58 8 53 C-1 47 1 41 8 40 C2 49 10 51 16 47 C21 43 24 38 31 40Z" fill="#5e318e" stroke="#b88bfa" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M28 43 Q20 48 13 50 Q6 53 5 44" stroke="#d4b0ff" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    <ellipse cx="23" cy="46" rx="1.9" ry="1.4" fill="#5de8bf"/><ellipse cx="18" cy="49" rx="1.5" ry="1.1" fill="#97f3d7"/><ellipse cx="12" cy="51" rx="1.1" ry=".85" fill="#c7ffe8"/>
  </g>
  <g class="psychic-rank-eye psychic-eye-top">
    <path d="M6 14 Q19 0 33 14 Q19 27 6 14Z" fill="#382057" stroke="#cf9dff" stroke-width="1.35"/>
    <path d="M9 14 Q19 6 30 14 Q19 23 9 14Z" fill="#c8f8d4"/>
    <ellipse class="psychic-rank-iris" cx="19.5" cy="14" rx="5.8" ry="7.2" fill="#34bfa8" stroke="#6a41a0" stroke-width="1"/>
    <path d="M19.5 7.7 Q23 14 19.5 20.3 Q16 14 19.5 7.7Z" fill="#231335"/><ellipse cx="17.7" cy="11.1" rx="1.25" ry="1.05" fill="#fff"/>
  </g>
  <g class="psychic-rank-eye psychic-eye-bottom">
    <path d="M116 48 Q127 36 138 48 Q127 60 116 48Z" fill="#382057" stroke="#c58bff" stroke-width="1.3"/>
    <path d="M119 48 Q127 41 135 48 Q127 56 119 48Z" fill="#c8f8d4"/>
    <ellipse class="psychic-rank-iris" cx="127" cy="48" rx="4.5" ry="5.8" fill="#41d1ac" stroke="#7449a9" stroke-width=".85"/>
    <path d="M127 43 Q129.6 48 127 53 Q124.4 48 127 43Z" fill="#231335"/><circle cx="125.3" cy="45.4" r="1" fill="#fff"/>
  </g>
</svg>`;

/** Special ranks may reuse a genuine attribute renderer, without an attribute icon. */
export function getRankFxMarkup(rank: string, effect?: CharacterElement) {
  // EX∞ is a tier, not an element. Never infer an element from the tier, item, or holder.
  if (parseRank(rank).base !== 'EX∞' || !effect || !Object.prototype.hasOwnProperty.call(elementPresets,effect)) return '';
  const palette = elementPresets[effect].palette.map((color,i)=>'--fx-'+(i+1)+':'+color).join(';');
  const variant = effect === 'dark' ? ' codex-rank-dark-source' : effect === 'psychic' ? ' codex-rank-psychic-source' : '';
  return `<span class="codex-rank-fx-source${variant}" aria-hidden="true"><span class="codex-element-fx profile-badge-fx" data-effect="${effect}" data-effect-status="ready" data-renderer="css" style="${palette}"><span class="fx-fallback"></span><canvas></canvas></span></span>${effect === 'psychic' ? psychicRankOrnament : ''}`;
}

export function getCharacterBadge(key: CharacterElement, autoMount = true) {
  // One shared renderer program for every small orb; each layer gets its own
  // uniforms and visibility/reduced-motion lifecycle. The portrait stays independent.
  const script = getCharacterEffect(key).script
    .replace(getCharacterRevealScript(), '')
    .replace('(() => {', "window.mountCodexAttributeBadges = (root = document, registerCleanup) => { root.querySelectorAll('.profile-badge-fx').forEach(layer => {")
    .replace("  if (!layer) return;", "  if (!layer || layer.dataset.badgeMounted) return; layer.dataset.badgeMounted = 'true'; const events = new AbortController(); const signal = events.signal;")
    .replace("document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else wake();});", "document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else wake();},{signal});")
    .replace("window.addEventListener('pointermove',move,{passive:true});", "window.addEventListener('pointermove',move,{passive:true,signal});")
    .replace("reduce.addEventListener?.('change',()=>{stop();wake();});dark.addEventListener?.('change',wake);", "reduce.addEventListener?.('change',()=>{stop();wake();},{signal});dark.addEventListener?.('change',wake,{signal});")
    .replace("canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;stop();fallback('context lost');});", "canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;stop();fallback('context lost');},{signal});")
    .replace("canvas.addEventListener('webglcontextrestored',init);", "canvas.addEventListener('webglcontextrestored',init,{signal});")
    .replace(/  window\.addEventListener\('pagehide',e=>\{[^\n]*\n/, "  const dispose = () => { if(disposed)return; disposed=true;stop();observer?.disconnect();resize?.disconnect();themeObserver.disconnect();events.abort();if(gl&&!lost){if(buffer)gl.deleteBuffer(buffer);if(program)gl.deleteProgram(program);}delete layer.dataset.badgeMounted; };\n  registerCleanup?.(dispose); window.addEventListener('pagehide',e=>{stop();if(!e.persisted)dispose();},{signal});\n")
    .replace("window.addEventListener('pageshow',wake);", "window.addEventListener('pageshow',wake,{signal});")
    .replace("  const layer = document.querySelector('.codex-element-fx');\n", '')
    .replaceAll('float dFrame = sdGemFrame(rel, halfFrame, 44.0, 0.0);',
      'float dFrame = length(rel) - min(halfFrame.x,halfFrame.y)*0.91;')
    .replace(/\}\)\(\);\s*$/, '}); };' + (autoMount ? 'window.mountCodexAttributeBadges();' : ''));
  return { badge: getCharacterBadgeMarkup(key), script };
}

export function applyCharacterBadgeLayout(body: string, badge: string) {
  const identity = '<div class="profile-identity"><div class="profile-identity-name"><h1 class="name" id="cname"></h1><div class="kana" id="ckana"></div></div>'+badge+'</div>';
  return body.replace('<div class="wrap">','<div class="wrap profile-wrap">')
    .replace('<div class="portrait-wrap"','<div class="profile-portrait-col"><div class="portrait-wrap"')
    .replace('<div class="card">','</div><div class="card">')
    .replace(/<h1 class="name" id="cname"><\/h1>\s*<div class="kana" id="ckana"><\/div>/,identity);
}
