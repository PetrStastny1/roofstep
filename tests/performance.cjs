/** Warm-cache, unthrottled, synthetic viewport diagnostic; not hardware QA.
 * Samples actual Roofstep render callback timings in a real Chromium build.
 * For late campaign maps a local QA-only completed-progress fixture is used.
 * Set ROOFSTEP_CHROMIUM and optional ROOFSTEP_CHROMIUM_ARGS_MODULE to override.
 */
const {chromium}=require('playwright'),fs=require('node:fs/promises'),p=require('node:path');
const {pathToFileURL}=require('node:url');
const root=p.resolve(__dirname,'..'),url=pathToFileURL(p.join(root,'build/standalone/Roofstep.html')).href;
const quant=(vals,f)=>[...vals].sort((a,b)=>a-b)[Math.floor((vals.length-1)*f)];
const r=n=>+n.toFixed(2);
(async()=>{
 const options={headless:true};if(process.env.ROOFSTEP_CHROMIUM)options.executablePath=process.env.ROOFSTEP_CHROMIUM;
 if(process.env.ROOFSTEP_CHROMIUM_ARGS_MODULE){const {default:B}=await import(pathToFileURL(process.env.ROOFSTEP_CHROMIUM_ARGS_MODULE));options.args=B.args.filter(a=>!['--single-process','--disable-web-security','--allow-running-insecure-content','--disable-site-isolation-trials'].includes(a))}
 const results=[],errors=[];let version='';
 for(const cfg of [{w:907,h:510,dpr:1,touch:false,index:0},{w:360,h:640,dpr:2,touch:true,index:59},{w:800,h:360,dpr:2,touch:true,index:59}]){
 const browser=await chromium.launch(options);version=browser.version();try{
 const ctx=await browser.newContext({viewport:{width:cfg.w,height:cfg.h},deviceScaleFactor:cfg.dpr,isMobile:cfg.touch,hasTouch:cfg.touch});
 await ctx.addInitScript(idx=>{
   const stars={},best={};for(let i=1;i<=idx;i++){const id='route-'+String(i).padStart(2,'0');stars[id]=3;best[id]=1}
   if(idx>0)localStorage.setItem('roofstep.dispatch.v2',JSON.stringify({v:2,s:{},p:{stars,best},slots:{},lang:'en'}));
   document.addEventListener('click',()=>{if(!window.__clickAt)window.__clickAt=performance.now()},true);
   const native=requestAnimationFrame.bind(window);window.__samples=[];window.__long=[];try{new PerformanceObserver(list=>{for(const t of list.getEntries())if(t.duration>50)__long.push([t.startTime,t.duration])}).observe({type:'longtask',buffered:true})}catch{};
   window.requestAnimationFrame=fn=>native(t=>{if(fn.name!=='frame')return fn(t);const start=performance.now();try{return fn(t)}finally{__samples.push([t,performance.now()-start,start])}});
   function visibleStart(){if(document.querySelector('[data-action="play"]')?.getBoundingClientRect().width&&!window.__visibleAt)window.__visibleAt=performance.now();else if(!window.__visibleAt)native(visibleStart)}native(visibleStart);
 },cfg.index);
 const pg=await ctx.newPage();pg.on('pageerror',e=>errors.push(String(e)));
 await pg.goto(url);const btn=pg.locator('[data-action=play]').first();await btn.waitFor();await pg.waitForFunction(()=>window.__visibleAt>0);
 const start=await pg.evaluate(()=>performance.now());if(cfg.touch)await btn.tap();else await btn.click();
 await pg.locator('#app[data-screen=play]').waitFor();await pg.waitForFunction(()=>window.__samples.length>=150,null,{timeout:45000});
 const data=await pg.evaluate(()=>({samples:__samples.slice(15,150),longtasks:__long,click:__clickAt,first:__samples[0][0],menu:__visibleAt,dom:performance.getEntriesByType('navigation')[0]?.domContentLoadedEventEnd,heap:performance.memory?.usedJSHeapSize,canvas:[document.querySelector('canvas').width,document.querySelector('canvas').height],route:document.querySelector('.play-id h1')?.textContent}));
 const debug=await ctx.newCDPSession(pg);const heap=await debug.send('Runtime.getHeapUsage');await debug.detach();
 const gaps=data.samples.slice(1).map((v,i)=>v[0]-data.samples[i][0]),work=data.samples.map(v=>v[1]);
 results.push({...cfg,route:data.route,backingPixels:data.canvas,domContentLoadedMs:r(data.dom),firstVisibleMenuMs:r(data.menu),fromDOMClickToFirstFrameMs:r(Math.max(0,data.first-data.click)),sampleIntervals:gaps.length,meanFps:r(1000/(gaps.reduce((a,b)=>a+b)/gaps.length)),intervalMedianMs:r(quant(gaps,.5)),intervalP95Ms:r(quant(gaps,.95)),longestIntervalMs:r(Math.max(...gaps)),intervalsAbove25ms:gaps.filter(v=>v>25).length,drawCallbackMedianMs:r(quant(work,.5)),drawCallbackP95Ms:r(quant(work,.95)),drawCallbackMaxMs:r(Math.max(...work)),longGaps:gaps.flatMap((v,i)=>v>100?[{interval:i,ms:r(v),precedingDrawMs:r(work[i]),followingDrawMs:r(work[i+1]),priorTick:r(data.samples[i][0]),nextTick:r(data.samples[i+1][0])}]:[]),longTasks:data.longtasks,cdpRuntimeUsedHeapSnapshotBytes:heap.usedSize});await ctx.close();
 }finally{await browser.close()}}
 const report={browser:'Chromium '+version,fixture:'file:// bundled standalone; independent freshly launched process per viewport; no throttling; 15 warmup callbacks before 134 callback-to-callback intervals; samples drawn during actual game idle animation; shared Linux environment; no physical devices, not GPU/compositor/thermal profiling',results,jsErrors:errors};
 console.log(JSON.stringify(report,null,2));await fs.writeFile(p.join(root,'tests/performance-results.json'),JSON.stringify(report,null,2)+'\n');if(errors.length)throw Error('Page errors');
})().catch(err=>{console.error(err);process.exit(1)});
