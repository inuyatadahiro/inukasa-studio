'use strict';
const $=(s,at=document)=>at.querySelector(s);
const all=(s,at=document)=>Array.from(at.querySelectorAll(s));
const html=document.documentElement;
const topbar=$('#topbar'), motion=$('#still');
const preference=matchMedia('(prefers-reduced-motion: reduce)');
const fallback=!(CSS.supports('animation-timeline:view()') && CSS.supports('animation-range:contain 0% contain 100%'));
const letter=$('#letter'),crew=$('#crew'),works=$('#works');
const hero=$('#studio'),pin=$('.pin'),scenes=[hero,...all('.scene')];
const nav=all('.topbar__nav a');
const active=new Set(scenes);
let frame=0, still=preference.matches, previous, compact;
html.classList.toggle('legacy',fallback);

// Measure current visual positions only at the threshold. Each item and its hit
// target move together. Reversals start at the current interpolated positions.
const parts=[$('.topbar__brand'),...all('.navitem')];
const icons=parts.map((el,i)=>i?$('.navitem__ico',el):el);
const rects=()=>icons.map(el=>el.getBoundingClientRect());
let transitions=[];
function stopNav(){transitions.forEach(a=>a.cancel());transitions=[]}
function compactBar(next){
  const play=compact!==undefined && !still && !!topbar.animate;
  const start=play?rects():null;
  stopNav();
  compact=next;
  topbar.classList.toggle('is-compact',next);
  if(!play)return;
  const end=rects();
  const timing={duration:620,easing:'cubic-bezier(.16,1,.3,1)'};
  parts.forEach((el,i)=>{
    const a=start[i],b=end[i];
    const x=a.left-b.left, y=a.top-b.top+(a.height-b.height)/2;
    const to=getComputedStyle(el).transform;
    const base=to==='none'?'':to;
    const scale=i?1:a.width/b.width;
    transitions.push(el.animate([
      {transform:'translate('+x+'px,'+y+'px) '+base+' scale('+scale+')'},
      {transform:base||'none'}
    ],timing));
    if(i && !next && innerWidth<=900){
      transitions.push($('.navitem__txt',el).animate([{opacity:0},{offset:.32,opacity:0},{opacity:1}],timing));
    }
  });
}
// Native scroll. Older engines sample the same keyframes using negative delays.
function paint(){
  frame=0;
  const y=window.scrollY,h=innerHeight;
  const activeLink=crew.getBoundingClientRect().top<h*.39?null:
    works.getBoundingClientRect().top<h*.48?nav[1]:letter.getBoundingClientRect().top<h*.6?nav[0]:null;
  const values=[];
  if(!still && fallback){
    for(const item of active){
      const b=item.getBoundingClientRect();
      const n=item===hero?-b.top/Math.max(1,b.height-pin.offsetHeight):(h-b.top)/(b.height+h);
      values.push([item,Math.max(0,Math.min(n,1)).toFixed(4)]);
    }
  }
  const collapse=y>(compact?28:48);
  if(compact!==collapse)compactBar(collapse);
  if(previous!==activeLink){
    previous=activeLink;
    for(const a of nav){
      a.classList.toggle('is-active',a===activeLink);
      if(a===activeLink)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
  }
  for(const [el,val] of values)el.style.setProperty('--pos',val);
}
function queue(){if(!document.hidden&&!frame)frame=requestAnimationFrame(paint)}
function setMotion(reduce){
  still=reduce;
  if(still)stopNav();
  html.classList.toggle('moving',!still);
  html.classList.toggle('still',still);
  motion.setAttribute('aria-pressed',String(still));
  motion.title=still?'开启动效':'暂停动效';
  motion.setAttribute('aria-label',motion.title);
  queue();
}
motion.onclick=()=>setMotion(!still);
preference.addEventListener('change',e=>setMotion(e.matches));
for(const evt of ['scroll','resize','pageshow'])window.addEventListener(evt,queue,{passive:true});
matchMedia('(max-width:900px)').addEventListener('change',stopNav);
document.addEventListener('visibilitychange',()=>{
  html.classList.toggle('asleep',document.hidden);
  if(document.hidden){cancelAnimationFrame(frame);frame=0}else queue();
});
if('IntersectionObserver' in window){
  const watch=new IntersectionObserver(entries=>{
    for(const {isIntersecting,target} of entries){
      if(isIntersecting)active.add(target);else active.delete(target);
      if(target===hero || target===crew)target.classList.toggle('away',!isIntersecting);
    }
    if(fallback)queue();
  },{rootMargin:'100px 0px'});
  for(const s of scenes)watch.observe(s);
}
setMotion(still);
