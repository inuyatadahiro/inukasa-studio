/* Shared glossary for character and artifact pages. One lazy static fetch, no account/API calls. */
(() => {
  let dataPromise, origin, seq=0;
  const dlg=document.createElement('dialog');
  dlg.id='codex-glossary-dialog';
  dlg.setAttribute('aria-labelledby','codex-glossary-title');
  const close=document.createElement('button');close.type='button';close.className='glossary-close';close.textContent='×';close.setAttribute('aria-label','关闭术语详情');
  const cat=document.createElement('p');cat.className='glossary-category';
  const title=document.createElement('h2');title.id='codex-glossary-title';
  const body=document.createElement('p');body.className='glossary-body';
  const details=document.createElement('details');
  const summary=document.createElement('summary');summary.textContent='计算公式';
  const formula=document.createElement('p');formula.className='glossary-formula';
  details.append(summary,formula);dlg.append(close,cat,title,body,details);document.body.append(dlg);
  const read=()=>dataPromise ||= fetch('/codex/glossary.v1.json',{cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('glossary unavailable');return r.json()}).then(o=>new Map(o.entries.map(e=>[e.name,e]))).catch(e=>{dataPromise=null;throw e});
  const dismiss=()=>{seq++;dlg.close();};
  close.addEventListener('click',dismiss);
  dlg.addEventListener('cancel',()=>{seq++;});
  dlg.addEventListener('close',()=>{if(origin?.isConnected)origin.focus({preventScroll:true});});
  dlg.addEventListener('click',e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();}});
  async function show(el){
    const n=++seq;origin=el;el.closest('#tip')?.dispatchEvent(new Event('codex-keep-open'));
    const color=getComputedStyle(el).color;dlg.style.setProperty('--glossary-color',color);
    const label=el.dataset.glossaryLabel||el.dataset.glossary;
    const icon=el.querySelector('.codex-skill-icon')?.cloneNode(true);
    title.replaceChildren(...(icon?[icon]:[]),document.createTextNode(label));cat.textContent='术语详情';body.textContent='正在加载…';details.open=false;details.hidden=true;
    if(!dlg.open)dlg.showModal();
    close.focus({preventScroll:true});
    try{
      const entry=(await read()).get(el.dataset.glossary);if(n!==seq||!dlg.open)return;
      if(!entry)throw Error('unknown term');
      cat.textContent=entry.category;
      const contextual=/^(?:火|火焰|地火|雷|雷电|冰|水|风|土|光|暗|空间|精神|净|毒|明晦)(?:属性)?(?:元素精通|精通|攻击力|攻击|伤害|抗性)$/.test(label);
      title.replaceChildren(...(icon?[icon]:[]),document.createTextNode(contextual?label:entry.name));
      body.textContent=entry.summary;
      formula.textContent=(entry.formula||'').replace(/；/g,'；\n');details.hidden=!entry.formula;
    }catch{if(n===seq&&dlg.open)body.textContent='术语暂时无法加载，请关闭后重试。';}
  }
  document.addEventListener('click',e=>{
    const el=e.target.closest?.('button.codex-glossary-link[data-glossary]');
    if(!el)return;e.preventDefault();e.stopImmediatePropagation();show(el);
  },true);
})();
