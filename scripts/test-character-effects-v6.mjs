/** Local test: verifies built main-site detail pages and every shared reveal in preview. No network outside localhost. */
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { resolve, extname } from 'node:path';
import { chromium } from 'playwright';

const root=resolve('dist'), types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.png':'image/png'};
const server=createServer((req,res)=>{
  try{
    const url=new URL(req.url,'http://127.0.0.1'),relative=decodeURIComponent(url.pathname).replace(/^\/+/, '');
    let file=resolve(root,relative||'index.html');
    if(file!==root&&!file.startsWith(root+'/')){res.writeHead(403).end();return;}
    if(statSync(file).isDirectory())file=resolve(file,'index.html');
    res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'});createReadStream(file).pipe(res);
  }catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
let browser;
const results=[];
try{
  browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const ctx=await browser.newContext({viewport:{width:1100,height:900}});
  await ctx.route('**/*',route=>route.request().url().startsWith(base)||route.request().url().startsWith('data:')?route.continue():route.abort());
  const page=await ctx.newPage(), errors=[];
  page.on('pageerror', e=>errors.push(String(e)));
  async function status(){
    return page.locator('.codex-reveal-layer').evaluate(el=>({status:el.dataset.revealStatus,error:el.dataset.revealError||'',key:el.dataset.effect,active:el.classList.contains('on')}));
  }
  async function settled(){
    await page.waitForFunction(()=>['complete','fallback','skipped'].includes(document.querySelector('.codex-reveal-layer')?.dataset.revealStatus),{},{timeout:30000});
    return status();
  }
  await page.goto(base+'/codex/effects-preview/',{waitUntil:'domcontentloaded'});
  const actualKeys=await page.locator('#element option').evaluateAll(o=>o.map(x=>x.value));
  assert.equal(actualKeys.length,12);
  for(const key of actualKeys){
    await page.locator('#element').selectOption(key);if(key==='fire')await page.locator('#replay').click();
    const end=await settled();
    assert.equal(end.key,key);assert.equal(end.status,'complete',key+': '+JSON.stringify(end));
    assert.equal(end.active,false,key+' left an active overlay');
    results.push('preview '+key+': '+end.status);
    console.log(results.at(-1));
  }
  await page.locator('#element').selectOption('minghui');
  await settled();
  const form=await page.locator('.codex-effect-host').getAttribute('data-form');
  await page.locator('#replay').click();await settled();
  const second=await page.locator('.codex-effect-host').getAttribute('data-form');
  assert.notEqual(form,second);
  await page.waitForTimeout(3100);
  assert.equal((await status()).status,'complete','unexpected auto repeat');
  assert.equal(await page.locator('.codex-effect-host').getAttribute('data-form'),second);
  results.push('preview minghui: replay alternates, no automatic looping');
  // Actual existing detail pages inherit the correct profile effect and retain their untouched artwork/placeholder.
  for(const [id,key] of [['s1-tadataka','fire'],['s1-xiaowu','space'],['s1-runa','psychic']]){
    await page.goto(base+'/codex/entry/'+id+'/',{waitUntil:'domcontentloaded'});
    await page.locator('#portraitWrap').scrollIntoViewIfNeeded();
    const end=await settled();
    assert.equal(end.key,key);assert.equal(end.status,'complete',id+': '+JSON.stringify(end));
    assert.equal(end.active,false);
    assert.equal(await page.locator('#portrait > img:not([hidden]),#portrait .slot').count(),1,id+' real artwork/placeholder missing');
    assert.equal(await page.evaluate(()=>typeof window.replayCardReveal),'undefined');
    assert.equal(await page.evaluate(()=>typeof window.setCardElement),'undefined');
    results.push('detail '+id+' '+key+': '+end.status);
    console.log(results.at(-1));
  }
  // Minghui is the only automatically repeating real detail: white -> black -> white.
  await page.goto(base+'/codex/entry/s1-wuqing/',{waitUntil:'domcontentloaded'});
  await page.locator('#portraitWrap').scrollIntoViewIfNeeded();
  assert.equal((await settled()).status,'complete');
  assert.equal(await page.locator('#portraitWrap').getAttribute('data-form'),'ming');
  await page.waitForFunction(()=>document.querySelector('#portraitWrap')?.dataset.form==='hui',{},{timeout:12000});
  assert.equal((await settled()).status,'complete');
  await page.waitForFunction(()=>document.querySelector('#portraitWrap')?.dataset.form==='ming',{},{timeout:12000});
  assert.equal((await settled()).status,'complete');
  assert.equal(await page.locator('#portrait .slot').count(),1,'missing alternate must preserve original placeholder');
  await page.locator('#h-like').scrollIntoViewIfNeeded();
  await page.waitForTimeout(8000);
  assert.equal(await page.locator('#portraitWrap').getAttribute('data-form'),'ming','offscreen loop must stop');
  results.push('detail s1-wuqing minghui: white/black/white and offscreen pause');
  // Reduced motion and no WebGL2 must never obscure the portrait.
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(base+'/codex/effects-preview/',{waitUntil:'domcontentloaded'});
  assert.equal((await settled()).status,'skipped');
  assert.equal((await status()).active,false);
  const fallback=await ctx.newPage();
  await fallback.addInitScript(()=>{const orig=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(kind,...args){return kind==='webgl2'?null:orig.call(this,kind,...args);};});
  await fallback.goto(base+'/codex/effects-preview/',{waitUntil:'domcontentloaded'});
  await fallback.waitForFunction(()=>document.querySelector('.codex-reveal-layer')?.dataset.revealStatus==='fallback');
  assert.equal(await fallback.locator('.codex-element-fx').getAttribute('data-renderer'),'css');
  assert.equal(await fallback.locator('.codex-reveal-layer').evaluate(el=>el.classList.contains('on')),false);
  assert.equal(errors.length,0,errors.join('\n'));
  console.log('PASS',results.length,'effect/detail checks + reduced motion and CSS fallback; no page errors');
} finally {
  await browser?.close();await new Promise(r=>server.close(r));
}
