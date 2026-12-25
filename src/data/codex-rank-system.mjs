/** Rank and observation state are separate. Legacy authored labels remain valid. */
export function parseRank(value) {
  const raw=String(value??'').trim();
  const transcendent=/超越[！!]?\s*$/u.test(raw);
  const base=(transcendent?raw.replace(/\s*超越[！!]?\s*$/u,''):raw)
    .replace(/^EX\s*(?:♾\uFE0F?|∞|无限)$/u,'EX∞')
    .replace(/^EX[-–—]\s*未知$/u,'EX—未知');
  return {base,transcendent,label:base+(transcendent?'超越！':''),
    observation:transcendent?'超规格：无法观测、无法测量':''};
}
export function rankPresentation(value, effect, effects={}) {
  const r=parseRank(value);
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const key=r.base==='EX∞'&&effect&&Object.prototype.hasOwnProperty.call(effects,effect)&&effects[effect]?effect:'';
  const fx=key?effects[key]:'';
  const variant=r.transcendent?(r.base==='EX∞'?'sweep':'particles'):'';
  const attrs='data-rank="'+esc(r.base)+'"'+(key?' data-rank-effect="'+esc(key)+'"':'')+
    (r.transcendent?' data-rank-transcendent="true" data-rank-observation="'+esc(r.observation)+'"':'');
  const overlay=variant==='sweep'?'<span class="rank-transcendent-sweep" aria-hidden="true"></span>':
    variant==='particles'?'<span class="rank-transcendent-particles" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>':'';
  const content=fx+overlay+(fx||variant?'<span class="rank-fx-text">'+esc(r.label)+'</span>':esc(r.label));
  return {...r,attrs,content,key,variant};
}
// Both the character and artifact pipelines embed the identical pure renderer.
export const rankSystemScript='const parseRank = '+parseRank.toString()+';\nconst rankPresentation = '+rankPresentation.toString()+';\n';
