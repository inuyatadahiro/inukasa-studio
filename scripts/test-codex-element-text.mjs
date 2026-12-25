import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script,runInNewContext} from 'node:vm';
import {elementTextMarkup as markup,elementTextScript,elementTextCss} from '../src/data/codex-element-text.mjs';
const span=(label,key)=>'<span class="codex-element-text" data-element-text="'+key+'">'+label+'</span>';
for(const [label,key] of [['火属性','fire'],['火焰元素精通','fire'],['雷属性元素精通','lightning'],['毒属性伤害','poison'],['净属性','pure'],['明·晦属性','minghui'],['无属性','none'],['风元素精通','wind'],['冰伤承受','ice'],['火攻击力','fire']])assert.equal(markup(label),span(label,key));
assert.equal(markup('火焰照亮空间，雷电划过天空；元素精通、元素伤害。'),'火焰照亮空间，雷电划过天空；元素精通、元素伤害。');
assert.equal(markup('当元素精通（雷与火）总和 >100，取雷与火中最大者'), '当元素精通（'+span('雷','lightning')+'与'+span('火','fire')+'）总和 &gt;100，取'+span('雷','lightning')+'与'+span('火','fire')+'中最大者');
assert.equal(markup('<img onerror="x">净属性&'), '&lt;img onerror=&quot;x&quot;&gt;'+span('净属性','pure')+'&amp;');
assert.equal(markup('未知属性，黑猫与狗'), '未知属性，黑猫与狗');
assert.equal(runInNewContext(elementTextScript+'elementTextMarkup("净属性")'),span('净属性','pure'));
assert.equal(markup('物理伤害'),span('物理伤害','physical'));
assert.equal(markup('视为物理、可暴击'),'视为'+span('物理','physical')+'、可暴击');
assert.equal(markup('物理学与无属性'),'物理学与'+span('无属性','none'));
const luminance=hex=>{const rgb=hex.match(/../g).slice(-3).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;};
const contrast=(a,b)=>(Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05);
const pure=[...elementTextCss.matchAll(/data-element-text="pure"\]\{--element-text-color:#([0-9a-f]{6})\}/g)].map(x=>x[1]);
assert.equal(pure[0],'185bbf');assert.equal(pure[1],'85d9ff');assert.ok(contrast(pure[0],'f3f5fa')>=4.5);assert.ok(contrast(pure[1],'161a34')>=4.5);
const physical=[...elementTextCss.matchAll(/data-element-text="physical"\]\{--element-text-color:#([0-9a-f]{6})\}/g)].map(x=>x[1]);
assert.equal(physical[0],'59646e');assert.equal(physical[1],'e0e7ef');assert.ok(contrast(physical[0],'f3f5fa')>=4.5);assert.ok(contrast(physical[1],'161a34')>=4.5);
for(const id of ['s1-tadataka','s1-madagou','s1-shizhu-weapon','s1-palu']){
 const html=readFileSync('dist/codex/entry/'+id+'/index.html','utf8');assert.match(html,/const elementTextMarkup/);assert.match(html,/data-element-text="pure"/);
 for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(m[1].trim())new Script(m[1]);
 assert.match(html,id.includes('weapon')?/LORE\.elementText\(p.note\)/:/elementTextMarkup\(p.note/);
}
console.log('PASS: semantic whitelist, safe escape, explicit combinations, pure light/dark contrast, all shared routes');
