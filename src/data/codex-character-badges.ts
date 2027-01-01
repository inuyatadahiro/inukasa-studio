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

/** Special ranks may reuse a genuine attribute renderer, without an attribute icon. */
export function getRankFxMarkup(rank: string, effect?: CharacterElement) {
  // EX∞ is a tier, not an element. Never infer an element from the tier, item, or holder.
  if (parseRank(rank).base !== 'EX∞' || !effect || !Object.prototype.hasOwnProperty.call(elementPresets,effect)) return '';
  const palette = elementPresets[effect].palette.map((color,i)=>'--fx-'+(i+1)+':'+color).join(';');
  const variant = effect === 'dark' ? ' codex-rank-dark-source' : effect === 'psychic' ? ' codex-rank-psychic-source' : '';
  return `<span class="codex-rank-fx-source${variant}" aria-hidden="true"><span class="codex-element-fx profile-badge-fx" data-effect="${effect}" data-effect-status="ready" data-renderer="css" style="${palette}"><span class="fx-fallback"></span><canvas></canvas></span></span>`;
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
    .replace('mode = p.mode;', "mode = p.mode === 11 && layer.closest('.codex-rank-psychic-source') ? 11.25 : p.mode;")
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
