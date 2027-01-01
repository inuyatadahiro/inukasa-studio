import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
// Run after the site build. Verify every published Chinese/Kana glyph against
// the actual cmap-derived declarations for both fonts and both weights.
const root='dist/codex';
const list=[root+'/index.html',...readdirSync(root,{withFileTypes:true}).filter(d=>d.isDirectory()&&d.name!=='entry'&&d.name!=='effects-preview').map(d=>root+'/'+d.name+'/index.html')].filter(existsSync);
const details=readdirSync(root+'/entry').map(id=>root+'/entry/'+id+'/index.html').filter(existsSync);
assert(list.length>=2&&details.length>0);
const required=new Set();
for(const path of [...list,...details,'dist/codex/glossary.v1.json']){
 const html=readFileSync(path,'utf8').replace(/&#(x[0-9a-f]+|\d+);/gi,(_,n)=>{const cp=n[0].toLowerCase()==='x'?parseInt(n.slice(1),16):Number(n);return cp<=0x10ffff?String.fromCodePoint(cp):'';});
 if(path.endsWith('.html')){
  assert.match(html,/<body\b[^>]*class="[^"]*\bcodex-typography\b/);
  assert.doesNotMatch(html,/fonts\.googleapis\.com/);
 }
 for(const c of html){const n=c.codePointAt(0);if(n>=0x3400&&n<=0x9fff||n>=0xf900&&n<=0xfaff||n>=0x20000&&n<=0x3134f||n>=0x3041&&n<=0x30fe)required.add(n);}
}
const css=readFileSync('src/styles/codex-font-faces.css','utf8');
for(const type of ['Sans','Serif'])for(const weight of [400,700]){
 const face=new RegExp("@font-face\\{font-family:'Inukasa Codex "+type+" SC';font-style:normal;font-weight:"+weight+";[^}]*src:url\\('/fonts/codex/([^']+)'\\)[^}]*unicode-range:([^;]+);\\}",'g');
 const rules=[...css.matchAll(face)];assert.equal(rules.length,2);
 const seen=new Set();
 for(const [,file,unicode] of rules){
  assert(existsSync('dist/fonts/codex/'+file),file);
  for(const range of unicode.split(',')){
   const [a,b=a]=range.slice(2).split('-').map(s=>parseInt(s,16));
   for(let i=a;i<=b;i++){assert(!seen.has(i),'Overlapping subsets');seen.add(i);}
  }
 }
 const missing=[...required].filter(c=>!seen.has(c));
 assert.equal(missing.length,0,`Missing codex glyphs (${type} ${weight}): ${String.fromCodePoint(...missing)}. Rebuild with scripts/build/build-codex-fonts.py, then rebuild Astro.`);
}
console.log('PASS: '+required.size+' published CJK/Kana glyphs in both local fonts and both weights; no external font request');
