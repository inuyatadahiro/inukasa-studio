/* The reader closes on the shelf's actual hinge. Use a flat composite throughout:
   only the paper and the cloth redraw. The soft contact shadow is cached. */
(() => {
  const clamp = (t) => Math.max(0, Math.min(1, t));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const part = (ms, a, b) => ease(clamp((ms - a) / (b - a)));
  const {sin, cos, PI, abs} = Math;
  const emit = (name) => window.dispatchEvent(new CustomEvent(name));
  const node = (parent, cls, kind = 'div') => {
    const el = document.createElement(kind);
    el.className = cls;
    parent.append(el);
    return el;
  };

  // Capture only the visible spread while it still has layout. The paper starts
  // slightly outside the viewport. Its original type is never reflowed to fit it.
  function capture(reader) {
    const rect = reader.getBoundingClientRect();
    let pages = [...reader.querySelectorAll('.pg.stf__item.--simple')].filter(p => p.offsetWidth);
    if (!pages.length) {
      const active = reader.querySelector('.pg.stf__item.--right, .pg.stf__item.--left');
      if (active) pages = [active];
    }
    const printed = pages.map(el => ({el, rect:el.getBoundingClientRect()}))
      .sort((a,b) => a.rect.left - b.rect.left);
    const spread = printed.length > 1;
    function print(parent, source, x, y, scale) {
      if (!source) return;
      const {el, rect:r} = source;
      const copy = node(parent, 'pg');
      copy.innerHTML = el.innerHTML;
      copy.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
      // The reverse-side ink is a baked canvas, which innerHTML alone loses.
      const canvases = el.querySelectorAll('canvas');
      copy.querySelectorAll('canvas').forEach((c, i) => {
        if (canvases[i]?.width && canvases[i].height) c.getContext('2d').drawImage(canvases[i],0,0);
      });
      Object.assign(copy.style, {
        width:r.width+'px', height:r.height+'px',
        transform:'translate('+(r.left-x)/scale+'px,'+(r.top-y)/scale+'px) scale('+1/scale+')'
      });
    }
    return {rect, spread, print, left:spread && printed[0], right:printed.at(-1)};
  }

  // A single cached fibre tile. Surface colour stays tied to the page normal
  // instead of a moving specular highlight. No per-frame noise generation.
  function grain(ctx) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 64;
    const g = tile.getContext('2d');
    let seed = 389;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i=0; i<520; ++i) {
      g.fillStyle = i%2 ? 'rgba(90,62,27,.041)' : 'rgba(255,251,232,.175)';
      g.fillRect(rnd()*64, rnd()*64, .6 + rnd()*2.4, .4 + rnd()*.62);
    }
    return ctx.createPattern(tile, 'repeat');
  }

  // Use only text from the current page for the faint ink on moving leaves.
  // Set lines at natural advance, without fillText's horizontal compression.
  function printInk(source, w, h) {
    const c = document.createElement('canvas');
    c.width = 2*w;
    c.height = 2*h;
    const g = c.getContext('2d');
    g.scale(2,2);
    g.fillStyle = grain(g);
    g.fillRect(15,24,w-30,h-48);
    g.fillStyle = '#463928';
    g.font = '8px "LXGW WenKai","Noto Serif SC","Songti SC",serif';
    const count = Math.max(1, Math.floor((w-44)/Math.max(1,g.measureText('田').width)));
    let y = 49;
    for (const para of source?.el.querySelectorAll('p') || []) {
      const chars = Array.from(para.textContent);
      for (let i=0; i<chars.length && y<h-25;) {
        const indent = i === 0 && !para.classList.contains('dlg') ? 2 : 0;
        const end = i+Math.max(1,count-indent);
        g.fillText(chars.slice(i,end).join(''),22+8*indent,y);
        y += 15;
        i = end;
      }
      y += 7;
    }
    return c;
  }

  // Sheets travel in little groups. Each upper/lower edge is an inextensible
  // strip whose tangent leads on pickup, trails in flight and eases flat on contact.
  const starts = [1080,1170,1238,1345,1476,1546,1653,1752,1814,1910,2020];
  const sheetEnd = 2730;
  function makeLeaves(box,w,h,shot,scale) {
    const paper = node(box,'turn-leaves','canvas');
    const res = Math.min(1.6,Math.max(1.12,scale*1.28));
    paper.width = Math.ceil(w*2.3*res);
    paper.height = Math.ceil(h*1.4*res);
    const ctx = paper.getContext('2d');
    const ink = printInk(shot.right,w,h);
    const n = 24;
    const row = () => new Float32Array(n+1);
    const xt=row(), yt=row(), xb=row(), yb=row();
    const lens = 930;
    const ox=paper.width/2, oy=paper.height/2;
    const step = (w-2.5)/n;
    function edge(X,Y,side,p,lift,lead,lag,twist) {
      let x=0, z=0;
      X[0]=0;
      Y[0]=side*(h/2-2);
      for (let j=1; j<=n; ++j) {
        const u=(j-.5)/n;
        const a = PI*(1-p) + (lag*(1+side*twist)-lead*(1-side*twist))*u**1.4
          + lift*(.13*sin(PI*u) + side*.068*u);
        const th = Math.min(PI,Math.max(0,a));
        x += step*cos(th);
        z += step*sin(th);
        const k = lens/(lens-z);
        X[j] = x*k;
        Y[j] = k*(side*(h/2-2) - (5+3*side)*sin(PI*u)*lift + 3*lift*u);
      }
    }
    // At grazing incidence a sheet can turn back on itself. Draw the two
    // visible surfaces on either side of that silhouette separately. Joining
    // the free corners directly to the spine would leave a bow-tie-shaped hole.
    function peak(X,dir) {
      let at=0;
      for(let j=1;j<=n;++j) if(dir*X[j]>dir*X[at]) at=j;
      return at;
    }
    function outline(t0,t1,b0,b1) {
      ctx.beginPath();
      ctx.moveTo(xt[t0],yt[t0]);
      for(let j=t0+1;j<=t1;++j) ctx.lineTo(xt[j],yt[j]);
      for(let j=b1;j>=b0;--j) ctx.lineTo(xb[j],yb[j]);
      ctx.closePath();
    }
    function surface(t0,t1,b0,b1,lift) {
      if(t0===t1 && b0===b1) return;
      const start=(xt[t0]+xb[b0])*.5, end=(xt[t1]+xb[b1])*.5;
      const side=end<start?-1:1;
      const span=Math.max(4,abs(end-start));
      const slope=(xt[t1]-xb[b1])/(yb[b1]-yt[t1]);
      outline(t0,t1,b0,b1);
      const light=ctx.createLinearGradient(start,0,start+side*span,side*span*slope);
      const shade=Math.round(lift*(side>0?18:32));
      light.addColorStop(0,t0+b0===0?'#bcac8f':'#b49f7d');
      light.addColorStop(.17,'rgb('+(238-shade)+','+(228-shade)+','+(206-shade)+')');
      light.addColorStop(.60,'rgb('+(248-shade)+','+(243-shade)+','+(229-shade)+')');
      light.addColorStop(.97,side<0?'#f1e9d7':'#fbf6e9');
      light.addColorStop(1,'#e3d7be');
      ctx.fillStyle=light;
      ctx.fill();
      ctx.strokeStyle='rgba(107,77,40,.4)';
      ctx.lineWidth=.58;
      ctx.stroke();
    }
    function sheet(u,i) {
      const p=ease(u), lift=sin(PI*p), f=sin(i*2.37);
      const lead=(.74+.10*f)*sin(PI*clamp(p/.34));
      const lag=(1.08+.12*f)*sin(PI*clamp((p-.16)/.84));
      const twist=.23+.12*cos(1.9*i);
      edge(xt,yt,-1,p,lift,lead,lag,twist);
      edge(xb,yb,1,p,lift,lead,lag,twist);
      const end=(xt[n]+xb[n])*.5;
      const spread=abs(end)/w;
      const side=end<0?-1:1;
      const dir=p<.5?-1:1;
      const top=peak(xt,dir), bottom=peak(xb,dir);
      if(spread>.24 && spread<.98) {
        ctx.save();
        ctx.translate(1+lift*6,1+lift*4);
        outline(0,n,0,n);
        ctx.fillStyle='rgba(72,45,21,'+(.108-.06*lift)+')';
        ctx.fill();
        ctx.restore();
      }
      surface(0,top,0,bottom,lift);
      surface(top,n,bottom,n,lift);
      if (top!==bottom || (top!==0 && top!==n)) return;
      // Project the text along the same curved edges. Skip nearly edge-on
      // and hidden pages. The blank final flyleaf covers the print on landing.
      const alpha=part(spread,.42,.83)*part(u,0,.15)*(1-part(u,.81,1));
      if (alpha<.015 || i===starts.length-1) return;
      ctx.save();
      ctx.globalAlpha=alpha*(side<0 ? .124 : .30);
      for(let j=0;j<n;j+=8) {
        const k=j+8;
        const dx=((xt[k]+xb[k])-(xt[j]+xb[j]))*.5;
        if (dx*side<1) continue;
        const dy=((yt[k]+yb[k])-(yt[j]+yb[j]))*.5;
        const skew=(xb[j]+xb[k]-xt[j]-xt[k])*.5;
        const sy=(yb[j]+yb[k]-yt[j]-yt[k])*.5;
        ctx.setTransform(res*dx,res*dy,res*skew,res*sy,
          ox+res*((xt[j]+xb[j]-skew)*.5),oy+res*(yt[j]+yb[j]-sy)*.5);
        ctx.drawImage(ink,j*ink.width/n,0,ink.width/3,ink.height,0,0,1,1);
      }
      ctx.restore();
    }
    let last=-Infinity;
    const phases = new Float32Array(starts.length);
    return ms => {
      if (ms-last<15 && ms<sheetEnd) return;
      last=ms;
      ctx.setTransform(res,0,0,res,ox,oy);
      ctx.clearRect(-ox/res,-oy/res,paper.width/res,paper.height/res);
      if(ms>=sheetEnd) { paper.style.visibility='hidden'; return; }
      for (let i=0; i<starts.length; i++) {
        phases[i]=(ms-starts[i])/(i===starts.length-1?710:655+29*sin(1.75*i));
      }
      for(let i=starts.length-1;i>=0;--i) {
        if(phases[i]>0 && phases[i]<.55) sheet(phases[i],i);
      }
      for(let i=0;i<starts.length;++i) {
        if(phases[i]>=.55 && phases[i]<1) sheet(phases[i],i);
      }
    };
  }

  // The bookmark is a chain in the moving binding's frame. Integrate at
  // 100 Hz even on 30/120 Hz displays. Only the stitched end follows the book.
  function makeRibbon(block,h,pose) {
    const ribbon = document.createElement('canvas');
    ribbon.className = 'turn-ribbon';
    block.before(ribbon);
    const len=h*.215, n=18, ds=len/n, dt=10;
    const width=(Math.ceil(len)+14)*2, height=width*.5+12;
    ribbon.width=2*width;
    ribbon.height=2*height;
    ribbon.style.cssText='width:'+width+'px;height:'+height+'px;left:'+(-width/2)+'px;top:-9px';
    const ctx=ribbon.getContext('2d');
    ctx.setTransform(2,0,0,2,width,18);
    const row=()=>new Float32Array(n+1);
    const simX=row(),simY=row(),px=row(),py=row(),wx=row(),wy=row();
    const x=row(),y=row();
    for (let i=1;i<=n;i++) {
      simX[i]=px[i]=-i*.4;
      simY[i]=py[i]=i*ds;
    }
    let time=0, prev=pose(0), lastDx=0, lastDy=0;
    function step() {
      time+=dt;
      const t=time*.001;
      const now=pose(time);
      const dx=(now.hx-prev.hx)/now.size, dy=(now.hy-prev.hy)/now.size;
      const ax=Math.max(-.42,Math.min(.42,dx-lastDx));
      const ay=Math.max(-.24,Math.min(.24,dy-lastDy));
      lastDx=dx; lastDy=dy; prev=now;
      // Weak air drag builds as the cover displaces air. Waves reach the
      // loose end later. Once behind the spine the bookmark comes to rest.
      const fan=part(time,1030,1590)*(1-part(time,2610,3200));
      const gust=sin(now.lid*PI)*.105;
      for (let i=1;i<=n;i++) {
        const u=i/n;
        const wind=(.056+.060*fan)*sin(4.8*t-3.45*u)+.035*sin(8.2*t-5.8*u)+gust;
        const vx=(simX[i]-px[i])*.951, vy=(simY[i]-py[i])*.949;
        px[i]=simX[i]; py[i]=simY[i];
        simX[i]+=vx-ax*.75-dx*.023+wind*(.55+.74*u)-.018+now.rot*.38;
        simY[i]+=vy-ay*.78+.414;
      }
      // Project back onto the segment lengths. A little bending resistance
      // at the head keeps the attachment from behaving like a ball joint.
      for (let pass=0;pass<7;pass++) {
        for(let j=1;j<=n;j++) {
          const i=pass%2 ? n+1-j : j;
          const vx=simX[i]-simX[i-1],vy=simY[i]-simY[i-1];
          const f=1-ds/(Math.sqrt(vx*vx+vy*vy)||1);
          const k=i===1?1:.5;
          simX[i]-=vx*f*k; simY[i]-=vy*f*k;
          if(i>1){ simX[i-1]+=vx*f*.5; simY[i-1]+=vy*f*.5; }
        }
      }
      // Remove the small accumulated stretch left by the finite solver.
      for(let i=1;i<=n;i++) {
        const vx=simX[i]-simX[i-1], vy=simY[i]-simY[i-1];
        const k=ds/(Math.sqrt(vx*vx+vy*vy)||1);
        simX[i]=simX[i-1]+vx*k;
        simY[i]=simY[i-1]+vy*k;
      }
    }
    function edge(s,begin,end,dir) {
      for(let i=begin;i!==end;i+=dir) ctx.lineTo(x[i]+s*wx[i],y[i]+s*wy[i]);
    }
    let last=-Infinity;
    return (ms,book) => {
      if (ms-last<13 && ms<4180) return;
      last=ms;
      while(time+dt<=ms) step();
      // As the book slides in, the tail passes under the text block and
      // behind the spine. Its physical length doesn't change.
      const tuck=part(ms,3610,4180);
      ribbon.style.transform='translate('+book.rx+'px,'+(book.ry-4-(len+6)*tuck)+'px)';
      if(tuck===1) { ribbon.style.visibility='hidden'; return; }
      ctx.clearRect(-width/2,-9,width,height);
      const t=time*.001;
      // Smooth the drawn tangents, keeping the weave supple at the fork.
      let tangent=0;
      for(let i=1;i<=n;i++) {
        const a=Math.max(0,i-3), b=Math.min(n,i+2);
        const target=Math.atan2(simX[b]-simX[a],Math.max(.6,simY[b]-simY[a]));
        tangent+=Math.max(-.145,Math.min(.145,(target-tangent)*.52));
        x[i]=x[i-1]+ds*sin(tangent)*(1-.75*tuck);
        y[i]=y[i-1]+ds*cos(tangent);
      }
      const satin=ctx.createLinearGradient(0,0,0,len);
      satin.addColorStop(0,'#55161a');
      for(let i=0;i<=n;i++) {
        const a=Math.max(0,i-1), b=Math.min(n,i+1);
        const vx=x[b]-x[a], vy=y[b]-y[a], u=i/n;
        const turn=.89*sin(t*4.2-u*4.8)*u+book.yaw*(.76-.34*u)+.31*sin(7*u-2.8*t);
        const k=4.55*(.29+.71*abs(cos(turn)))/Math.max(.1,Math.sqrt(vx*vx+vy*vy));
        wx[i]=k*vy; wy[i]=-k*vx;
        if(i && i%3===0) {
          const l=Math.round(144+37*cos(7.1*u-4*t)+17*sin(12*u-5*t));
          satin.addColorStop(u,'rgb('+l+','+Math.round(l*.206)+','+Math.round(l*.232)+')');
        }
      }
      ctx.beginPath();
      edge(-1,0,n+1,1);
      ctx.lineTo(x[n-2],y[n-2]);
      edge(1,n,-1,-1);
      ctx.closePath();
      ctx.fillStyle=satin;
      ctx.fill();
      ctx.lineWidth=.7;
      ctx.strokeStyle='rgba(77,13,16,.62)';
      ctx.stroke();
      ctx.lineWidth=.46;
      ctx.strokeStyle='rgba(255,198,131,.64)';
      for(const s of [-.72,.72]) {
        ctx.beginPath(); edge(s,0,n+1,1); ctx.stroke();
      }
      ctx.strokeStyle='rgba(71,19,14,.23)';
      ctx.beginPath();
      for(let i=1;i<n-1;i++) {
        ctx.moveTo(x[i]-wx[i],y[i]-wy[i]);
        ctx.lineTo(x[i]+wx[i],y[i]+wy[i]);
      }
      ctx.stroke();
    };
  }

  // Project each plane around the same moving vanishing line. When docked
  // the line coincides with the bottom of the spine, as on the CSS shelf.
  function plane(el, slope, depth, dz, offset, horizon, pitch, baseY=0) {
    const skew=horizon*dz+pitch;
    el.style.transform='matrix3d('+[
      slope,skew,0,dz, 0,1,0,0, 0,0,1,0,
      offset,horizon*(depth-1)+baseY,0,depth
    ].join(',')+')';
  }
  let running = false;
  function close({target, reader, wrap, scrim}) {
    if (running) return;
    const shot = capture(reader);
    const stage = wrap.querySelector('#stage');
    const lock = target.closest('.drawer');
    const viewport = target.closest('.drawer__body');
    const box = target.querySelector('.b3d__box');
    const w = box.offsetWidth, h = box.offsetHeight;
    const spec = getComputedStyle(target);
    const restZ = parseFloat(spec.getPropertyValue('--dz')) || 0;
    const tilt = parseFloat(spec.getPropertyValue('--rz')) || 0;
    const thick = parseFloat(spec.getPropertyValue('--t-rest'));
    const lens = parseFloat(spec.perspective) || 1700;
    const {x,y,width:vw,height:vh} = shot.rect;
    // A single lens for both axes. At frame zero the page bleeds outside
    // the screen and the original glyph coordinates are exactly preserved.
    const cx=x+vw/2, cy=y+vh/2;
    const fill=Math.max(vw/(shot.spread?2*w:w),vh/h);
    const fit=Math.min(vw*.458/w,vh*.68/h);
    const held=Math.max(fit,Math.min(1.055,vw*.60/w,vh*.73/h));
    const mark=node(target,'return-pin');
    const rig=node(stage,'flight-book');
    rig.style.cssText = target.style.cssText;
    rig.style.removeProperty('opacity');
    rig.style.removeProperty('display');
    rig.style.setProperty('--w',w+'px');
    rig.style.setProperty('--t',thick+'px');
    rig.style.setProperty('--h',h+'px');
    rig.setAttribute('aria-hidden','true');
    rig.inert=true;
    // Rasterize this soft shadow only once. Scaling an oversized CSS
    // gradient with the camera is costly in a software compositor.
    const shadow=node(rig,'turn-shade','canvas');
    shadow.width=shadow.height=96;
    const brush=shadow.getContext('2d'), glow=brush.createRadialGradient(48,48,0,48,48,48);
    glow.addColorStop(0,'#160a00b3');
    glow.addColorStop(.5,'#190d0370');
    glow.addColorStop(.8,'#1e100825');
    glow.addColorStop(1,'rgba(30,16,8,0)');
    brush.fillStyle=glow;brush.fillRect(0,0,96,96);
    const block=node(rig,'turn-block');
    const pages=node(rig,'turn-spread');
    const inner=node(pages,'turn-inner');
    const left=node(pages,'turn-left');
    const right=node(pages,'turn-right');
    const joint=node(pages,'turn-joint');
    const contact=node(pages,'turn-contact');
    // Clone just the preloaded art and lettering, not the CSS 3D box.
    const lip=node(rig,'turn-lip');
    const cover = box.querySelector('.b3d__front').cloneNode(true);
    const spine = box.querySelector('.b3d__spine').cloneNode(true);
    rig.append(cover,spine);
    const art = cover.querySelector('img');
    if (art?.decode) art.decode().catch(() => {});
    target.style.visibility = 'hidden';
    wrap.classList.remove('gone');
    const pin = mark.getBoundingClientRect();
    const endDepth = 1-(restZ+w/2)/lens;
    const angle = tilt*PI/180;
    let endX, endY, cropped, clip;
    function measureShelf(p) {
      const bounds=viewport.getBoundingClientRect();
      endX=p.x+cos(angle)*thick/(2*endDepth);
      endY=p.y+sin(angle)*thick/(2*endDepth);
      cropped=bounds.bottom < p.y+1 || bounds.top > p.y-h/endDepth;
      clip=[bounds.top,innerWidth-bounds.right,innerHeight-bounds.bottom,bounds.left];
      if(!cropped) stage.style.clipPath='';
    }
    measureShelf(pin);
    const pageTop=cy-h*fill/2, fold=cx-(shot.spread?0:w*fill/2);
    shot.print(right,shot.right,fold,pageTop,fill);
    const endpaper=node(right,'turn-flyleaf');
    if (shot.left) shot.print(left,shot.left,fold-w*fill,pageTop,fill);
    else node(left,'blank-seal').textContent='陟遐';
    const fromWidth=innerWidth, fromHeight=innerHeight;
    const portrait=fromHeight>=fromWidth;
    let raf,timer,leaves,ribbon,finished=false;
    const stopAt=4380;
    const start=performance.now();

    // Frame around the binding while the left board turns. Camera travel is
    // logarithmic in apparent size. Transfer weight from the fore-edge to the
    // spine on contact, then slide the last few pixels into the measured slot.
    function pose(ms) {
      const pull=part(ms,0,1330);
      const lid=part(ms,2220,3070);
      const reframe=part(ms,2260,3170);
      const flight=part(ms,2980,4210);
      const turn=part(ms,3060,4200);
      const yaw=turn*PI*.5;
      const arc=sin(PI*flight);
      const lift=sin(PI*lid);
      const press=part(ms,2900,3060)*(1-part(ms,3060,3360));
      const size=fill*Math.pow(fit/fill,pull)*Math.pow(held/fit,part(ms,2200,3300))
        *Math.pow(1/held,part(ms,3240,4210));
      // Keep the full-screen text axis aligned. Roll only after the page
      // fan has settled, when the book is small and the board takes its weight.
      const roll=part(ms,2720,3080)*(1-flight);
      const rot=(-1.2*roll+.7*press-2.9*arc)*PI/180 + angle*turn;
      const open=shot.spread?0:1-part(ms,60,1210);
      const center=cx-w*size*.5*(open+reframe);
      const foot=cy+size*(h*.5-8*pull-5*lift+3.5*press);
      const hx=mix(center,endX,flight)+Math.min(18,vw*.025)*arc;
      const hy=mix(foot,endY,flight)-Math.min(25,vh*.032)*arc;
      const pitch=.213*part(ms,2330,3010)*(1-part(ms,3210,4110));
      const rx=7*cos(yaw)-.48*thick*sin(yaw);
      const ry=4+.5*thick*pitch*cos(yaw);
      return {hx,hy,size,rot,pull,lid,yaw,flight,pitch,rx,ry};
    }
    function paint(ms) {
      const book=pose(ms);
      const {hx,hy,size,rot,pull,lid,yaw,flight,pitch}=book;
      rig.style.transform='translate('+hx+'px,'+hy+'px) rotate('+rot+'rad) scale('+size+')';
      const sinY=sin(yaw),cosY=cos(yaw);
      const d=1+(endDepth-1)*sinY;
      const a=yaw-(1-lid)*PI;
      const ca=cos(a),sa=sin(a);
      const horizon=-h*.46*(1-flight);
      const side=Math.max(0,-ca);
      const width=(1+side)*cosY + thick/w*sinY;
      shadow.style.transform='translate('+((cosY-side)*w/2-thick*sinY/2+6)+'px,12px) scaleX('+(width+.16)+')';
      shadow.style.opacity=String(part(ms,460,1300)*(1-part(ms,3780,4210)));
      if (ms<3070) {
        joint.style.opacity=String(pull*(1-part(ms,2290,2820)));
        left.style.opacity=String(1-part(ms,2050,2210));
        endpaper.style.opacity=String(part(ms,1640,1730));
        contact.style.opacity=String(part(ms,2390,2780)*(1-part(ms,3000,3070)));
        contact.style.transform='scaleX('+(.06+.94*Math.max(0,ca))+')';
        if(ms>460 && ms<sheetEnd && !leaves) leaves=makeLeaves(pages,w,h,shot,fit);
      }
      if(leaves && ms>=starts[0]) {
        leaves(ms);
        if(ms>=sheetEnd) leaves=null;
      }
      if(!ribbon && ms>0 && ms<4180) {
        ribbon=makeRibbon(block,h,pose);
      }
      if(ribbon) {
        ribbon(ms,book);
        if(ms>=4180) ribbon=null;
      }

      // Only draw the near face. Fixed paint order avoids an edge flash
      // where a nearly singular cover would otherwise change sides.
      const inside=ms>=2000 && ca<-.002 && lid<.5;
      inner.style.visibility=inside?'visible':'hidden';
      if(inside) plane(inner,ca,1,sa/lens,0,horizon,pitch*sa);
      lip.style.visibility=sa<-.03?'visible':'hidden';
      if (sa<-.03) {
        const edgeX=ca*w+sa*1.75;
        plane(lip,-sa,1+sa*w/lens,ca/lens,edgeX,horizon,pitch*ca,pitch*w*sa);
      }
      cover.style.visibility=ca>.002?'visible':'hidden';
      if(ca>.002) plane(cover,ca,d,sa/lens,0,horizon,pitch*sa);
      spine.style.visibility=sinY>.002?'visible':'hidden';
      if(sinY>.002) {
        plane(spine,sinY,d+thick*cosY/lens,-cosY/lens,-thick*sinY,horizon,-cosY*pitch,thick*cosY*pitch);
      }
      const slope=pitch+horizon/lens;
      block.style.visibility=slope>.002?'visible':'hidden';
      if(slope>.002) block.style.transform='matrix3d('+[
        cosY,sinY*slope,0,sinY/lens, -sinY,cosY*slope,0,cosY/lens,
        0,0,1,0, 0,horizon*(d-1),0,d
      ].join(',')+')';
      pages.style.visibility=ms<3070?'visible':'hidden';
      if(ms>=3000 && ms<3070) pages.style.opacity=String(1-part(ms,3000,3070));
      scrim.style.opacity=String((.35+.65*pull)*(1-part(ms,3090,4210)));
      // The adjoining volume may lean over the returned spine. Restore its
      // actual stacking order only when both spines already coincide.
      if(ms>=4210) {
        target.style.visibility='';
        rig.style.opacity=String(1-part(ms,4210,stopAt));
      }
      if(cropped && ms>3810) {
        const k=part(ms,3810,4210);
        stage.style.clipPath='inset('+clip.map(v=>Math.max(0,k*v)+'px').join(' ')+')';
      }
    }
    function finish() {
      if(finished) return;
      finished=true;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      window.removeEventListener('resize',resize);
      document.removeEventListener('visibilitychange',visibility);
      target.style.visibility='';
      lock.inert=false;
      wrap.classList.add('gone');
      rig.remove();
      mark.remove();
      stage.style.clipPath='';
      scrim.style.opacity='0';
      running=false;
      emit('book:shelved');
    }
    function resize() {
      // Chrome's address bar changes the height without an orientation change.
      // Preserve the timeline and refresh the landing coordinates if it moves.
      if(Math.abs(innerWidth-fromWidth)>1 || (innerHeight>=innerWidth)!==portrait) {
        finish();
      } else {
        measureShelf(mark.getBoundingClientRect());
      }
    }
    function visibility() { if(document.hidden) finish(); }
    function tick(now) {
      try {
        const ms=Math.max(0,now-start);
        paint(ms);
        if(ms>=stopAt) {
          target.style.visibility='';
          raf=requestAnimationFrame(finish);
        } else raf=requestAnimationFrame(tick);
      } catch(error) { finish(); console.error(error); }
    }
    running=true;
    lock.inert=true;
    try { paint(0); } catch(e) { finish(); throw e; }
    reader.classList.remove('on');
    window.addEventListener('resize',resize);
    document.addEventListener('visibilitychange',visibility);
    timer=setTimeout(finish,stopAt+1200);
    emit('book:closing');
    raf=requestAnimationFrame(tick);
  }
  window.closingBridge={close};
})();
