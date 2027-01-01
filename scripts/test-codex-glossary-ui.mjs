import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,join} from 'node:path';
const root=resolve('dist');
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'};
const server=createServer(async(req,res)=>{
 try{let f=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!f.startsWith(root+'/')&&f!==root)throw Error();if((await stat(f)).isDirectory())f=join(f,'index.html');res.writeHead(200,{'Content-Type':mime[extname(f)]||'application/octet-stream'});res.end(await readFile(f));}catch{res.writeHead(404);res.end('not found');}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
try{
 for(const mobile of [true,false]){
  const ctx=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile,colorScheme:mobile?'light':'dark',reducedMotion:'reduce'});
  const page=await ctx.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));let glossaryRequests=0;
  page.on('request',req=>{if(new URL(req.url()).pathname.endsWith('/codex/glossary.v1.json'))glossaryRequests++;});
  await page.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
  await page.goto(base+'/codex/entry/s1-tadataka/',{waitUntil:'domcontentloaded'});
  const act=async(loc)=>mobile?loc.tap():loc.click();
  const open=async(loc,expected)=>{
   await act(loc);await page.locator('#codex-glossary-dialog[open] .glossary-body').waitFor();
   await page.waitForFunction(()=>!document.querySelector('.glossary-body').textContent.includes('正在加载'));
   assert.ok((await page.locator('.glossary-body').textContent()).includes(expected));
   const bounds=await page.locator('#codex-glossary-dialog').boundingBox(), anchor=await loc.boundingBox();
   assert.ok(bounds.width<=286.5,'compact card width');
   assert.ok(bounds.x>=0&&bounds.y>=0&&bounds.x+bounds.width<=page.viewportSize().width+1&&bounds.y+bounds.height<=page.viewportSize().height+1,'within viewport');
   assert.equal(await page.locator('#codex-glossary-dialog').evaluate(e=>e.matches(':modal')),false,'nonmodal');
   assert.ok(Math.min(Math.abs(bounds.y-anchor.y-anchor.height),Math.abs(bounds.y+bounds.height-anchor.y))<18,'near the trigger instead of center');
   assert.equal(await page.locator('.glossary-close').evaluate(e=>getComputedStyle(e).fontSize),'16px');
  };
  const dismiss=async()=>{await act(page.locator('.glossary-close'));await page.locator('#codex-glossary-dialog[open]').waitFor({state:'hidden'});};
  const link=page.locator('#passives button[data-glossary="元素自适应力"]').first();
  assert.ok(await link.count());assert.equal(await link.evaluate(e=>getComputedStyle(e).textDecorationStyle),'dotted');
  assert.equal(glossaryRequests,0);
  await open(link,'最高');assert.equal(glossaryRequests,1);
  if(mobile&&process.env.GLOSSARY_SCREENSHOT)await page.screenshot({path:process.env.GLOSSARY_SCREENSHOT});
  await act(page.locator('#codex-glossary-dialog summary'));assert.ok(await page.locator('#codex-glossary-dialog details').evaluate(e=>e.open));await dismiss();
  const talent=page.locator('#passives .term[data-term="chinhi"]');await act(talent);
  await page.locator('#tip.on').waitFor();
  const inside=page.locator('#tip [data-glossary="元素精通"]').first();await open(inside,'元素伤害');
  assert.ok(await page.locator('#tip.on').count(),'parent detail remains');
  await dismiss();assert.ok(await page.locator('#tip.on').count(),'parent survives closing child');
  assert.equal(glossaryRequests,1);
  await act(page.locator('#tip .codex-tip-close'));
  await page.locator('#tip.on').waitFor({state:'hidden'});
  assert.equal(await page.locator('.term .codex-glossary-link').count(),0);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.goto(base+'/codex/entry/s1-shizhu-weapon/',{waitUntil:'domcontentloaded'});
  const pure=page.locator('.af-effect [data-glossary="净属性"]').first();
  await open(pure,'免疫或豁免');await dismiss();
  await page.goto(base+'/codex/entry/s1-wuming/',{waitUntil:'domcontentloaded'});
  const wrath=page.locator('#passives [data-glossary="嗔火"]').first();
  await open(wrath,'固定数值的真实伤害');
  assert.ok((await page.locator('.glossary-body').textContent()).includes('不受固定减伤影响'));
  await act(page.locator('#codex-glossary-dialog summary'));
  assert.match(await page.locator('.glossary-formula').textContent(),/固定数值 × 实际结算次数/);
  await dismiss();
  const karma=page.locator('#passives [data-glossary="业障"]').first();
  await open(karma,'专属资源');await dismiss();
  await page.goto(base+'/codex/entry/s1-wuming-ina-weapon/',{waitUntil:'domcontentloaded'});
  const artifactWrath=page.locator('.af-effect [data-glossary="嗔火"]').first();
  await open(artifactWrath,'固定数值的真实伤害');await dismiss();
  assert.deepEqual(errors,[],'runtime errors');
  console.log('PASS',mobile?'mobile touch 390×844':'desktop dark', 'inline and nested talent, formula, artifact, cache, no overflow');
  await ctx.close();
 }
}finally{await browser.close();server.close();}
