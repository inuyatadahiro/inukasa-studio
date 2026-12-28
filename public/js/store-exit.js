(()=>{
'use strict';
// V5 approved storefront exit: same renderer over the already loaded studio homepage.
window.inukasaStoreExit=function({brand,onCover,onDone}){
const NS='http://www.w3.org/2000/svg';
if(!brand||!brand.getBoundingClientRect().width||matchMedia('(prefers-reduced-motion: reduce)').matches){onDone();return;}
const scene=document.createElementNS(NS,'svg');scene.id='storeExitScene';scene.setAttribute('aria-hidden','true');document.body.append(scene);
let raf=0,finished=false,covered=false;const previousVisibility=brand.style.visibility;
function finish(){if(finished)return;finished=true;cancelAnimationFrame(raf);brand.style.visibility=previousVisibility;try{onDone()}finally{scene.remove()}}
try{ 
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>{x=clamp(x);return x*x*(3-2*x)},out=x=>1-Math.pow(1-clamp(x),3);
const phase=(t,a,b)=>clamp((t-a)/(b-a));
const svg=(tag,attrs={},parent)=>{const el=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(parent)parent.append(el);return el};
const set=(n,a)=>{for(const [k,v] of Object.entries(a))n.setAttribute(k,v)};
const defColors=['#F23232','#2459FF','#009ADE','#10A34A'];
const shapePaths=[
'M 0 -1 A 1 1 0 1 1 0 1 A 1 1 0 1 1 0 -1Z',
'M -.76 -1 H .76 Q 1 -1 1 -.76 V .76 Q 1 1 .76 1 H -.76 Q -1 1 -1 .76 V -.76 Q -1 -1 -.76 -1Z',
'M 0 -1.22 Q .1 -1.22 .22 -1.1 L 1.1 -.22 Q 1.32 0 1.1 .22 L .22 1.1 Q 0 1.32 -.22 1.1 L -1.1 .22 Q -1.32 0 -1.1 -.22 L -.22 -1.1 Q -.1 -1.22 0 -1.22Z',
'M 0 -1.15 Q .16 -1.15 .3 -.9 L 1.07 .64 Q 1.31 1.08 .79 1.08 H -.79 Q -1.31 1.08 -1.07 .64 L -.3 -.9 Q -.16 -1.15 0 -1.15Z'
];
const ix=[0,2,4,6],palette=['#B9413F','#19365B','#47788B','#596B43'];
// Material 3 Expressive approach: shape contours share a correspondence, spatial
// motion has a damped spring, color/opacity never overshoot. Web implementation.
const petalD='M0 .66 C-.29 .53 -.72 .18 -.72 -.23 C-.72 -.65 -.40 -.98 0 -.98 C.40 -.98 .72 -.65 .72 -.23 C.72 .18 .29 .53 0 .66Z';
const N=48;
function sampleContour(path){
 const node=svg('path',{d:path},scene),len=node.getTotalLength();
 let start=0,best=Infinity,area=0,prev=node.getPointAtLength(0);
 for(let i=1;i<=192;i++){const u=i/192*len,p=node.getPointAtLength(u);area+=prev.x*p.y-p.x*prev.y;prev=p;
 const v=p.y+.08*Math.abs(p.x);if(v<best){best=v;start=u}}
 const dir=area>0?1:-1;
 const result=Array.from({length:N},(_,i)=>{const p=node.getPointAtLength((start+dir*i*len/N+len*2)%len);return{x:p.x,y:p.y}});node.remove();return result;
}
function smoothPath(a,b,t){
 const q=a.map((p,i)=>({x:mix(p.x,b[i].x,t),y:mix(p.y,b[i].y,t)}));
 const f=v=>v.toFixed(3),p=(i)=>q[(i+N)%N];
 let d='M'+f(q[0].x)+' '+f(q[0].y);
 for(let i=0;i<N;i++){const a=p(i-1),b=p(i),c=p(i+1),e=p(i+2);d+='C'+f(b.x+(c.x-a.x)/6)+' '+f(b.y+(c.y-a.y)/6)+' '+f(c.x-(e.x-b.x)/6)+' '+f(c.y-(e.y-b.y)/6)+' '+f(c.x)+' '+f(c.y)}
 return d+'Z';
}
// critically damped effect vs underdamped spatial spring (no arbitrary flickering)
function spring(ms,stiffness=185,damping=.57){if(ms<=0)return 0;const t=ms/1000,w=Math.sqrt(stiffness),q=Math.sqrt(1-damping*damping),wd=w*q;return 1-Math.exp(-damping*w*t)*(Math.cos(wd*t)+(damping/q)*Math.sin(wd*t))}
const src=[...brand.querySelectorAll('.glyph')],dot=brand.querySelector('#headerDot');if(src.length!==12||!dot){finish();return;}
const iStem='M0 700V204H99.99920654296875V700Z',iDot='M-26 134L22 -11L126 -11L78 134Z';
const iFull=iStem+' '+iDot;
 const W=innerWidth,H=innerHeight,cx=W/2,cy=H*.47,box=brand.getBoundingClientRect(),k0=box.width/5603,wordW=Math.min(W*.78,300),k1=wordW/5603;
 const startX=box.left+60*k0,startY=box.top+190*k0,centerX=cx-wordW/2+60*k1,centerY=cy-wordW*960/5603/2+190*k1;
 const boxes=src.map(n=>{const b=n.getBBox();return {x:b.x+b.width/2,y:b.y+b.height/2,w:b.width}});
 scene.replaceChildren();set(scene,{viewBox:'0 0 '+W+' '+H});scene.classList.add('playing');scene.dataset.phase='gather';
 const defs=svg('defs',{},scene);
 for(const d of brand.querySelectorAll('defs'))for(const n of d.children){const clone=n.cloneNode(true);clone.id='exit-'+n.id;defs.append(clone)}
 for(const n of brand.querySelectorAll(':scope > clipPath')){const clone=n.cloneNode(true);clone.id='exit-'+n.id;defs.append(clone)}
 const mask=svg('mask',{id:'exitOpening',maskUnits:'userSpaceOnUse',maskContentUnits:'userSpaceOnUse',x:0,y:0,width:W,height:H},defs);
 svg('rect',{x:0,y:0,width:W,height:H,fill:'#fff'},mask);
 const cut=svg('path',{d:iFull,fill:'#000',opacity:0},mask);
 const grad=svg('linearGradient',{id:'exitStripes',x1:'0%',y1:'100%',x2:'100%',y2:'0%'},defs);
 [[0,'#F23232'],[.22,'#F23232'],[.22,'#2459FF'],[.48,'#2459FF'],[.48,'#009ADE'],[.73,'#009ADE'],[.73,'#10A34A'],[1,'#10A34A']].forEach(([o,c])=>svg('stop',{offset:o, 'stop-color':c},grad));
 const backdrop=svg('rect',{width:W,height:H,fill:'#fff',opacity:0,mask:'url(#exitOpening)'},scene);
 const deletionClip=svg('clipPath',{id:'exitDeletion',clipPathUnits:'userSpaceOnUse'},defs),deletionEdge=svg('rect',{x:0,y:0,width:W,height:H},deletionClip);
 const glyphGroup=svg('g',{'clip-path':'url(#exitDeletion)'},scene);
 const gs=src.map((n,i)=>{const clone=n.cloneNode(true);for(const p of clone.querySelectorAll('[clip-path]'))p.setAttribute('clip-path',p.getAttribute('clip-path').replace('url(#','url(#exit-'));glyphGroup.append(clone);return clone});
 const clonedDot=dot.cloneNode(true);clonedDot.removeAttribute('id');glyphGroup.append(clonedDot);
 const contours=shapePaths.map(sampleContour),petalContour=sampleContour(petalD);
 const petals=shapePaths.map((d,i)=>svg('path',{d,fill:defColors[i],opacity:0},scene)),morphSteps=[-1,-1,-1,-1];
 const particles=Array.from({length:40},(_,i)=>{
  const color=defColors[i%4],trail=svg('path',{fill:'none',stroke:color,'stroke-linecap':'round',opacity:0},scene);
  const tail=svg('path',{fill:'none',stroke:color,'stroke-linecap':'round',opacity:0},scene);
  const n=svg('circle',{r:1,fill:color,opacity:0},scene);
  const sparkle=i%10===0?svg('path',{d:'M0 -3.3Q.5 -.5 3.3 0Q.5 .5 0 3.3Q-.5 .5 -3.3 0Q-.5 -.5 0 -3.3Z',fill:color,opacity:0},scene):null;
  return {i,n,trail,tail,sparkle};
 });
 const symbol=svg('g',{opacity:0},scene),stem=svg('path',{d:iStem,fill:palette[0]},symbol),point=svg('path',{d:iDot,fill:'#2456D6'},symbol);
 const stripeClip=svg('clipPath',{id:'exitStripeClip'},defs);
 const stripeEdge=svg('rect',{x:-30,y:701,width:160,height:0},stripeClip);
 const stripe=svg('path',{d:iFull,fill:'url(#exitStripes)',opacity:0,'clip-path':'url(#exitStripeClip)'},symbol);
 brand.style.visibility='hidden';
 const symScale=Math.min(.14,Math.max(.09,W/3500)),unit=Math.min(41,Math.max(29,Math.min(W,H)*.09)),petalRadius=unit*.76,flowerY=cy;
 const sym=(x,y,k)=>'translate('+x+' '+y+') scale('+k+') translate(-50 -344.5)';
 const duration=3970,t0=performance.now();
 const RELEASE=3100,BURST=2280;
 const ease5=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10)};
 const bez=(a,b,c,d,t)=>{const v=1-t;return v*v*v*a+3*v*v*t*b+3*v*t*t*c+t*t*t*d};
 const pos=(x,y,s,bx,by)=>'translate('+x+' '+y+') scale('+s+') translate('+(-bx)+' '+(-by)+')';
 function draw(now){
  const t=now-t0;
  const lift=ease5(phase(t,0,500)),scale=mix(k0,k1,lift),x=mix(startX,centerX,lift),y=mix(startY,centerY,lift);
  backdrop.setAttribute('opacity',String(smooth(phase(t,0,400))));
  if(t>=400&&!covered){covered=true;onCover()}
  // Two synchronized tracks: a literal travelling deletion edge on the
  // baseline, and four independent color glyphs which leave that track first.
  const iProgress=ease5(phase(t,700,1480)),iX=mix(x+50*scale,cx,iProgress),iY=y+344.5*scale,
    iDetach=smooth(phase(t,515,575)),seed=1-.91*smooth(phase(t,1850,2100));
  const lexEnd=1830,shift=smooth(phase(t,970,lexEnd))*(x+boxes.at(-1).x*scale+boxes.at(-1).w*scale/2-cx+4);
  const clearX=iX+50*scale;
  scene.dataset.phase=t<515?'lift':t<700?'color-release':t<1480?'i-move':t<lexEnd?'converge':t<BURST?'bloom':t<RELEASE?'burst':'reveal';
  // Move i strictly on the original baseline; reveal and erasure use the same edge.
  // It cannot skip a letter, and the rest retain their original height.
  const iSize=mix(scale,symScale,smooth(phase(t,lexEnd,2020)))*seed;
  set(symbol,{opacity:iDetach*(1-smooth(phase(t,1860,2100))),transform:sym(iX,iY,iSize)});
  set(clonedDot,{transform:'translate('+x+' '+y+') scale('+scale+')',opacity:1-iDetach});
  set(deletionEdge,{x:t<575?0:clearX,width:t<575?W:Math.max(0,W-clearX)});
  // Color glyphs are released before the eraser reaches them; they stay on their separate flight tracks.
  const origins=[];
  for(let i=0;i<gs.length;i++){
    const b=boxes[i],colored=ix.indexOf(i),sx=x+b.x*scale,sy=y+b.y*scale;
    if(i===0){set(gs[i],{transform:pos(sx,sy,scale,b.x,b.y),opacity:1-iDetach});origins[0]={x:sx,y:iY};continue}
    if(colored>=0){
      const dep=530+colored*27,q=smooth(phase(t,dep,dep+200));
      set(gs[i],{transform:pos(sx,sy-unit*.21*q,scale*(1-.42*q),b.x,b.y),opacity:1-q});
      origins[colored]={x:sx,y:sy-unit*.18*q};continue;
    }
    // Left-side letters stay put. Right-side letters glide in a single
    // ordered train, with constant spacing, toward the same deletion edge.
    const gx=sx>cx?sx-shift:sx;
    set(gs[i],{transform:pos(gx,sy,scale,b.x,b.y),opacity:1});
  }
  // Act 2 runs asynchronously with the eraser. First the four colored letters
  // become their four independent brand shapes, then their contours merge into petals.
  const flowerY=cy-unit*2.05*(1-smooth(phase(t,1670,2070))),
    bloomScale=(.86+.14*spring(t-1340,145,.58)),
    // Begin breathing while the glyphs are still on the deletion track, rather than
    // after the final letter. A continuous rigid-body turn and a shared spatial
    // pulse preserve all four petal gaps. Nothing moves the i off its baseline.
    breathEnvelope=smooth(phase(t,870,1080))*(1-smooth(phase(t,2120,2280))),
    breathing=1+breathEnvelope*.115*Math.sin((t-870)*Math.PI*2/850-Math.PI/2),
    rotation=-Math.PI/4+.62*ease5(phase(t,850,2250)),
    burstEase=smooth(phase(t,BURST,BURST+260));
  scene.dataset.flowerTurn=((rotation+Math.PI/4)*180/Math.PI).toFixed(3);scene.dataset.flowerBreath=breathing.toFixed(4);
  for(let i=0;i<4;i++){
    const base=-Math.PI/4+i*Math.PI/2,dep=530+i*27,appear=smooth(phase(t,dep,dep+195)),
      m=smooth(phase(t,1100+i*35,1640+i*28)),theta=base+rotation+Math.PI/4,
      release=ease5(phase(t,dep+110,1290+i*25)),d=mix(unit*1.46,petalRadius*bloomScale,m)*breathing,
      r=mix(unit*.48,unit*bloomScale,m)*breathing,dx=cx+Math.sin(theta)*(d+burstEase*unit*.67),dy=flowerY-Math.cos(theta)*(d+burstEase*unit*.67),
      source=origins[i]||{x:x+50*scale,y:iY},
      px=mix(source.x,dx,release),py=mix(source.y,dy,release)-Math.sin(Math.PI*release)*unit*.55,
      turn=(mix(-.24+i*.08,base,m)+(rotation+Math.PI/4))*180/Math.PI,
      size=r*(.30+.70*spring(t-dep,210,.69))*(1-burstEase*.8);
    const step=Math.round(m*90);if(step!==morphSteps[i]){petals[i].setAttribute('d',smoothPath(contours[i],petalContour,step/90));morphSteps[i]=step}
    set(petals[i],{opacity:appear*(1-smooth(phase(t,BURST,BURST+240))),
      transform:'translate('+px+' '+py+') rotate('+turn+') scale('+size+')'});
  }
  // Act 3: velocity-continuous cubic flight, fine tapered light trails, no big flat circles.
  if(t>=BURST){
    for(const p of particles){
      const i=p.i,j=i%4,ang=-Math.PI*.75+j*Math.PI/2+.62,spread=((i*17)%11-5)*.16,
        rr=unit*(2.7+(i%7)*.23),fromX=cx+Math.cos(ang)*unit*.86,fromY=cy+Math.sin(ang)*unit*.86,
        c1x=cx+Math.cos(ang+spread)*rr,c1y=cy+Math.sin(ang+spread)*rr,
        c2x=cx+Math.cos(ang+spread+.74)*rr*.80,c2y=cy+Math.sin(ang+spread+.74)*rr*.80,
        destX=cx+((i*31)%21-10)*symScale,destY=cy+((i*41)%610-305)*symScale,
        u=phase(t,BURST+(i%5)*11,2960+(i%7)*12);
      const point=v=>{v=clamp(v);return{x:bez(fromX,c1x,c2x,destX,v),y:bez(fromY,c1y,c2y,destY,v)}};
      const front=point(u),mid=point(u-.045),end=point(u-.095),
        opacity=u>0&&u<1?Math.min(1,u*21,(1-u)*13):0,
        r=(1.03+(i%5)*.25)*(1-.55*smooth(phase(u,.65,1)));
      set(p.n,{cx:front.x,cy:front.y,r,opacity:opacity*.94});
      set(p.trail,{d:'M'+mid.x+' '+mid.y+'L'+front.x+' '+front.y,'stroke-width':r*1.06,opacity:opacity*.55});
      set(p.tail,{d:'M'+end.x+' '+end.y+'L'+mid.x+' '+mid.y,'stroke-width':r*.48,opacity:opacity*.25});
      if(p.sparkle)set(p.sparkle,{transform:'translate('+front.x+' '+front.y+') rotate('+u*85+') scale('+(r*.74)+')',opacity:opacity*.7});
    }
    const charge=smooth(phase(t,2520,3020));
    set(stripeEdge,{y:mix(701,-12,charge),height:713*charge});stripe.setAttribute('opacity',String(smooth(phase(t,2500,2710))));
    set(symbol,{opacity:smooth(phase(t,2500,2780)),transform:sym(cx,cy,symScale*(.32+.68*spring(t-2480,170,.69)))});
  }
  if(t>=RELEASE){
    const zoom=phase(t,RELEASE,duration),u=ease5(zoom),cover=Math.max(W/100*1.12,H/496*1.17),
      s=symScale*Math.pow(cover/symScale,u),yy=mix(cy,H/2-(452-344.5)*s,smooth(phase(zoom,.1,.95))),tr=sym(cx,yy,s);
    set(symbol,{transform:tr,opacity:1-smooth(phase(zoom,.1,.55))});
    set(cut,{transform:tr,opacity:1});stripe.setAttribute('opacity','1');set(stripeEdge,{y:-12,height:713});
  }
  if(t<duration){raf=requestAnimationFrame(safeDraw);return}
  scene.dataset.phase='done';finish();
 }
 function safeDraw(now){try{draw(now)}catch(e){console.error('商城退场动效降级',e);finish()}}
 raf=requestAnimationFrame(safeDraw);
}catch(e){console.error('商城退场初始化降级',e);finish()}
return finish;
};
})();
