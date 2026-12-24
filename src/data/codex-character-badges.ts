/** Shared character attribute badge. The profile's effect key is the single source of truth. */
import { getCharacterEffect, elementPresets, type CharacterElement } from './codex-character-effects';
import { getCharacterRevealScript } from './codex-character-reveals';

export function getCharacterBadge(key: CharacterElement) {
  const preset = elementPresets[key];
  const label = key === 'none' ? '无属性' : preset.label + '属性';
  const palette = preset.palette.map((color,i)=>'--fx-'+(i+1)+':'+color).join(';');
  // A second instance of the V6 backlight alone; circular signed-distance field
  // replaces the two-cut portrait frame geometry. The portrait reveal stays untouched.
  const script = getCharacterEffect(key).script
    .replace(getCharacterRevealScript(), '')
    .replace("document.querySelector('.codex-element-fx')", "document.querySelector('.profile-badge-fx')")
    .replaceAll('float dFrame = sdGemFrame(rel, halfFrame, 44.0, 0.0);',
      'float dFrame = length(rel) - min(halfFrame.x,halfFrame.y)*0.91;');
  const badge = `<div class="profile-attribute" data-element="${key}" style="${palette}"><div class="profile-orb"><div class="profile-orb-fx-mask" aria-hidden="true"><div class="profile-orb-fx-source"><div class="codex-element-fx profile-badge-fx" data-effect="${key}" data-effect-status="ready" data-renderer="css" style="${palette}"><span class="fx-fallback"></span><canvas></canvas></div></div></div><span class="profile-fallback-particles" aria-hidden="true"><i></i><i></i><i></i><i></i></span><img src="/codex/attribute-icons/${key}.svg" alt="" width="96" height="96" /></div><strong class="profile-attribute-label">${label}</strong></div>`;
  return { badge, script };
}

export function applyCharacterBadgeLayout(body: string, badge: string) {
  const identity = '<div class="profile-identity"><div class="profile-identity-name"><h1 class="name" id="cname"></h1><div class="kana" id="ckana"></div></div>'+badge+'</div>';
  return body.replace('<div class="wrap">','<div class="wrap profile-wrap">')
    .replace('<div class="portrait-wrap"','<div class="profile-portrait-col"><div class="portrait-wrap"')
    .replace('<div class="card">','</div><div class="card">')
    .replace(/<h1 class="name" id="cname"><\/h1>\s*<div class="kana" id="ckana"><\/div>/,identity);
}
