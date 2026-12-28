'use strict';
(()=>{
  const variants=document.querySelectorAll('.samples img'), buttons=document.querySelectorAll('.options button');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  buttons.forEach((button,index)=>button.onclick=()=>{
    if(!variants[index].hidden)return;
    variants.forEach((item,i)=>{
      item.hidden=i!==index;
      buttons[i].setAttribute('aria-pressed',String(i===index));
    });
    if(!motion.matches && variants[index].animate){
      variants[index].animate([
        {opacity:0,transform:'translateY(4px) scale(.985)'},
        {opacity:1,transform:'none'}
      ],{duration:350,easing:'cubic-bezier(.2,.72,.25,1)'});
    }
  });
  const links=Array.from(document.querySelectorAll('.contents a'));
  const sections=links.map(a=>document.querySelector(a.hash));
  const root=document.documentElement, mast=document.querySelector('.mast'),bar=document.getElementById('topbar');
  let active=-1,frame=0,threshold=0;
  function sync(){
    frame=0;
    const veil=mast.getBoundingClientRect().bottom <= bar.offsetHeight+14;
    const end=window.scrollY+root.clientHeight >= root.scrollHeight-2;
    let index=end?sections.length-1:0;
    if(!end)sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<=threshold)index=i});
    bar.classList.toggle('reading',veil);
    if(index===active)return;
    active=index;
    links.forEach((a,i)=>{
      if(i===active)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(sync)}
  function measure(){
    threshold=(parseFloat(getComputedStyle(root).scrollPaddingTop)||100)+Math.min(75,innerHeight*.09);
    schedule();
  }
  window.addEventListener('scroll',schedule,{passive:true});
  for(const event of ['resize','pageshow','load'])window.addEventListener(event,measure);
  measure();
})();
