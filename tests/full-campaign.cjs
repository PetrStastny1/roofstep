/* Optional functional browser test. The game itself has no runtime dependencies.
 * Requires Node + separately installed Playwright and its Chromium, or supply
 * CHROMIUM_PATH=/path/to/chromium. Optionally CHROMIUM_ARGS='["--flag"]'.
 * Run: node tests/full-campaign.cjs
 * This loads real CSS/modules/UI/render/audio, mocks no game state and uses
 * normal DOM click/keyboard handlers for every swing. Only requestAnimationFrame
 * is advanced deterministically; key events are synthetic. This does NOT
 * measure FPS, input latency, human fun, hardware behavior, or portal acceptance.
 * Game resources are intercepted locally. No asset leaves the machine.
 */
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{chromium}=require('playwright');
(async()=>{
const launch={headless:true};if(process.env.CHROMIUM_PATH)launch.executablePath=process.env.CHROMIUM_PATH;
if(process.env.CHROMIUM_ARGS)launch.args=JSON.parse(process.env.CHROMIUM_ARGS);
const b=await chromium.launch(launch);
const p=await b.newPage({viewport:{width:907,height:510},reducedMotion:'reduce'}),errors=[],unsafe=[];
p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!=='http://roofstep.test'){unsafe.push(u.origin);return r.abort();}
let root=path.resolve(__dirname,'..'),pathname=u.pathname==='/'?'/index.html':u.pathname;let f=path.resolve(root,'.'+pathname);if(!f.startsWith(root+'/'))return r.abort();
if(!fs.existsSync(f))return r.fulfill({status:404,body:''});
return r.fulfill({body:fs.readFileSync(f),contentType:f.endsWith('html')?'text/html':f.endsWith('.mjs')?'application/javascript':f.endsWith('css')?'text/css':'image/svg+xml'})});
try{
await p.addInitScript(()=>{let callbacks=new Map(),seq=0,time=0;window.requestAnimationFrame=f=>{callbacks.set(++seq,f);return seq};window.cancelAnimationFrame=i=>callbacks.delete(i);window.fixtureFrame=(n)=>{for(let i=0;i<n;i++){time+=30;const arr=[...callbacks.values()];callbacks.clear();for(const f of arr)f(time);}}});
await p.goto('http://roofstep.test');
const info=await p.evaluate(async()=>{
const btn=(a)=>document.querySelector('[data-action="'+a+'"]:not(:disabled)');
const board=document.querySelector('canvas'),press=k=>board.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}));
btn('play').click();await Promise.resolve();window.fixtureFrame(3);let moves=0;const receipts=[];
for(let i=0;i<60;i++){
 const par=Number(document.querySelectorAll('.meter b')[1].textContent);
 for(let j=0;j<par;j++){board.focus();press('h');press('Enter');window.fixtureFrame(7);moves++;}
 const receipt=document.querySelector('.receipt');if(!receipt)throw Error('Missing receipt '+i+' '+document.querySelector('body').innerText);
 receipts.push(Number(receipt.querySelector('.result-numbers strong').textContent));
 if(i<59){btn('next').click();window.fixtureFrame(3);}
 if(i%3===0)await new Promise(r=>setTimeout(r,0));
}
await new Promise(r=>setTimeout(r,10));const d=JSON.parse(localStorage.getItem('roofstep.dispatch.v2')).p;
return {n:receipts.length,moves,stars:Object.values(d.stars).reduce((a,b)=>a+b,0),unlocked:d.unlocked,achievements:d.achievements,themes:d.unlockedThemes,characters:d.unlockedCharacters}
});
console.log('Full Chromium UI + deterministic test clock, synthetic DOM key input:',JSON.stringify(info),'consoleErrors',errors,'external',unsafe);assert.equal(info.n,60);assert.equal(info.stars,180);assert.equal(info.unlocked,59);assert.equal(info.themes.length,4);assert.equal(info.characters.length,4);assert.equal(errors.length,0);assert.equal(unsafe.length,0);
} finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)})
