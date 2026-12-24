(() => {
 const root=document.querySelector('.lab-wrap');
 if(!root)return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const hex=root.querySelector('#hex');
 let frame=0, observer=null, radarObserver=null;
 let final=null, radarPlayed=false;
 function getRadar(){
  const shape=hex?.querySelector('.shape');
  const dots=[...(hex?.querySelectorAll('.dot')||[])];
  const axes=[...(hex?.querySelectorAll('.axis')||[])];
  if(!shape||!dots.length||!axes.length)return null;
  const points=(shape.getAttribute('points')||'').trim().split(/\s+/).map(p=>p.split(',').map(Number));
  const cx=Number(axes[0].getAttribute('x1')),cy=Number(axes[0].getAttribute('y1'));
  if(points.length!==6||dots.length!==6||points.some(p=>p.length!==2||p.some(v=>!Number.isFinite(v)))) return null;
  return {shape,dots,points,cx,cy};
 }
 function setRadar(t){
  if(!final)return;
  const q=final.points.map(([x,y])=>[final.cx+(x-final.cx)*t,final.cy+(y-final.cy)*t]);
  final.shape.setAttribute('points',q.map(p=>p.join(',')).join(' '));
  final.dots.forEach((d,i)=>{d.setAttribute('cx',q[i][0]);d.setAttribute('cy',q[i][1]);});
 }
 function animateRadar(){
  if(!final||radarPlayed)return;
  radarPlayed=true;
  if(reduce.matches){setRadar(1);return;}
  const start=performance.now();
  const tick=now=>{const t=Math.min(1,(now-start)/920);setRadar(1-(1-t)**3);if(t<1)frame=requestAnimationFrame(tick);};
  frame=requestAnimationFrame(tick);
 }
 function stop(){cancelAnimationFrame(frame);observer?.disconnect();radarObserver?.disconnect();observer=radarObserver=null;root.querySelectorAll('.lab-enter').forEach(el=>{el.classList.remove('lab-enter','lab-visible');el.style.removeProperty('--lab-delay');});setRadar(1);}
 function setup(){
  stop();
  final=getRadar();radarPlayed=false;
  if(reduce.matches||!('IntersectionObserver' in window)){setRadar(1);return;}
  const targets=[...root.querySelectorAll('.facts>div,.duo>.panel,.skills>.skill,.likes>.like,.bio')];
  observer=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting){e.target.classList.add('lab-visible');observer.unobserve(e.target);}}},{threshold:0.08,rootMargin:'0px 0px -4% 0px'});
  targets.forEach((el,i)=>{el.classList.add('lab-enter');el.style.setProperty('--lab-delay',Math.min((i%3)*55,110)+'ms');observer.observe(el);});
  if(final){
   setRadar(0);
   radarObserver=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){radarObserver.disconnect();animateRadar();}},{threshold:.17});
   radarObserver.observe(hex);
  }
 }
 function ready(){setup();document.querySelector('#lab-replay')?.addEventListener('click',()=>{window.scrollTo({top:0,behavior:'instant'});requestAnimationFrame(setup);});reduce.addEventListener?.('change',setup);}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
 window.addEventListener('pagehide',stop,{once:true});
 window.addEventListener('pageshow',e=>{if(e.persisted)setup();});
})();
