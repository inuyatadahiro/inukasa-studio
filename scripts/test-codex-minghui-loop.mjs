import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext, Script} from 'node:vm';
// Execute the actual main-site reveal lifecycle with deterministic time and injected
// renderer success/failure. GPU rendering itself is covered by the existing preview tests.
const source=readFileSync('src/data/codex-character-reveals.ts','utf8');
const raw=JSON.parse(source.match(/const revealSource = ("(?:\\.|[^"\\])*");/)[1]);
const lifecycle=raw.slice(raw.indexOf('  // 明晦的效果形态'),raw.lastIndexOf('})();'));
function make({key='minghui',preview=false,images=false,fail=false,reduce=false}={}){
 let now=0,seq=0,io;
 const timers=new Map(),frames=new Map(),starts=[],events={window:{},document:{},reduce:{}};
 const add=(map,type,cb)=>{const id=++seq;map.set(id,{type,cb});return id};
 const listener=(target)=>({addEventListener:(type,cb)=>target[type]=cb});
 const image=(src,hidden)=>({complete:true,naturalWidth:120,hidden,getAttribute:()=>src});
 const primary=images?image('primary',false):null,secondary=images?image('secondary',true):null;
 const classes=()=>{const set=new Set();return {add:v=>set.add(v),remove:v=>set.delete(v),contains:v=>set.has(v)}};
 const fxLayer={dataset:{}},layer={dataset:{effect:key},classList:classes()};
 const host={dataset:{},style:{},clientWidth:500,clientHeight:600,hasAttribute:()=>preview,
  querySelector:s=>s==='.codex-element-fx'?fxLayer:s.includes('="ming"')?primary:s.includes('="hui"')?secondary:s.includes('img:not')?(primary?.hidden?secondary:primary):null,
  querySelectorAll:()=>[],dispatchEvent:()=>{},...listener({})};
 const canvas=()=>({classList:classes(),...listener({})});
 const doc={hidden:false,...listener(events.document)},win=listener(events.window),motion={matches:reduce,...listener(events.reduce)};
 const fx={has:k=>['minghui','wind'].includes(k),start:(k,dpr,o)=>{starts.push([k,o.form,o.flow]);return !fail},draw:()=>!fail,clear:()=>{},dispose:()=>{},lost:()=>{}};
 const ctx={host,layer,fx,rCanvas:canvas(),gCanvas:canvas(),document:doc,window:win,reduce:motion,
 performance:{now:()=>now},innerWidth:390,devicePixelRatio:1,clearPsychicCover:()=>{},clearSlashSparks:()=>{},
 CustomEvent:class{},IntersectionObserver:class{constructor(cb){io=cb}observe(){}disconnect(){}},
 setTimeout:(cb,ms)=>{assert.equal(ms,4500);return add(timers,'timer',cb)},clearTimeout:i=>timers.delete(i),
 requestAnimationFrame:cb=>add(frames,'frame',cb),cancelAnimationFrame:i=>frames.delete(i)};
 runInNewContext('(function(){let key='+JSON.stringify(key)+',raf=0,started=0,kind="",visible=false,played=false,gl=null;const presets={minghui:{duration:2.75},wind:{duration:1.55}};'+lifecycle+'})()',ctx);
 const view=v=>io([{isIntersecting:v}]);
 const runTimer=()=>{assert.equal(timers.size,1);const [id,{cb}]=timers.entries().next().value;timers.delete(id);now+=4500;cb()};
 const tick=ms=>{assert.equal(frames.size,1);const [id,{cb}]=frames.entries().next().value;frames.delete(id);now+=ms;cb(now)};
 return {view,runTimer,tick,starts,timers,frames,host,layer,fxLayer,primary,secondary,doc,motion,events,win};
}
const d=make();
d.view(true);assert.deepEqual(d.starts,[['minghui','ming',false]]);
assert.equal(d.host.dataset.form,'ming');d.tick(2750);assert.equal(d.layer.dataset.revealStatus,'complete');
d.runTimer();assert.deepEqual(d.starts[1],['minghui','hui',true]);assert.equal(d.host.dataset.form,'ming');
d.tick(1000);assert.equal(d.host.dataset.form,'hui');assert.equal(d.fxLayer.dataset.form,'hui');
d.tick(1750);d.runTimer();assert.deepEqual(d.starts[2],['minghui','ming',true]);d.tick(1000);assert.equal(d.host.dataset.form,'ming');d.tick(1750);
d.view(false);assert.equal(d.timers.size,0);assert.equal(d.frames.size,0);d.view(true);assert.equal(d.timers.size,1);
d.doc.hidden=true;d.events.document.visibilitychange();assert.equal(d.timers.size,0);d.doc.hidden=false;d.events.document.visibilitychange();assert.equal(d.timers.size,1);
d.motion.matches=true;d.events.reduce.change();assert.equal(d.timers.size,0);d.motion.matches=false;d.events.reduce.change();assert.equal(d.timers.size,1);
d.events.window.pagehide({persisted:true});assert.equal(d.timers.size,0);d.events.window.pageshow({persisted:true});assert.equal(d.timers.size,1);
const a=make({images:true});a.view(true);a.tick(2750);a.runTimer();assert.equal(a.primary.hidden,false);a.tick(1000);assert.equal(a.primary.hidden,true);assert.equal(a.secondary.hidden,false);a.tick(1750);a.runTimer();a.tick(1000);assert.equal(a.primary.hidden,false);assert.equal(a.secondary.hidden,true);
const f=make({fail:true});f.view(true);assert.equal(f.layer.dataset.revealStatus,'fallback');assert.equal(f.layer.classList.contains('on'),false);assert.equal(f.host.dataset.form,'ming');f.runTimer();assert.equal(f.host.dataset.form,'hui');f.runTimer();assert.equal(f.host.dataset.form,'ming');assert.equal(f.starts.length,1);
const p=make({preview:true});p.view(true);p.tick(2750);assert.equal(p.timers.size,0);p.win.replayCardReveal();p.tick(2750);assert.equal(p.host.dataset.form,'hui');assert.equal(p.timers.size,0);
const w=make({key:'wind'});w.view(true);w.tick(1550);assert.equal(w.timers.size,0);w.view(false);w.view(true);assert.equal(w.starts.length,1);
const r=make({reduce:true});r.view(true);assert.equal(r.layer.dataset.revealStatus,'skipped');assert.equal(r.starts.length,0);
const html=readFileSync('dist/codex/entry/s1-wuqing/index.html','utf8');
for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(m[1].trim())new Script(m[1]);
assert.match(html,/MINGHUI_HOLD=4500/);
console.log('PASS: real white/black/white loop, authored alternate and absent artwork, visibility, reduced motion, BFCache, CSS fallback, manual preview and normal one-shot');
