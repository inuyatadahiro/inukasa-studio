'use strict';
// Move between resting positions measured from the painted sections.
// A single wheel burst or swipe can reach only the adjacent stop.
(()=>{
  const root=document.documentElement;
  const panels=Array.from(document.querySelectorAll('#letter, #works > .scene, #crew, #meet, #legal'));
  const disabled=()=>!root.classList.contains('moving') || document.hidden ||
    document.querySelector('dialog[open]') || (window.visualViewport?.scale || 1)>1.01;
  const avoid=el=>el.closest('dialog,input,select,textarea,[contenteditable=true]');
  let tween=0,destination=null,drag=null,burst=null;
  const scroll=y=>window.scrollTo({top:y,behavior:'instant'});
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  function bounds(){
    const h=root.clientHeight,y=Math.max(0,window.scrollY);
    const max=Math.max(0,root.scrollHeight-h);
    const points=[0];
    function add(p){if(p>points[points.length-1]+2)points.push(p)}
    for(const panel of panels){
      const r=panel.getBoundingClientRect();
      const start=clamp(window.scrollY+r.top,0,max),end=clamp(window.scrollY+r.bottom-h,start,max);
      add(start);
      // Landscape and large type can make one panel taller than the screen.
      if(end-start<28)continue;
      const n=Math.ceil((end-start)/Math.max(100,h*.65));
      for(let i=1;i<=n;i++)add(start+(end-start)*i/n);
    }
    if(max-points[points.length-1]>28)add(max);
    else points[points.length-1]=max;
    let idx=0;
    for(let i=1;i<points.length;i++)if(Math.abs(y-points[i])<Math.abs(y-points[idx]))idx=i;
    return {y,h,origin:points[idx],up:points[Math.max(0,idx-1)],down:points[Math.min(idx+1,points.length-1)]};
  }
  function stop(){
    if(tween)cancelAnimationFrame(tween);
    tween=0;destination=null;
  }
  function reset(){stop();drag=null;burst=null}
  // Damped return, normalized to settle without overshooting an adjacent scene.
  function settle(to,returning=false,speed=0){
    stop();
    const from=window.scrollY, travel=to-from, d=Math.abs(travel);
    if(d<1){scroll(to);return}
    const duration=returning?660:clamp(630+255*d/root.clientHeight,650,980);
    const t0=performance.now(),k=returning?5.5:4.7;
    const v=clamp(speed*duration/d,0,k*.74);
    const f=t=>1-(1+(k-v)*t)*Math.exp(-k*t),den=f(1);
    destination=to;
    function tick(now){
      if(disabled()){reset();return}
      const t=clamp((now-t0)/duration,0,1);
      scroll(t===1?to:from+travel*f(t)/den);
      if(t<1)tween=requestAnimationFrame(tick);
      else {tween=0;destination=null}
    }
    tween=requestAnimationFrame(tick);
  }
  function page(dir){
    const b=bounds();
    const target=dir>0?b.down:b.up;
    if(destination!==null){
      if((destination-b.y)*dir>=0)return;
      settle((b.origin-b.y)*dir>1?b.origin:target,true);
      return;
    }
    settle(target);
  }
  window.addEventListener('wheel',e=>{
    if(disabled()||drag||e.defaultPrevented||avoid(e.target)||e.ctrlKey||e.metaKey||e.shiftKey||
       !e.deltaY||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return;
    if(e.cancelable)e.preventDefault();else return;
    const t=performance.now(),dir=Math.sign(e.deltaY);
    const amount=Math.abs(e.deltaY)*(e.deltaMode===1?18:e.deltaMode===2?root.clientHeight:1);
    if(!burst || t-burst.time>175 || (dir!==burst.dir && amount>3)){
      burst={dir,time:t,amount:0,used:false};
    }
    burst.time=t;
    if(burst.used||dir!==burst.dir)return;
    burst.amount+=amount;
    if(burst.amount>=24){burst.used=true;page(dir)}
  },{passive:false});
  window.addEventListener('touchstart',e=>{
    drag=null;
    if(disabled()||e.touches.length!==1||avoid(e.target))return;
    const p=e.touches[0];
    drag={x:p.clientX,y:p.clientY,last:p.clientY,time:performance.now(),speed:0};
  },{passive:true});
  window.addEventListener('touchmove',e=>{
    if(!drag)return;
    if(disabled()||!e.cancelable||e.touches.length!==1){drag=null;return}
    const p=e.touches[0],dy=drag.y-p.clientY,dx=drag.x-p.clientX;
    if(!drag.bounds){
      // Native horizontal navigation and system edge gestures stay available.
      if(Math.abs(dx)>Math.abs(dy)){drag=null;return}
      if(!dy)return;
      stop();burst=null;
      drag.bounds=bounds();
    }
    e.preventDefault();
    const now=performance.now(),dt=Math.max(5,now-drag.time);
    drag.speed=drag.speed*.45+.55*(drag.last-p.clientY)/dt;
    drag.time=now;drag.last=p.clientY;
    const b=drag.bounds;
    scroll(clamp(b.y+dy,b.up,b.down));
  },{passive:false});
  function release(e){
    const gesture=drag;drag=null;
    if(!gesture?.bounds||disabled())return;
    const b=gesture.bounds,dy=gesture.y-gesture.last;
    const vel=performance.now()-gesture.time<100?gesture.speed:0;
    const dir=Math.sign(dy),target=dir>0?b.down:b.up;
    const limit=Math.min(b.h*.21,Math.abs(target-b.origin)*.38);
    const turn=e.type!=='touchcancel' && dir && (Math.abs(dy)>limit ||
      (Math.abs(dy)>30&&vel*dir>.47))&&vel*dir>-.38;
    settle(turn?target:b.origin,!turn,turn?vel*dir:0);
  }
  window.addEventListener('touchend',release,{passive:true});
  window.addEventListener('touchcancel',release,{passive:true});
  window.addEventListener('keydown',e=>{
    if(disabled()||avoid(e.target)||e.metaKey||e.ctrlKey||e.altKey||e.defaultPrevented)return;
    if(e.key===' '&&e.target.closest('button,a'))return;
    const dir=({'PageDown':1,'PageUp':-1,' ':e.shiftKey?-1:1})[e.key];
    if(!dir){if(['ArrowUp','ArrowDown','Home','End','Tab'].includes(e.key))reset();return}
    e.preventDefault();if(!e.repeat)page(dir);
  });
  window.addEventListener('click',e=>{if(e.target.closest('a,button'))reset()},true);
  window.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.clientX>=root.clientWidth)reset()},{passive:true});
  for(const name of ['pagehide','hashchange','resize'])window.addEventListener(name,reset,{passive:true});
  document.addEventListener('visibilitychange',reset);
})();
