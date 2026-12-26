/** Real Chromium shell tests. No vendor server connection: Playwright fulfills
 * the official SDK script URLs with LOCAL lifecycle doubles before navigation.
 * Optional dev tooling only: install playwright and its Chromium separately
 * or supply ROOFSTEP_CHROMIUM and ROOFSTEP_CHROMIUM_ARGS_MODULE. */
const {chromium}=require('playwright');
const fs=require('node:fs/promises'),p=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const root=p.resolve(__dirname,'..');
const results=[],errors=[],unexpected=[];const os=require('node:os');const {execFileSync}=require('node:child_process');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const targets={poki:'https://game-cdn.poki.com/scripts/v2/poki-sdk.js',crazygames:'https://sdk.crazygames.com/crazygames-sdk-v3.js'};
const mock=target=>{
const common='window.__calls=[];let log=(...a)=>window.__calls.push(a);window.__request={};';
return common+(target==='poki'?`
window.PokiSDK={init:async()=>log('init'),gameLoadingFinished:()=>log('loaded'),gameplayStart:()=>log('play'),gameplayStop:()=>log('stop'),commercialBreak:f=>{log('commercial');f();return Promise.resolve()},rewardedBreak:f=>{log('reward');window.__request.start=f;return new Promise(ok=>window.__request.finish=ok)}};`:`
window.CrazyGames={SDK:{environment:'local',init:async()=>log('init'),data:{getItem:k=>{log('read');return localStorage.getItem('mock-'+k)},setItem:(k,v)=>{log('write');localStorage.setItem('mock-'+k,v)}},game:{get settings(){return {muteAudio:true}},addSettingsChangeListener:f=>window.__settings=f,loadingStart:()=>log('loading'),loadingStop:()=>log('loaded'),gameplayStart:()=>log('play'),gameplayStop:()=>log('stop'),reportGameCompletedPercentage:n=>log('percent',n)},ad:{requestAd:(kind,c)=>{log(kind);window.__request=c}}}};`);
};
(async()=>{
// Build an actual Full Launch variant away from the deliverable Basic build.
const fullRoot=await fs.mkdtemp(p.join(os.tmpdir(),'roofstep-full-'));
await fs.mkdir(p.join(fullRoot,'tools'));await fs.cp(p.join(root,'src'),p.join(fullRoot,'src'),{recursive:true});await fs.copyFile(p.join(root,'index.html'),p.join(fullRoot,'index.html'));await fs.copyFile(p.join(root,'tools/build.mjs'),p.join(fullRoot,'tools/build.mjs'));
execFileSync(process.execPath,['tools/build.mjs','--crazygames-full'],{cwd:fullRoot});
const server=http.createServer(async(req,res)=>{
 try{const u=new URL(req.url,'http://127.0.0.1');
 if(u.pathname==='/frame'){const t=u.searchParams.get('t');assert.ok(t in targets||t==='crazygames-full');res.writeHead(200,{'Content-Type':'text/html'});res.end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box}body{margin:0}iframe{display:block;width:100vw;height:100dvh;border:0}</style><iframe title="Local portal preview" src="/'+t+'/index.html"></iframe>');return}
 if(!/^\/(poki|crazygames|crazygames-full)\/(?:index\.html|sdk-init\.js|game\.js|style\.css)$/.test(u.pathname)){res.writeHead(404);res.end();return}
 const full=u.pathname.startsWith('/crazygames-full/');const b=await fs.readFile(p.join(full?fullRoot:root,'build',u.pathname.slice(1).replace(/^crazygames-full\//,'crazygames/')));res.writeHead(200,{'Content-Type':types[p.extname(u.pathname)],'Cache-Control':'no-store'});res.end(b);
 }catch(e){res.writeHead(500);res.end(String(e))}});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
const opt={headless:true};if(process.env.ROOFSTEP_CHROMIUM)opt.executablePath=process.env.ROOFSTEP_CHROMIUM;
if(process.env.ROOFSTEP_CHROMIUM_ARGS_MODULE){const {default:B}=await import(pathToFileURL(process.env.ROOFSTEP_CHROMIUM_ARGS_MODULE));opt.args=B.args.filter(a=>!['--single-process','--disable-web-security','--allow-running-insecure-content','--disable-site-isolation-trials'].includes(a))}
const browser=await chromium.launch(opt);
try{
 for(const cfg of (process.argv.includes('--full-only')?['crazygames-full']:['standalone','poki','crazygames','poki-offline','crazygames-offline','crazygames-full'])){
 const failSdk=cfg.endsWith('-offline'),full=cfg==='crazygames-full',target=cfg.replace(/-(offline|full)$/,'');
 const ctx=await browser.newContext({viewport:{width:907,height:510}});
 let interceptions=0;
 await ctx.route(/^https?:\/\//,async route=>{
 const url=route.request().url();if(url.startsWith(base+'/'))return route.continue();
 if(url===targets[target]){interceptions++;if(failSdk)return route.abort('internetdisconnected');return route.fulfill({contentType:'text/javascript',body:mock(target)})}
 unexpected.push(url);return route.abort();
 });
 const pg=await ctx.newPage();pg.on('pageerror',err=>errors.push(String(err)));
 if(target==='standalone'){
 await pg.goto(pathToFileURL(p.join(root,'build/standalone/Roofstep.html')).href);
 }else await pg.goto(base+'/frame?t='+(full?cfg:target));
 const context=target==='standalone'?pg:pg.frameLocator('iframe'),app=context.locator('#app');
 const find=name=>context.locator('[data-action="'+name+'"]').first();
 if(target!=='crazygames'){await find('play').click();}else await context.locator('#app[data-screen=play]').waitFor();
 await context.locator('canvas').focus();await pg.keyboard.press('Escape');
 await find('resume').click();await context.locator('canvas').focus();await pg.keyboard.press('Enter');
 await context.locator('#app[data-screen=result]').waitFor({timeout:20000});
 assert.ok(await find('next').isVisible());const f=target==='standalone'?pg:pg.frames().find(frame=>frame!==pg.mainFrame());
 if(!failSdk&&(target==='poki'||full)){
 const b=find('reward');assert.ok(await b.isVisible());await b.click();
 await f.waitForFunction(()=>typeof (__request.finish??__request.adFinished)==='function');
 await f.evaluate(()=>(__request.start??__request.adStarted)());await pg.keyboard.press('r');
 await find('next').evaluate(el=>el.click());assert.equal(await app.getAttribute('data-screen'),'result');
 await f.evaluate(()=>__request.finish?__request.finish(true):__request.adFinished());await f.waitForFunction(()=>!document.querySelector('[data-action=reward]')||document.querySelector('[data-action=reward]').disabled);
 }else assert.equal(await find('reward').count(),0);
 await find('next').click();await context.locator('#app[data-screen=play]').waitFor();
 const calls=target==='standalone'||failSdk?[]:await f.evaluate(()=>__calls);
 if(target!=='standalone')assert.equal(interceptions,1);
 if(target!=='standalone'&&!failSdk){const names=calls.map(a=>a[0]);assert.equal(names.filter(n=>n==='init').length,1);assert.equal(names.filter(n=>n==='loaded').length,1);assert.ok(names.includes('play')&&names.includes('stop'));if(target==='crazygames'){assert.ok(names.includes('read')&&names.includes('write'));assert.equal(names.includes('rewarded'),full);assert.ok(!names.includes('midgame'))}}
 results.push({target,stage:target==='crazygames'?(full?'full':'basic'):null,failedSDK:failSdk,render:'real browser, '+(target==='standalone'?'offline file':'local iframe'),interceptions,observed:calls.map(a=>a.join(':'))});await ctx.close();
 }
 assert.deepEqual(errors,[]);assert.deepEqual(unexpected,[]);
 const data={chromium:browser.version(),results,jsErrors:errors,unapprovedRemoteRequests:unexpected};
 console.log(JSON.stringify(data,null,2));await fs.writeFile(p.join(root,process.argv.includes('--full-only')?'tests/platform-full-browser-results.json':'tests/platform-browser-results.json'),JSON.stringify(data,null,2)+'\n');
}finally{await browser.close();await new Promise(r=>server.close(r));await fs.rm(fullRoot,{recursive:true,force:true})}
})().catch(err=>{console.error(err);process.exit(1)});
