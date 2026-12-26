/* A single contextual glossary popover; fetched once from static hosting, never from account APIs. */
(() => {
  let dataPromise, origin=null, seq=0, keyboardMode=false, frame=0;
  const dlg=document.createElement('dialog');
  dlg.id='codex-glossary-dialog';dlg.setAttribute('aria-labelledby','codex-glossary-title');
  dlg.setAttribute('aria-modal','false');dlg.tabIndex=-1;
  const close=document.createElement('button');close.type='button';close.className='glossary-close';close.textContent='×';close.setAttribute('aria-label','关闭术语详情');
  const cat=document.createElement('p');cat.className='glossary-category';
  const title=document.createElement('h2');title.id='codex-glossary-title';
  const body=document.createElement('p');body.className='glossary-body';body.setAttribute('aria-live','polite');
  const details=document.createElement('details');
  const summary=document.createElement('summary');summary.textContent='计算公式';
  const formula=document.createElement('p');formula.className='glossary-formula';
  details.append(summary,formula);dlg.append(close,cat,title,body,details);document.body.append(dlg);
  const read=()=>dataPromise ||= fetch('/codex/glossary.v1.json?v=3',{cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('glossary unavailable');return r.json()}).then(o=>new Map(o.entries.map(e=>[e.name,e]))).catch(e=>{dataPromise=null;throw e});
  const dismiss=(restore=false)=>{
    seq++;cancelAnimationFrame(frame);
    const previous=origin;origin=null;dlg.removeAttribute('open');
    if(previous){previous.setAttribute('aria-expanded','false');if(restore&&previous.isConnected)previous.focus({preventScroll:true});}
  };
  // Positioned to the exact text the reader tapped, including words in another tooltip.
  function position(){
    if(!origin?.isConnected||!dlg.open)return;
    const owner=origin.closest('#tip');if(owner&&!owner.classList.contains('on')){dismiss(false);return;}
    const rect=origin.getBoundingClientRect(), viewport=window.visualViewport;
    const left=viewport?.offsetLeft||0,top=viewport?.offsetTop||0,width=viewport?.width||innerWidth,height=viewport?.height||innerHeight;
    const right=left+width,bottom=top+height,pad=12,gap=7;
    if(rect.bottom<top||rect.top>bottom){dismiss(false);return;}
    const w=Math.min(286,width-pad*2);
    dlg.style.width=w+'px';
    dlg.style.maxHeight=Math.min(360,height-pad*2)+'px';
    const natural=dlg.offsetHeight;
    const below=bottom-rect.bottom-gap-pad,above=rect.top-top-gap-pad;
    const downward=below>=natural||below>=above;
    const available=downward?below:above;
    dlg.style.maxHeight=Math.min(360,Math.max(84,available),height-pad*2)+'px';
    const h=dlg.offsetHeight;
    const x=Math.max(left+pad,Math.min(rect.left+(rect.width-w)/2,right-w-pad));
    const y=Math.max(top+pad,Math.min(downward?rect.bottom+gap:rect.top-h-gap,bottom-h-pad));
    dlg.style.left=x+'px';dlg.style.top=y+'px';dlg.dataset.placement=downward?'below':'above';
  }
  const schedulePosition=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(position);};
  details.addEventListener('toggle',schedulePosition);
  close.addEventListener('click',e=>{e.stopPropagation();dismiss(keyboardMode||e.detail===0);});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&dlg.open){e.preventDefault();e.stopImmediatePropagation();dismiss(true);}
  },true);
  window.addEventListener('scroll',schedulePosition,{passive:true});
  window.addEventListener('resize',schedulePosition,{passive:true});
  window.visualViewport?.addEventListener('resize',schedulePosition,{passive:true});
  document.addEventListener('scroll',e=>{if(dlg.open&&e.target?.id==='tip')schedulePosition();},{capture:true,passive:true});
  async function show(el,viaKeyboard){
    if(dlg.open&&el===origin){dismiss(viaKeyboard);return;}
    if(origin)origin.setAttribute('aria-expanded','false');
    const n=++seq;origin=el;keyboardMode=viaKeyboard;el.setAttribute('aria-expanded','true');
    el.closest('#tip')?.dispatchEvent(new Event('codex-keep-open'));
    const color=getComputedStyle(el).color;dlg.style.setProperty('--glossary-color',color);
    const label=el.dataset.glossaryLabel||el.dataset.glossary;
    const icon=el.querySelector('.codex-skill-icon')?.cloneNode(true);
    title.replaceChildren(...(icon?[icon]:[]),document.createTextNode(label));cat.textContent='术语详情';body.textContent='正在加载…';details.open=false;details.hidden=true;
    dlg.dataset.keyboard=String(viaKeyboard);dlg.setAttribute('open','');position();
    if(viaKeyboard)dlg.focus({preventScroll:true});
    try{
      const entry=(await read()).get(el.dataset.glossary);if(n!==seq||!dlg.open)return;
      if(!entry)throw Error('unknown term');
      cat.textContent=entry.category;
      const contextual=/^(?:火|火焰|地火|雷|雷电|冰|水|风|土|光|暗|空间|精神|净|毒|明晦)(?:属性)?(?:元素精通|精通|攻击力|攻击|伤害|抗性)$/.test(label);
      title.replaceChildren(...(icon?[icon]:[]),document.createTextNode(contextual?label:entry.name));
      body.textContent=entry.summary;
      formula.textContent=(entry.formula||'').replace(/；/g,'；\n');details.hidden=!entry.formula;
      position();
    }catch{if(n===seq&&dlg.open){body.textContent='术语暂时无法加载，请关闭后重试。';position();}}
  }
  document.addEventListener('click',e=>{
    const el=e.target.closest?.('button.codex-glossary-link[data-glossary]');
    if(el){e.preventDefault();e.stopImmediatePropagation();show(el,e.detail===0);return;}
    if(dlg.open&&!dlg.contains(e.target))dismiss(false);
  },true);
})();
