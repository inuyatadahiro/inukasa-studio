'use strict';
(()=>{
  const form=document.querySelector('#application'),parts=Array.from(form.querySelectorAll('section'));
  const steps=document.querySelectorAll('.steps li'),tips=[
    '喜欢画谁？也可以聊聊你习惯的画法和工具。',
    '想做一段角色动作，还是把一场戏画成分镜？',
    '想为哪一段故事写曲子、配音或设计音效？',
    '说说你打算怎么参与，有个大致的想法就好。'
  ];
  const result=form.querySelector('.result'),idea=form.querySelector('#idea'),count=form.querySelector('.count');
  let step=0,letter='';
  const update=()=>{
    count.textContent=idea.value.length+' / 1200';
    const pick=Array.from(form.querySelectorAll('[type=radio]')).findIndex(el=>el.checked);
    if(pick!==-1)form.querySelector('#guide').textContent=tips[pick];
    for(const el of form.querySelectorAll('textarea[required],input[required]:not([type=radio])')){
      el.setCustomValidity(el.value && !el.value.trim()?'请填写内容。':'');
    }
  };
  function preview(){
    const proof=document.querySelector('#proof');
    const fields=Array.from(new FormData(form)).map(([k,v])=>[k,v.trim()]).filter(([,v])=>v);
    letter='犬笠工作室 · 加入我们\n\n'+fields.map(([k,v])=>k+'\n'+v).join('\n\n');
    const download=document.querySelector('#download');
    if(download.hasAttribute('href'))URL.revokeObjectURL(download.href);
    download.href=URL.createObjectURL(new Blob(['\ufeff',letter],{type:'text/plain;charset=utf-8'}));
    proof.replaceChildren();
    fields.forEach(([k,v])=>{
      const label=document.createElement('dt'),value=document.createElement('dd');
      label.textContent=k;value.textContent=v;proof.append(label,value);
    });
  }
  function move(n,initial=false){
    step=n;
    result.replaceChildren();
    parts.forEach((panel,i)=>{
      panel.hidden=i!==n;
      panel.querySelectorAll('input,select,textarea,button').forEach(el=>el.disabled=i!==n);
      steps[i].classList.toggle('done',i<n);
      if(i===n)steps[i].setAttribute('aria-current','step');else steps[i].removeAttribute('aria-current');
    });
    if(!initial){
      parts[n].querySelector('h2').focus({preventScroll:true});
      document.querySelector('.sheet').scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  form.addEventListener('input',update);
  form.addEventListener('submit',e=>{
    e.preventDefault();
    if(step===2)return;
    update();
    if(!form.reportValidity())return;
    if(step===1){
      parts[0].querySelectorAll('input,textarea').forEach(el=>el.disabled=false);
      preview();
    }
    move(step+1);
  });
  form.querySelectorAll('[data-step]').forEach(el=>el.onclick=()=>move(Number(el.dataset.step)));
  document.querySelector('#copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(letter);result.textContent='已复制申请，尚未发送。'}
    catch{
      const area=document.createElement('textarea');
      area.readOnly=true;area.value=letter;area.setAttribute('aria-label','申请全文');
      result.textContent='请长按下方文字复制。';result.append(area);area.focus();area.select();
    }
    result.scrollIntoView({block:'nearest'});
  };
  document.querySelector('#download').onclick=()=>{
    result.textContent='已生成申请文本，尚未发送。';
    result.scrollIntoView({block:'nearest'});
  };
  document.querySelector('.topbar [aria-current="page"]').onclick=e=>{
    e.preventDefault();document.querySelector('.sheet').scrollIntoView({block:'start'});
  };
  move(0,true);update();
})();
