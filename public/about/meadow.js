'use strict';
// Anchors follow the contour of the painted slope. All blades in a tuft
// share a root, with different lengths and bends along the path of a gust.
(()=>{
  const field=document.querySelector('.meadow');
  const tufts=[
    [46,441,28,0],[84,420,39,0],[139,406,49,0],[176,390,43,0],[245,359,34,0],
    [267,348,44,0],[306,325,40,0],[350,409,66,1],[388,387,36,0],[429,369,56,0],
    [471,429,54,1],[516,366,43,1],[562,324,38,0],[591,300,53,0],[637,272,45,0],
    [679,256,35,0],[724,249,67,0],[792,241,54,0],[846,237,59,0],[683,368,66,1],
    [720,327,40,1],[777,301,45,1],[835,291,70,1],[291,445,51,1],[420,455,68,1]
  ];
  const tones=[['#848234','#d3bb4f','#e6c859','#fce897','#fff5b2'],
               ['#355d43','#5d7b34','#8c9b45','#b9b549','#f4de75']];
  let seed=520;
  const unit=()=>((seed=seed*16807%2147483647)/2147483647);
  const round=n=>Number(n.toFixed(2));
  field.innerHTML=tufts.map(([x,y,h,k],i)=>{
    const stems=Array.from({length:11},(_,j)=>{
      const start=round(unit()*33-16), len=round(h*(.4+.66*unit()));
      const tip=round(start+len*(.2+unit()*.88)),end=round(-len*(.64+unit()*.36));
      const bend=round((tip-start)*.22+start),span=round(end*.66),w=round(.9+unit()*2.5);
      return '<path fill="'+tones[k][j%5]+'" d="M'+start+' 0Q'+bend+' '+span+' '+tip+' '+end+'Q'+round(bend+w*1.9)+' '+span+' '+round(start+w)+' 0Z"/>';
    }).join('');
    const delay=round(-6.9+x*.0025+unit()*.24);
    return '<g transform="translate('+x+' '+y+')"><g class="tuft" style="--phase:'+delay+'s;--bend:'+round(6+unit()*9)+'deg;opacity:'+round(.55+.28*unit())+'">'+stems+'</g></g>';
  }).join('');
})();
