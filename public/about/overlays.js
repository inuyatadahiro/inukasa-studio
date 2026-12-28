'use strict';
(()=>{
const $=(s,at=document)=>at.querySelector(s);
const all=(s,at=document)=>Array.from(at.querySelectorAll(s));
let opener;
all('[data-open]').forEach(button=>{
  button.setAttribute('aria-haspopup','dialog');
  button.onclick=()=>{
    const current=$('dialog[open]');
    if(!current)opener=button;
    if(current)current.close();
    const dialog=document.getElementById(button.dataset.open);
    const start=button.querySelector('.cameo')?.getBoundingClientRect();
    dialog.showModal();dialog.scrollTop=0;
    if(start && dialog.animate && document.documentElement.classList.contains('moving')){
      const rect=dialog.getBoundingClientRect();
      const origin=(start.left+start.width/2-rect.left)+'px '+(start.top+start.height/2-rect.top)+'px';
      const timing={duration:560,easing:'cubic-bezier(.16,.86,.27,1)'};
      dialog.animate([
        {transformOrigin:origin,transform:'scale(.72)',opacity:0},
        {transformOrigin:origin,transform:'scale(1.012)',opacity:1,offset:.62},
        {transformOrigin:origin,transform:'scale(1)',opacity:1}
      ],timing);
      dialog.querySelector('.byline .cameo')?.animate([
        {transform:'scale(.7) rotate(-8deg)'},
        {transform:'scale(1.08) rotate(2deg)',offset:.52},
        {transform:'scale(1)'}
      ],{...timing,duration:720});
    }
    $('.close',dialog).focus({preventScroll:true});
  }
});
all('dialog').forEach(dialog=>{
  $('.close',dialog).onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    if(e.target===dialog || e.target.closest('a[href]'))dialog.close();
  });
  dialog.addEventListener('close',()=>{
    if(!$('dialog[open]'))opener?.focus({preventScroll:true});
  });
});
all('dialog form').forEach(form=>{
  const result=$('.result',form);
  form.addEventListener('input',e=>{
    result.replaceChildren();
    if(e.target.required)e.target.setCustomValidity(e.target.value.trim()?'':'请填写内容');
  });
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const title='犬笠工作室 · '+$('h2',form).textContent;
    const lines=[title,''];
    for(const [key,val] of new FormData(form))if(val.trim())lines.push(key+'\n'+val.trim()+'\n');
    const draft=lines.join('\n');result.replaceChildren();
    if(e.submitter?.value==='download'){
      const a=document.createElement('a');a.download=title+'.txt';
      a.href=URL.createObjectURL(new Blob(['\uFEFF',draft],{type:'text/plain;charset=utf-8'}));
      document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(a.href),30000);
      result.textContent='已生成文本，可在下载中查看。';
    }else{
      try{await navigator.clipboard.writeText(draft);result.textContent='已复制到剪贴板，尚未发送。'}
      catch{
        result.textContent='浏览器未允许自动复制，可以长按下方文字复制。';
        const area=document.createElement('textarea');
        area.readOnly=true;area.value=draft;area.setAttribute('aria-label','草稿全文');
        result.append(area);area.focus();area.select();
      }
    }
    result.scrollIntoView({block:'nearest'});
  });
});

})();
