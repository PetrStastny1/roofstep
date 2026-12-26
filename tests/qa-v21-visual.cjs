/** Independent browser run for five Roofstep 2.1 review comments.
 * Usage: node tests/qa-v21-visual.cjs --old
 *        node tests/qa-v21-visual.cjs --dir=/absolute/path/build/web
 * Real inputs, no virtual clock or fake app model; seeded unlocks only for late
 * scene access. Canvas instrumentation records real draw parameters and geometry.
 */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{launch,host,track,state,tap,saved}=require('./qa-v2-harness.cjs'),{pathToFileURL}=require('node:url');
(async()=>{let b,h;const D=path.resolve(__dirname,'..'),old=process.argv.includes('--old'),R=old?path.resolve(D,'../roofstep-v2'):D,tag=old?'before':'after',ev=path.join(D,'evidence/qa-v21'),shot=(p,s)=>p.screenshot({path:path.join(ev,tag+'-'+s+'.png')});fs.mkdirSync(ev,{recursive:true});
try{const {campaign}=await import(pathToFileURL(path.join(R,'src/levels.mjs'))),{boardGeometry}=await import(pathToFileURL(path.join(R,'src/render.mjs'))),{oracle}=await import('./qa-v2-oracle.mjs'),dir=process.argv.find(s=>s.startsWith('--dir='))?.slice(6)||path.join(R,'build/web');h=await host(path.resolve(dir));b=await launch();
 let results={tag,browser:b.version(),dimensions:[],scenes:[],celebrations:[],errors:[],external:[]};
 const instrument=()=>{
  const gradInfo=new WeakMap(),radial=new Set(),boxes=new Map(),commands=[];
  const Cp=CanvasRenderingContext2D.prototype,radialFn=Cp.createRadialGradient,stopFn=CanvasGradient.prototype.addColorStop,fillFn=Cp.fill,begin=Cp.beginPath;
  window.__qa={gradients:()=>[...radial].map(JSON.parse),boxes:()=>[...boxes.values()],clearBoxes:()=>boxes.clear(),events:[],last:null};
  Cp.createRadialGradient=function(...v){let g=radialFn.apply(this,v);gradInfo.set(g,{coords:v,stops:[]});return g};
  CanvasGradient.prototype.addColorStop=function(off,col){let g=gradInfo.get(this);if(g){g.stops.push([off,col]);if(off===1)radial.add(JSON.stringify(g))}return stopFn.apply(this,arguments)};
  Cp.beginPath=function(){this.__qaPath=[];return begin.apply(this,arguments)};
  for(let key of ['moveTo','lineTo','arcTo','rect','roundRect','arc','ellipse']){const fn=Cp[key];if(typeof fn!=='function')continue;Cp[key]=function(...args){
   if(this.canvas.id==='board'&&this.__qaPath){const m=this.getTransform(),pairs=key==='arcTo'?[[args[0],args[1]],[args[2],args[3]]]:key==='rect'||key==='roundRect'?[[args[0],args[1]],[args[0]+args[2],args[1]+args[3]]]:key==='arc'?[[args[0]-args[2],args[1]-args[2]],[args[0]+args[2],args[1]+args[2]]]:key==='ellipse'?[[args[0]-args[2],args[1]-args[3]],[args[0]+args[2],args[1]+args[3]]]:[[args[0],args[1]]];this.__qaPath.push(...pairs.map(([x,y])=>[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f]));}
   return fn.apply(this,args)};
  }
  Cp.fill=function(){if(this.canvas.id==='board'&&this.__qaPath?.length){let s=this.fillStyle;if(typeof s==='string'&&['#293f48','#233b43','#263b43','#243e47','#243b43','#263f43','#203943','#476969'].includes(s.toLowerCase())){const bb=this.canvas.getBoundingClientRect(),sx=bb.width/this.canvas.width,sy=bb.height/this.canvas.height,x=this.__qaPath.map(p=>p[0]*sx),y=this.__qaPath.map(p=>p[1]*sy),loX=Math.min(...x),loY=Math.min(...y),w=Math.max(...x)-loX,d=Math.max(...y)-loY;if(w>=10&&w<80&&d>=9&&d<80){let bb={style:s,x:+loX.toFixed(2),y:+loY.toFixed(2),w:+w.toFixed(2),h:+d.toFixed(2)};boxes.set(JSON.stringify(bb),bb)}}}return fillFn.apply(this,arguments)};
  const seen=new Set(),capture=()=>{const scr=document.querySelector('#app')?.dataset.screen,cele=!!document.querySelector('.celebration-stage,.celebration-overlay,[data-action=skipCelebration]'),receipt=!!document.querySelector('.receipt');for(let [key,on] of [['result',scr==='result'],['celebration',cele],['receipt',receipt]])if(on&&!seen.has(key)){seen.add(key);window.__qa.events.push({kind:key,at:performance.now()})}};
  document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(capture).observe(document.body,{attributes:true,childList:true,subtree:true});capture()});
  document.addEventListener('pointerdown',e=>{if(e.target.id==='board'&&window.__qa.last===null)window.__qa.last=performance.now()},true);
 };
 async function page(index=0,v={w:844,h:390},lang='en',reduce=false){
  const c=await b.newContext({viewport:{width:v.w,height:v.h},isMobile:v.w<500,hasTouch:true,deviceScaleFactor:1,reducedMotion:reduce?'reduce':'no-preference',locale:lang==='cs'?'cs-CZ':'en-US'});
  await c.addInitScript(instrument);
  if(index)await c.addInitScript(({index,ids,lang,reduce})=>{let stars=Object.fromEntries(ids.slice(0,index).map(k=>[k,3]));localStorage.setItem('roofstep.dispatch.v3',JSON.stringify({v:3,lang,s:{tutorialSkipped:true,reducedMotion:reduce},p:{stars,unlocked:index}}))},{index,ids:campaign.map(l=>l.id),lang,reduce});
  const p=await c.newPage(),error=track(p,h.origin); await p.goto(h.url);if(index){await state(p,'home');await tap(p,'play')}await state(p,'play');if(lang==='cs'&&await p.locator('html').getAttribute('lang')!=='cs'){await tap(p,'pause');await tap(p,'settings');await tap(p,'language','cs');await tap(p,'close');await tap(p,'resume');await state(p,'play');}assert.equal(await p.locator('html').getAttribute('lang'),lang);await p.waitForTimeout(100);
  return{p,c,error,finish:async()=>{results.errors.push(...error.errors);results.external.push(...error.requests);await c.close()}};
 }
 // Matched first portrait/landscape/endgame. Capture actual radial stops for the
 // sun at every district (renderer receives both sky and delivery glows).
 for(let [district,idx] of [0,1,2,3,4,5].map(d=>[d,d*18+(d===0?0:4)])){
  const q=await page(idx,{w:390,h:844},'en',true);let data=await q.p.evaluate(()=>({radial:__qa.gradients(),board:[document.getElementById('board').clientWidth,document.getElementById('board').clientHeight]}));
  results.scenes.push({district,index:idx,id:campaign[idx].id,...data});await shot(q.p,'world-'+(district+1));await q.finish();
 }
 // Measure exactly where rule badge silhouette is visible in the CSS view.
 for(let v of [{w:320,h:568},{w:360,h:640},{w:390,h:844},{w:430,h:932}])for(let [idx,kind] of [[71,'vane'],[89,'clock'],[107,'gate']]){
  const q=await page(idx,v,'en',true),levels=campaign[idx],r=await q.p.locator('#board').boundingBox();
  let geom=boardGeometry(levels,r.width,r.height),targets=levels.anchors.filter(a=>a.gate!=null||a.oneWay||a.phase!=null||a.needs||a.switch||a.toggle||a.unless).map(a=>({type:a.gate!=null?'gate':a.oneWay?'one':a.phase!=null?'phase':a.toggle?'toggle':a.unless?'unless':a.switch?'switch':'needs',...geom.xy(a.x,a.y)}));
  const boxes=await q.p.evaluate(()=>__qa.boxes());let near=boxes.filter(z=>targets.some(t=>Math.hypot(z.x+z.w/2-t.x,z.y+z.h/2-t.y)<geom.s*.53));
  results.dimensions.push({v,id:levels.id,kind,cellSize:geom.s,expectedFittings:targets.length,boxes:near,allTracked:boxes});
  if(v.w===360||v.w===320)await shot(q.p,'mobile-'+kind+'-'+v.w);await q.finish();
 }
 async function celebrate(v,lang='en',reduce=false,skip=null){
  const q=await page(0,v,lang,reduce),p=q.p,l=campaign[0],r=await p.locator('#board').boundingBox(),geo=boardGeometry(l,r.width,r.height),mv=oracle(l).moves[0],pt=geo.xy(...mv.slice(1));await p.touchscreen.tap(r.x+pt.x,r.y+pt.y);
  await state(p,'result');await p.waitForTimeout(85);
  const pts=oracle(l).moves[0],ends=l.start.map(x=>[...x]);ends[pts[0]]=pts.slice(1);const aa=geo.xy(...ends[0]),bb=geo.xy(...ends[1]);const nowCanvas=await p.locator('#board').boundingBox(),nowGeo=boardGeometry(l,nowCanvas.width,nowCanvas.height),nowA=nowGeo.xy(...ends[0]),nowB=nowGeo.xy(...ends[1]);let atResult=await p.evaluate(({r,aa,bb})=>[.15,.5,.85].map(t=>{let x=r.x+aa.x+(bb.x-aa.x)*t,y=r.y+aa.y+(bb.y-aa.y)*t;return{top:document.elementFromPoint(x,y)?.outerHTML?.slice(0,140)||'',coveredByReceipt:!!document.elementFromPoint(x,y)?.closest('.receipt'),coversBoard:!!document.elementFromPoint(x,y)?.closest('.celebration-overlay')}}),{r:nowCanvas,aa:nowA,bb:nowB});
  await shot(p,'win-early-'+v.w+'x'+v.h+'-'+lang+(reduce?'-reduced':'')+(skip?'-'+skip:''));
  if(skip){const button=p.locator('[data-action='+JSON.stringify(skip)+']').first();await button.waitFor({state:'visible',timeout:4500});await button.click();if(skip==='next'){await state(p,'play');await p.waitForTimeout(200);const st=await saved(p);assert.equal(st.slots.campaign.index,1);assert.equal(st.slots.campaign.path.length,0);await q.finish();return{v,lang,reduce,skip,successful:true,atResult};}}
  await p.locator('.receipt').waitFor({state:'visible',timeout:5000});await p.waitForTimeout(210);let receipt=await p.locator('.receipt').innerText(),body=await p.locator('body').innerText(),evt=await p.evaluate(()=>({events:__qa.events,pointerAt:__qa.last,gradients:__qa.gradients()}));await shot(p,'win-receipt-'+v.w+'x'+v.h+'-'+lang+(reduce?'-reduced':'')+(skip?'-'+skip:''));
  const readyAt=evt.events.find(x=>x.kind==='result')?.at,receiptAt=evt.events.find(x=>x.kind==='receipt')?.at;
  let boardAfter=await p.locator('#board').boundingBox(),g2=boardGeometry(l,boardAfter.width,boardAfter.height),p0=g2.xy(...ends[0]),p1=g2.xy(...ends[1]);
  const afterReceipt=await p.evaluate(({r,a,b})=>[.15,.5,.85].map(t=>{let x=r.x+a.x+(b.x-a.x)*t,y=r.y+a.y+(b.y-a.y)*t;return{top:document.elementFromPoint(x,y)?.tagName,covered:!!document.elementFromPoint(x,y)?.closest('.receipt')}}),{r:boardAfter,a:p0,b:p1});
  await q.finish();return{v,lang,reduce,skip,evt,readyAt,receiptAt,msResultToReceipt:receiptAt-readyAt,receipt,body,atResult,afterReceipt};
 }
 for(let [w,hgt] of [[844,390],[640,360],[390,844]])results.celebrations.push(await celebrate({w,h:hgt}));
 results.celebrations.push(await celebrate({w:390,h:844},'cs'));if(!old){results.celebrations.push(await celebrate({w:844,h:390},'en',true));results.celebrations.push(await celebrate({w:844,h:390},'en',false,'skipCelebration'));results.celebrations.push(await celebrate({w:844,h:390},'en',false,'next'));}
 fs.writeFileSync(path.join(ev,tag+'.json'),JSON.stringify(results,null,2));console.log(JSON.stringify({version:tag,scenes:results.scenes.map(s=>({district:s.district,sun:s.radial[0]})),badges:results.dimensions.map(s=>({v:s.v,kind:s.kind,cell:s.cellSize,observed:s.boxes.map(x=>[x.w,x.h])})),celebrations:results.celebrations.map(r=>({v:r.v,skip:r.skip,delay:r.msResultToReceipt,earlyCovered:r.atResult.some(x=>x.coveredByReceipt),lateCovered:r.afterReceipt?.some(x=>x.covered)})),errors:results.errors,external:results.external},null,2));
 assert.deepEqual(results.errors,[]);assert.deepEqual(results.external,[]);
 if(!old){const fail=['manifest stamped','independent run'];
 const verifyGlow=g=>g.stops.length===2&&g.stops[1][1]===g.stops[0][1].slice(0,7)+'00';
 for(const r of results.scenes)assert(verifyGlow(r.radial[0]),'sun radial color stop remains wrong '+JSON.stringify(r.radial[0]));
 for(const r of results.dimensions){const backing=r.boxes.filter(b=>b.style==='#293f48');assert(backing.length>=r.expectedFittings,'missing rule badges '+JSON.stringify(r));assert(backing.every(b=>b.w>=20&&b.h>=16),'tiny visible badge '+JSON.stringify(r));}
for(const r of results.celebrations.filter(x=>!x.skip)){assert(r.msResultToReceipt>=1000,'receipt delay <1s '+JSON.stringify(r));assert(!r.atResult.some(x=>x.coveredByReceipt),'initial celebration obscures bridge');assert(!r.afterReceipt.some(x=>x.covered),'docked receipt obscures bridge');assert(r.evt.gradients.some(g=>g.stops[0][1]==='#ffcf6d4d'&&verifyGlow(g)),'delivery glow not same color');assert(!fail.some(s=>r.body.toLowerCase().includes(s)),'bureaucratic label remains');}}
}finally{await b?.close();await h?.close()}})().catch(e=>{console.error(e);process.exit(1)});
