'use strict';
/* Wind, reflected light and hand-painted motes. Coordinates live in the
   individual illustrations, so the layers follow the existing camera. */
(()=>{
  const root=document.documentElement, tau=Math.PI*2;
  const {sin,cos,pow,exp,min,max,abs,sqrt}=Math;
  const clamp=(v,a=0,b=1)=>max(a,min(b,v)),fract=n=>n-Math.floor(n);
  const motion=()=>root.classList.contains('moving') && !document.hidden && !document.querySelector('dialog[open]');
  const one=s=>document.querySelector(s);
  const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  let state=23219;
  const rand=()=>((state=state*16807%2147483647)/2147483647);
  const noise=list(206,i=>({i,x:rand(),y:rand(),a:rand(),b:rand(),d:rand(),p:rand()*tau}));
  const sprites={};
  // Bake the falloff once. Avoid blur filters and per-frame gradient allocation.
  function halo(color){
    const tile=document.createElement('canvas');tile.width=tile.height=64;
    const ctx=tile.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);
    for(const [stop,alpha] of [[0,1],[.06,.87],[.16,.5],[.34,.23],[.64,.065],[1,0]])
      g.addColorStop(stop,'rgba('+color+','+alpha+')');
    ctx.fillStyle=g;ctx.fillRect(0,0,64,64);return tile;
  }
  for(const [name,c] of Object.entries({gold:'255,216,121',white:'255,253,233',rose:'255,137,111',blue:'145,210,255',snow:'255,255,255'}))sprites[name]=halo(c);
  function light(c,x,y,r,a,color='gold',ry=r){
    if(a<=.005||r<=0)return;
    c.globalAlpha=clamp(a);
    c.drawImage(sprites[color],x-r,y-ry,2*r,2*ry);
  }
  function flare(c,x,y,r,a,color='gold'){
    light(c,x,y,3.8*r,a*.67,color);
    light(c,x,y,2.5*r,a*.85,'white',r*.32);
    light(c,x,y,r*.28,a,'white',1.85*r);
    c.globalAlpha=clamp(a);c.fillStyle='#fffce0';
    c.fillRect(x-.78,y-.78,1.56,1.56);
  }
  function cover(w,h,ratio,px,py){
    const width=max(w,ratio*h),height=width/ratio;
    return {x:(w-width)*px,y:(h-height)*py,width,height};
  }
  function seedTufts(){
    const area=one('.seeds');
    for(let i=0;i<10;i++){
      const tuft=document.createElement('i'),r=noise[i];
      tuft.style.cssText='left:'+(62+36*r.a)+'%;top:'+(60+37*r.b)+'%;--time:'+(9.1+6*r.d)+'s;--delay:'+(-13*r.x)+'s;--span:'+(8+r.y*13)+'px';
      area.append(tuft);
    }
  }
  seedTufts();

  // Break the sun's reflections into short strokes that run along the swells.
  function sea(s,t){
    const {c,w,h,image}=s,scale=image.height/941;
    c.fillStyle='#fff6c2';
    for(let j=0;j<176;j++){
      const r=noise[j],q=r.y*r.y;
      const x=image.x+image.width*(.01+.48*r.x)+sin(t*.7+r.p)*3;
      const y=image.y+image.height*(.577+q*.362)+sin(t*1.17+r.a*13)*1.7;
      if(x<0||x>w||y<0||y>h)continue;
      // These crop coordinates leave the two boats out of the wave field.
      if(r.x>.49&&r.x<.71&&q<.25&&q>.025)continue;
      const crest=.5+.5*cos(t*(2.1+r.b*1.1)+r.p+q*21);
      const a=pow(crest,5)*(.3+r.a*.64)*(1-q*.45);
      if(a<.04)continue;
      const length=(3+r.d*18)*(q+.39)*scale*(.4+crest*.9);
      c.globalAlpha=a;c.fillRect(x,y,length,.7+r.b*1.3);
      c.globalAlpha=a*.48;c.fillRect(x-length*.4,y+2.3,length*.68,1);
      if(j%6===2&&crest>.78)flare(c,x+length*.56,y,3.6+5*r.y,a);
    }
    if(s.id==='legal')return;
    const u=fract(t*.13+.14);
    // Drifting pollen lifted above the foreground grass.
    for(let j=0;j<(w<560?24:44);j++){
      const r=noise[j],life=fract(t*(.053+.047*r.b)+r.a);
      const x=w*(.54+.6*r.x-life*.45)+sin(r.p+t*.87)*19;
      const y=h*(.58+r.y*.44-life*.47)+sin(t*.92+r.a*13)*13;
      light(c,x,y,3.1+5*r.d,sin(life*Math.PI)*(.54+.4*sin(t*1.7+r.p)),'white');
    }
    if(u<.74)light(c,.055*w,.51*h,min(w,h)*.32,.19*sin(u/.74*Math.PI),'gold');
  }

  const blossom=new Path2D('M-1 0Q-.32-.8 .56-.59Q.92-.49 1-.15L.72-.02Q1.17 .16 .86 .38Q.2 .98-1 0Z');
  const vein=new Path2D('M-.94 0Q.1-.22 .68-.09Q.06-.04-.94 0Z');
  // The same petal shows the light and dark faces when it tumbles.
  function petal(c,x,y,size,spin,angle,alpha,red){
    const side=cos(spin),b=.18+.82*abs(side);
    c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size*b);
    c.globalAlpha=clamp(alpha);
    c.fillStyle=red?(side<0?'#a93730':'#cf5a51'):(side<0?'#ed9392':'#ffd7c9');
    c.fill(blossom);
    c.fillStyle=red?'#f4a879':'#fffceb';c.globalAlpha*=.87;c.fill(vein);
    c.lineWidth=.065;c.strokeStyle=red?'#943a3288':'#fff0e8be';c.stroke(blossom);
    c.restore();
  }
  function forest(s,t){
    const {w,h,c,gust}=s,unit=clamp(w/690,.74,1.52);
    // Broad shafts of light between the branches with a moving penumbra.
    const X=portraitArt.matches ? .08*w:.16*w, Y=-h*.09;
    c.save();c.translate(X,Y);c.rotate(-.41+.04*sin(t*.49));
    c.globalAlpha=.64+.2*sin(t*.87);
    c.drawImage(s.beams,-w*.37,0,w*.86,h*.97);
    c.restore();
    for(let j=0;j<(w<540?32:59);j++){
      const r=noise[j],u=fract(t*(.03+.045*r.a)+r.d);
      const x=w*(r.x*.89+.03)+sin(t*.32+r.p)*20+gust*10*r.a;
      const y=h*(.85-u*.82)+sin(t*.65+r.b)*11;
      const a=sin(u*Math.PI)*(.65+.34*cos(t*1.5+r.p));
      light(c,x,y,3+7*r.a,a,'gold');
      if(j%5===0)light(c,x,y,2.3,a,'white');
    }
    for(let j=0;j<(w<540?13:22);j++){
      const r=noise[j+9],u=fract(t*(.07+.06*r.d)+r.y),spin=t*(1.25+r.a*1.4)+r.p;
      const wind=sin(t*.81+r.p)+.45*sin(t*1.31+r.p)+.85*gust;
      const x=w*(r.x*.79+u*.32-.12)+wind*(16+21*r.b);
      const y=h*(u*1.09-.06)+sin(t*.91+r.p)*16+gust*r.d*26;
      const alpha=clamp(min(u,1-u)*7)*(.53+.43*r.b);
      petal(c,x,y,unit*(4.2+pow(r.b,2)*8.7),spin,wind*.62+cos(spin*.63)*.84,alpha,false);
    }
    ribbon(s,t);
  }
  function beams(){
    const a=document.createElement('canvas');a.width=420;a.height=320;
    const c=a.getContext('2d'), g=c.createLinearGradient(0,0,420,0);
    for(const [u,alpha] of [[0,0],[.22,0],[.28,.25],[.32,.04],[.37,.12],[.39,.34],[.405,.06],[.42,.15],[.48,.03],[.56,.42],[.58,.16],[.66,.06],[.695,.28],[.75,0],[1,0]])g.addColorStop(u,'rgba(255,232,157,'+alpha+')');
    c.fillStyle=g;c.fillRect(0,0,420,320);c.globalCompositeOperation='destination-in';
    const fade=c.createLinearGradient(0,0,0,320);fade.addColorStop(0,'white');fade.addColorStop(.28,'#ffffffc9');fade.addColorStop(1,'transparent');
    c.fillStyle=fade;c.fillRect(0,0,420,320);return a;
  }
  const fabric=document.querySelectorAll('.ribbon path');
  function ribbon(s,t){
    // The spine end is fixed. The travelling bend reaches the fork last.
    const wave=(k)=>k*(10*sin(t*1.66-k*2.24)+5.6*sin(t*2.36-k*2.7)+s.gust*17);
    const a=wave(.38),b=wave(.73),z=wave(1),tip=wave(.82);
    const length=98-abs(z)*.19;
    const D=(x,y)=>x+' '+y;
    const end=(x)=>x+' 1C'+D(x+a,31)+' '+D(x+b,66)+' '+D(x+z,length);
    const path='M'+end(0)+'L'+D(tip+13,length-17)+' '+D(26+z,length)+'C'+D(26+b,66)+' '+D(26+a,31)+' 26 1Z';
    fabric[0].setAttribute('d',path);
    fabric[1].setAttribute('d','M'+end(2)+'M'+end(24));
  }
  function map(s,t){
    const {w,h,c,gust}=s;
    for(let j=0;j<11;j++){
      const r=noise[j+16],u=fract(t*(.075+.04*r.a)+r.x);
      const x=w*(.4+.42*r.b-.61*u)+sin(r.p+1.38*t)*w*.068+gust*w*.053;
      const y=h*(.23+.45*u+.16*r.d)+cos(t*.9+r.p)*h*.045;
      const a=pow(sin(Math.PI*u),.84);
      petal(c,x,y,4+r.d*6,t*(1.9+r.y)+r.p,sin(t+r.p)*1.2-.84,a*.93,false);
    }
  }

  // Small festival shells viewed from the far bank. Radial drag, gravity
  // and different burn times keep individual trails from travelling in lockstep.
  const shell=list(90,i=>{
    const a=i*2.39996323+rand()*.13, z=1-2*(i+.5)/90;
    const weight=(.84+.24*rand())*sqrt(1-z*z);
    return {x:weight*cos(a),y:weight*sin(a),q:rand(),v:rand(),life:1.03+rand()*.8};
  });
  function firework(c,X,Y,R,t,color,small){
    if(t<-.57||t>1.83)return;
    if(t<0){
      const h=R*(1.7*t*t-t*.75);
      for(let j=0;j<12;j++)light(c,X+sin(j+t*9)*1.1,Y+h+j*2.05,3.7-j*.2,.89-j*.067,color);
      return;
    }
    const flareTime=clamp(t*13)*exp(-t*2.9);
    light(c,X,Y,R*1.95,.67*flareTime,color);
    light(c,X,Y,R*.48,flareTime,'white');
    const drag=(1-exp(-2.48*t))*1.08;
    c.lineCap='round';
    for(let i=0;i<shell.length;i+=small?2:1){
      const p=shell[i],u=t/p.life;
      if(u>=1)continue;
      const alpha=clamp(t*15)*(1-u*u)*(.79+.21*sin(t*23+p.v*28));
      const x=X+R*(p.x*drag+t*t*.043), y=Y+R*(p.y*drag+t*t*(.22+.06*p.v));
      const warm=i%5===0?'gold':color;
      const tail=max(0,t-(.06+p.v*.125)*min(1,1.65-u)),l=(1-exp(-2.48*tail))*1.08;
      c.globalAlpha=.62*alpha;c.strokeStyle=warm==='rose'?'#ffa69c':warm==='blue'?'#9edfff':'#ffdf93';
      c.lineWidth=.88+p.v*.72;c.beginPath();
      c.moveTo(X+R*(p.x*l+tail*tail*.043),Y+R*(p.y*l+tail*tail*(.22+.06*p.v)));
      c.quadraticCurveTo(x-R*t*.006,y-R*t*.033,x,y);c.stroke();
      light(c,x,y,4.6+4*p.q,alpha,warm);
      light(c,x,y,2.7+1.86*p.v,alpha,'white');
      if(t>.28 && i%3===0){
        // The burning grains detach, slow down and fall under the shell.
        for(let n=1;n<=4;n++){
          const old=max(.01,t-.046*n*(.8+p.q));
          const glow=(1-exp(-2.48*old))*1.08;
          const k=X+R*(p.x*glow+old*old*.043);
          const m=Y+R*(p.y*glow+old*old*(.22+.06*p.v))+(t-old)*R*.22;
          light(c,k,m,2.2+1.5*p.q,alpha*(1-.13*n),'gold');
        }
      }
    }
  }
  function festival(s,t){
    const {w,h,c,gust}=s,portrait=portraitArt.matches,unit=min(w,h);
    const phase=t%10.8;
    const shows=portrait?
      [[1.18,.78,.336,.192,'gold'],[1.83,.57,.308,.107,'rose'],[5.45,.18,.365,.148,'rose'],[6.15,.81,.43,.13,'gold'],[8.65,.43,.275,.088,'blue']]:
      [[1.14,.504,.24,.164,'gold'],[1.68,.647,.214,.095,'rose'],[5.45,.15,.325,.134,'rose'],[6.15,.44,.258,.172,'gold'],[8.65,.824,.229,.112,'blue']];
    let glow=0;
    const pulse=u=>u<0?0:clamp(u*10)*exp(-u*2.9);
    for(const [when,x,y,r,col] of shows){
      firework(c,x*w,y*h,r*unit,phase-when,col,r<.14);
      glow+=pulse(phase-when);
    }
    for(const event of s.events)glow+=pulse(t-event.time);
    const alpha=Math.round(clamp(glow)*65)/100;
    if(alpha!==s.afterglow){
      s.foil.style.opacity=alpha;s.afterglow=alpha;
    }
    for(let j=0;j<35;j++){
      const r=noise[j],u=fract(t*(.045+r.d*.028)+r.y);
      const x=w*(r.x+.04*u)+11*sin(r.p+t*.77),y=h*(.93-u*.76)+16*gust*r.b;
      const a=sin(Math.PI*u)*(.57+.32*sin(t*2.6+r.p));
      light(c,x,y,4.5+r.d*6,a,'gold');light(c,x,y,2.55,a,'white');
    }
  }
  // A staggered field of distant stars, with a few larger ones on an arc.
  function stars(s,t){
    const {w,h,c,image}=s;
    const horizon=image.y+image.height*.717,mountain=image.y+image.height*.39;
    const high=max(h*.26,mountain);
    for(let j=0;j<noise.length;j++){
      const r=noise[j],x=r.x*w;
      const band=.5+.18*cos(4.6*r.x+1.65);
      const y=(r.y*.96*(j%3===0?1:.38)+(j%3===0?0:band-.18))*high;
      const pulse=.53+.4*sin(t*(.72+r.d)+r.p);
      const a=(.33+.62*r.b)*pulse;
      c.fillStyle=j%5===0?'#ffe5b1':'#deeeff';c.globalAlpha=a;
      const size=.5+1.5*pow(r.a,3);
      c.fillRect(x,y,size,size);
      if(j%11===1)light(c,x,y,5+r.b*4,a*.66,j%3===0?'gold':'blue');
      if(j%51===0)flare(c,x,y,4+r.a*4,a,'blue');
    }
    const k=Math.floor(t/8.4),p=t%8.4;
    if(p<1.7){
      const u=p/1.7, a=pow(sin(Math.PI*u),1.85);
      const dx=-min(w*.49,486),dy=min(high*.64,154);
      const x=w*(k%2 ? .57 : 1.02)+dx*u, y=high*(k%2 ? .43 : .48)+u*dy*.81;
      const l=min(.45,u)*(.95-.25*u);
      const trail=c.createLinearGradient(x,y,x-dx*l-.01,y-dy*l);
      trail.addColorStop(0,'#fff5d8');trail.addColorStop(.2,'#c0e7ffbf');trail.addColorStop(1,'#8daaff00');
      c.globalAlpha=a;c.strokeStyle=trail;c.lineWidth=1.5;c.beginPath();c.moveTo(x,y);c.lineTo(x-dx*l,y-dy*l);c.stroke();
      flare(c,x,y,5.4,a,'blue');
      for(let j=0;j<23;j++){
        const r=noise[j],q=l*r.b;
        light(c,x-dx*q,y-dy*q+q*(10*r.d+12*sin(r.p)),1.9+r.a*1.5,a*(1-r.b),'blue');
      }
    }
    // Reflections align with the town lights in the cropped lake illustration.
    for(let j=0;j<94;j++){
      const r=noise[j],fade=r.d*r.d;
      const base=image.x+image.width*([.16,.353,.41,.438,.52,.62,.68,.75][j%8]);
      const x=base+(r.x-.5)*21+sin(r.p+t*1.8)*3;
      if(x<0||x>w)continue;
      const y=horizon+fade*image.height*.131;
      c.globalAlpha=(.42+.4*sin(t*(2+r.y)+r.p))*(1-fade);
      c.fillStyle=j%4===0?'#ffc380':'#ffdca3';
      c.fillRect(x,y,1+r.b*8+fade*5,.8+r.y*.76);
    }
    for(let j=0;j<(w<560?15:30);j++){
      const r=noise[j+46],u=fract(t*(.037+r.a*.052)+r.b);
      const x=w*r.x+sin(t*.8+r.p)*(18+u*12);
      const y=horizon+h*.14-u*h*.33+8*cos(r.p+t);
      const a=sin(Math.PI*u)*(.63+.33*cos(t*1.77+r.p));
      light(c,x,y,6+13*r.d,a*.63,'gold');light(c,x,y,3.6,a*.87,'white');
    }
  }
  function snow(s,t){
    const {c,w,h,gust}=s;
    for(let j=0;j<54;j++){
      const r=noise[j],q=fract(r.d+t*(.037+.057*r.a)),x=w*(r.x+.055*sin(t*.93+r.p)-q*.16);
      const y=h*q+6*sin(t*.8+r.p)+16*r.d*gust;
      const a=clamp(min(1-q,q)*5)*(.4+.45*r.b);
      light(c,x,y,3.5+6.3*r.d,a,'snow');
    }
    for(let j=0;j<9;j++){
      const r=noise[j+20],u=fract(t*(.063+.047*r.y)+r.b);
      const x=w*(.59+.41*r.x-u*.43)+35*sin(t*.95+r.p)+gust*17;
      const y=h*(.06+u*(portraitArt.matches ? .55 : .86))+h*.033*sin(t*1.76+r.a)+gust*r.d*14;
      petal(c,x,y,4+r.d*6,t*(1.85+r.y*.8)+r.p,sin(t*1.3+r.p)*.9-.71,sin(Math.PI*u)*.84,true);
    }
  }

  function response(s){
    const {c,t}=s;
    for(let j=s.events.length-1;j>=0;j--){
      const e=s.events[j],age=t-e.time;
      if(age>2.12){s.events.splice(j,1);continue}
      if(e.kind==='shell'){
        firework(c,e.x,e.y,min(s.w,s.h)*.134,age,'rose',true);
      }else if(e.kind==='water'){
        c.strokeStyle='#fff5c2';c.lineWidth=1.15;
        for(let i=0;i<3;i++){
          const p=(age-i*.21)/1.66;if(p<=0||p>1)continue;
          const r=(1-pow(1-p,2.5))*min(113,s.w*.26);
          c.globalAlpha=pow(1-p,1.7)*.82;
          c.beginPath();c.ellipse(e.x,e.y,r,r*.23,-.067,0,tau);c.stroke();
          for(let j=0;j<12;j++){
            const v=noise[j].p;
            light(c,e.x+cos(v)*r,e.y+(.23*sin(v)-.067*cos(v))*r,4,(1-p)*.67,'white');
          }
        }
      }else if(e.kind==='star'){
        for(let i=0;i<15;i++){
          const r=noise[i],k=1-exp(-age*2.35);
          const x=e.x+cos(r.p)*k*(24+45*r.b),y=e.y+sin(r.p)*k*38-age*12;
          flare(c,x,y,2.3+4*r.a,pow(1-age/2.12,2.5),'gold');
        }
      }
    }
  }

  // A few petals close to the camera pass in front of the book, never the copy.
  const foreground=document.createElement('div');
  foreground.className='foreground';
  foreground.setAttribute('aria-hidden','true');
  for(let i=0;i<5;i++){
    const p=document.createElement('i'), r=noise[13+i];
    p.style.cssText='left:'+(4+17*i)+'%;--delay:'+(-i*2.35)+'s;--t:'+(8.6+r.b*6)+'s;--r:'+(10+r.a*10)+'px';
    foreground.append(p);
  }
  one('#novel').append(foreground);
  const planes=[
    ['studio','.distance',sea],
    ['novel','#novel',forest],
    ['atlas','#atlas',map],
    ['sound','#sound',festival],
    ['crew','.night',stars],
    ['meet','#meet',snow],
    ['legal','.dawn',sea]
  ];
  let frame=0,previous=0,lastY=scrollY,running=false;
  const active=new Set(),all=[];
  const portraitArt=matchMedia('(max-width:720px) and (orientation:portrait),(max-aspect-ratio:3/4) and (max-width:1060px)');
  function measure(s){
    const w=s.canvas.clientWidth,h=s.canvas.clientHeight;
    if(!w||!h)return;
    const dpr=min(window.devicePixelRatio||1,1.62,sqrt(1040000/(w*h)));
    const W=Math.round(w*dpr),H=Math.round(h*dpr);
    if(W===s.canvas.width && H===s.canvas.height && w===s.w && h===s.h)return;
    s.w=w;s.h=h;s.canvas.width=W;s.canvas.height=H;
    s.c.setTransform(W/w,0,0,H/h,0,0);
    s.image=s.id==='crew'?cover(w,h,810/540,.5,.51):
      s.id==='legal'?cover(w,h,1672/941,.38,.65):
        cover(w,h,1672/941,portraitArt.matches ? .32:.30,portraitArt.matches ? .52:.54);
  }
  function draw(s,dt,velocity){
    if(!s.w)return;
    s.gust=clamp(s.gust*exp(-dt*3.45)+velocity*.14,-1,1);
    s.t+=dt;
    s.c.clearRect(0,0,s.w,s.h);
    s.render(s,s.t);response(s);
  }
  function loop(now){
    if(!running)return;
    const delta=now-previous;
    const interval=active.size>1?39:31;
    if(delta>=interval || !previous){
      const dt=previous?min(.08,delta*.001):0;
      const dy=clamp((scrollY-lastY)/max(50,innerHeight*.155),-1,1);
      lastY=scrollY;previous=now;
      for(const s of active)draw(s,dt,dy);
    }
    frame=requestAnimationFrame(loop);
  }
  function resume(){
    const next=active.size>0 && motion();
    if(running===next)return;
    running=next;
    cancelAnimationFrame(frame);previous=0;
    if(next){lastY=scrollY;frame=requestAnimationFrame(loop)}
    if(!root.classList.contains('moving')){
      for(const s of active)s.events.length=0;
      document.querySelectorAll('.lifted').forEach(seed=>seed.remove());
      for(const {node} of groups)node.getAnimations?.().forEach(a=>{
        if(!('animationName' in a))a.cancel();
      });
    }
  }
  function setVisible(s,yes){
    if(active.has(s)===yes)return;
    s.owner.classList.toggle('alive',yes);
    if(yes){
      active.add(s);measure(s);
      if(motion())draw(s,0,0);
    }else{
      active.delete(s);s.events.length=0;s.gust=0;
      s.w=0;s.canvas.width=s.canvas.height=1;
    }
    resume();
  }
  if(!window.IntersectionObserver || !window.ResizeObserver)return;
  const observer=new IntersectionObserver(entries=>{
    for(const e of entries){
      const s=all.find(a=>a.owner===e.target);
      if(s)setVisible(s,e.isIntersecting && e.intersectionRatio>=.012);
    }
  },{threshold:[0,.012]});
  const resize=new ResizeObserver(entries=>{
    for(const e of entries){
      const s=all.find(a=>a.canvas===e.target);
      if(s && active.has(s))measure(s);
    }
  });
  for(const [id,where,render] of planes){
    const owner=document.getElementById(id),target=one(where);
    const canvas=document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');canvas.className='air';canvas.width=canvas.height=1;
    const c=canvas.getContext('2d');if(!c)continue;
    target.append(canvas);
    const s={id,owner,canvas,c,render,w:0,h:0,t:id==='crew' ? 8.0 : id==='sound' ? .16 : 0,events:[],gust:0};
    if(id==='novel')s.beams=beams();
    if(id==='sound'){
      s.foil=document.createElement('span');
      s.foil.className='firelight';
      s.foil.setAttribute('aria-hidden','true');
      one('.vinyl').append(s.foil);
    }
    all.push(s);observer.observe(owner);resize.observe(canvas);
  }
  const mutations=new MutationObserver(resume);
  mutations.observe(root,{attributes:true,attributeFilter:['class']});
  document.querySelectorAll('dialog').forEach(dialog=>mutations.observe(dialog,{attributes:true,attributeFilter:['open']}));
  document.addEventListener('visibilitychange',resume);
  window.addEventListener('pageshow',resume);
  // A light brush over the slope bends neighbouring blades in sequence.
  // Work in meadow coordinates so the hand follows the cutout on narrow screens.
  const bank=one('.meadow'),grain=one('.seeds');
  const groups=Array.from(bank.querySelectorAll('.tuft'),node=>({
    node,x:node.parentNode.transform.baseVal.getItem(0).matrix.e
  }));
  let breezeTime=-1000,previousX=0,lastCheck=0;
  function brush(e,tap){
    const now=performance.now();
    if(!running||!active.has(all[0])||scrollY>12||!bank.animate||
       (!tap&&(now-lastCheck<60||now-breezeTime<760)))return false;
    lastCheck=now;
    const box=bank.getBoundingClientRect();
    const x=(e.clientX-box.left)/box.width,y=(e.clientY-box.top)/box.height;
    if(x<0||x>1||y>1||y<max(.39,.94-x*.674))return false;
    const dir=tap||e.clientX<previousX?-1:1;
    if(now-breezeTime<(tap?360:760))return true;
    breezeTime=now;
    for(const {node,x:anchor} of groups){
      const d=anchor/900-x;
      if(abs(d)>.25)continue;
      const bend=dir*(1-abs(d)*3.1)*28;
      node.animate([{rotate:'0deg'},{rotate:bend+'deg',offset:.22},
        {rotate:(-bend*.27)+'deg',offset:.57},{rotate:'0deg'}],
        {duration:1130,delay:abs(d)*1050,easing:'cubic-bezier(.22,.52,.15,1)'});
    }
    const painting=grain.getBoundingClientRect();
    for(let i=0;i<(tap?7:4);i++){
      const seed=document.createElement('i'),d=noise[i+32];
      seed.className='lifted';
      seed.style.cssText='left:'+(e.clientX-painting.left+d.x*44-22)+'px;top:'+(e.clientY-painting.top+(d.y-.5)*23)+'px;--span:'+(10+9*d.a)+'px';
      grain.append(seed);
      const reach=dir*(24+116*d.d),lift=67+d.a*96;
      const frame=(r,h,deg,a)=>({transform:'translate('+reach*r+'px,'+(-lift*h)+'px) rotate('+(dir*deg)+'deg)',opacity:a});
      const flight=seed.animate([frame(0,0,0,0),{...frame(.08,.37,37,.98),offset:.14},
        {...frame(.42,.75,114,.91),offset:.43},{...frame(.71,.95,163,.69),offset:.68},frame(1,1,213,0)],
        {duration:1850+d.y*1000,delay:d.b*115,easing:'ease-out'});
      flight.onfinish=flight.oncancel=()=>seed.remove();
    }
    return true;
  }
  one('.pin').addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'&&!e.buttons&&!e.target.closest('a,button'))brush(e,false);
    previousX=e.clientX;
  },{passive:true});
  // A tap on a picture is optional feedback. Never compete with a link,
  // scrolling, selection, a profile, the pause switch or a pinch gesture.
  document.addEventListener('click',e=>{
    if(!running||!motion()||!e.detail||e.defaultPrevented||e.target.closest('a,button,dialog,.copy,.letter-copy,.topbar,.rail,.directory')||window.getSelection()?.toString())return;
    const s=all.find(v=>active.has(v)&&v.owner.contains(e.target));
    if(!s||s.id==='legal'||(s.id==='studio'&&brush(e,true)))return;
    const box=s.canvas.getBoundingClientRect();
    const x=(e.clientX-box.left)*s.w/box.width,y=(e.clientY-box.top)*s.h/box.height;
    if(x<0||y<0||x>s.w||y>s.h)return;
    const p=s.image;
    const kind=s.id==='studio'&&y>p.y+p.height*.575?'water':
      s.id==='crew'?(y>p.y+p.height*.72?'water':'star'):
      s.id==='sound'?'shell':null;
    if(!kind)return;
    if(s.events.length>=3)s.events.shift();
    s.events.push({x,y,time:s.t,kind});
  },{passive:true});
})();
