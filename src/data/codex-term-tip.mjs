// Shared nonmodal talent detail: hover previews, click pins, and nested glossary stays open.
export function bindCodexTermTip(tip, show, hide) {
  let anchor=null, pinned=false, timer=0;
  tip.setAttribute('role','dialog');
  tip.setAttribute('aria-label','词条详情');
  tip.setAttribute('aria-hidden','true');
  tip.tabIndex=-1;
  const cancel=()=>{clearTimeout(timer);timer=0;};
  const close=(restore=false)=>{
    cancel();const old=anchor;anchor=null;pinned=false;hide();
    tip.setAttribute('aria-hidden','true');
    if(old)old.setAttribute('aria-expanded','false');
    if(restore&&old?.isConnected){old.focus({preventScroll:true});}
  };
  const deferClose=()=>{cancel();if(!pinned)timer=setTimeout(()=>{if(!tip.matches(':hover')&&!tip.contains(document.activeElement))close();},240);};
  const open=(el,pin=false)=>{
    cancel();
    if(anchor===el&&tip.classList.contains('on')){pinned=pinned||pin;return;}
    if(anchor)anchor.setAttribute('aria-expanded','false');
    anchor=el;pinned=pin;show(el);
    tip.setAttribute('aria-hidden','false');el.setAttribute('aria-expanded','true');
    const closer=document.createElement('button');
    closer.type='button';closer.className='codex-tip-close';closer.textContent='×';closer.setAttribute('aria-label','关闭词条详情');
    closer.addEventListener('click',e=>{e.stopPropagation();closeWithFocus();});
    tip.prepend(closer);
  };
  document.querySelectorAll('.term').forEach(el=>{el.setAttribute('aria-haspopup','dialog');el.setAttribute('aria-expanded','false');});
  let restoring=false;
  const closeWithFocus=()=>{restoring=true;close(true);restoring=false;};
  document.addEventListener('mouseover',e=>{const el=e.target.closest?.('.term');if(el&&!pinned&&!el.contains(e.relatedTarget))open(el);});
  document.addEventListener('mouseout',e=>{const el=e.target.closest?.('.term');if(el&&!el.contains(e.relatedTarget)&&!tip.contains(e.relatedTarget))deferClose();});
  tip.addEventListener('mouseenter',cancel);
  tip.addEventListener('mouseleave',e=>{if(!anchor?.contains(e.relatedTarget))deferClose();});
  tip.addEventListener('codex-keep-open',()=>{pinned=true;cancel();});
  document.addEventListener('focusin',e=>{const el=e.target.closest?.('.term');if(el&&!restoring&&!pinned)open(el);else if(tip.contains(e.target))cancel();});
  document.addEventListener('focusout',e=>{if(e.target.closest?.('.term')&&!tip.contains(e.relatedTarget))deferClose();});
  document.addEventListener('click',e=>{
    const el=e.target.closest?.('.term');
    if(el){open(el,true);if(e.detail===0)tip.focus({preventScroll:true});}
    else if(tip.contains(e.target)){pinned=true;cancel();}
    else if(!e.target.closest?.('#codex-glossary-dialog'))close();
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&anchor&&!document.getElementById('codex-glossary-dialog')?.open){e.preventDefault();closeWithFocus();}});
  window.addEventListener('scroll',()=>{if(!document.getElementById('codex-glossary-dialog')?.open)close();},{passive:true});
}
