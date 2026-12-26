/** Real Chromium; loopback server and exact SDK doubles, zero remote traffic.
 * Pass ROOFSTEP_BUILD_DIR to test an unpacked directory tree; --zip exercises the actual delivery ZIPs. */
const {chromium}=require('playwright'),fs=require('node:fs/promises'),p=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),os=require('node:os');
const {pathToFileURL}=require('node:url'),{execFileSync}=require('node:child_process'),{createHash}=require('node:crypto');
const root=p.resolve(__dirname,'..'),types={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const targets={poki:'https://game-cdn.poki.com/scripts/v2/poki-sdk.js',crazygames:'https://sdk.crazygames.com/crazygames-sdk-v3.js'};
const mock=target=>{
const common='window.__prefix="mock-a-";window.__calls=[];let log=(...a)=>window.__calls.push(a);window.__request={};';
return common+(target==='poki'?`
window.PokiSDK={init:async()=>log('init'),gameLoadingFinished:()=>log('loaded'),gameplayStart:()=>log('play'),gameplayStop:()=>log('stop'),measure:(c,n,a)=>log('measure',c,n,a),commercialBreak:f=>{log('commercial');f();return new Promise(ok=>window.__request.commercialFinish=ok)},rewardedBreak:f=>{log('reward');window.__request.start=f;return new Promise(ok=>window.__request.finish=ok)}};`:`
window.CrazyGames={SDK:{environment:'local',init:async()=>log('init'),data:{getItem:k=>{log('read',k);return localStorage.getItem(window.__prefix+k)},setItem:(k,v)=>{log('write',k);localStorage.setItem(window.__prefix+k,v)}},user:{systemInfo:{locale:'cs-CZ'},addAuthListener:f=>window.__auth=f},game:{get settings(){return {muteAudio:true}},addSettingsChangeListener:f=>window.__settings=f,loadingStart:()=>log('loading'),loadingStop:()=>log('loaded'),gameplayStart:()=>log('play'),gameplayStop:()=>log('stop'),reportGameCompletedPercentage:n=>log('percent',n)},ad:{requestAd:(kind,c)=>{log(kind);if(kind==='midgame')c.adError({code:'adCooldown'});else window.__request=c}}}};`);
};
(async()=>{
let built=process.env.ROOFSTEP_BUILD_DIR||p.join(root,'build'),temp=null;
if(process.argv.includes('--zip')){temp=await fs.mkdtemp(p.join(os.tmpdir(),'roofstep-extracted-'));built=temp;const d=process.env.ROOFSTEP_DELIVERY_DIR||p.join(root,'delivery');for(const [dir,tag] of Object.entries({web:'Web',poki:'Poki',itch:'Itch','crazygames-basic':'CrazyGames-Basic','crazygames-full':'CrazyGames-Full','gamedistribution-test-only':'GameDistribution-TEST-ONLY'})){execFileSync('python3',['-m','zipfile','-e',p.join(d,'Roofstep-'+tag+'.zip'),p.join(temp,dir)])}await fs.mkdir(p.join(temp,'standalone'));await fs.copyFile(p.join(d,'Roofstep.html'),p.join(temp,'standalone/Roofstep.html'))}
const results=[],errors=[],unexpected=[],testedFiles={};for(const dir of await fs.readdir(built)){const base=p.join(built,dir);if(!(await fs.stat(base)).isDirectory())continue;testedFiles[dir]={};for(const file of await fs.readdir(base)){const b=await fs.readFile(p.join(base,file));testedFiles[dir][file]=createHash('sha256').update(b).digest('hex')}}

const server=http.createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://127.0.0.1'),dir=u.searchParams.get('dir');
 if(u.pathname==='/frame'&&/^[a-z-]+$/.test(dir)){res.setHeader('content-type','text/html');return res.end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{display:block;width:100vw;height:100dvh;border:0}</style><iframe src="/mount/deeper/'+dir+'/index.html"></iframe>')}
 const m=u.pathname.match(/^\/mount\/deeper\/([a-z-]+)\/(index\.html|sdk-init\.js|game\.js|style\.css)$/);
 if(!m){res.writeHead(404);return res.end()}const buf=await fs.readFile(p.join(built,m[1],m[2]));res.writeHead(200,{'content-type':types[p.extname(m[2])],'cache-control':'no-store','content-length':buf.length});res.end(buf)
}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,...(process.env.ROOFSTEP_CHROMIUM?{executablePath:process.env.ROOFSTEP_CHROMIUM}:{})});
try{
 for(const [dir,failed,variant='reward-path'] of [['standalone',false],['web',false],['itch',false],['poki',false],['crazygames-basic',false],['crazygames-full',false],['gamedistribution-test-only',false],['poki',true],['crazygames-full',true],['poki',false,'plain-next'],['crazygames-full',false,'plain-next']]){
  const target=dir.startsWith('crazygames')?'crazygames':dir.startsWith('gamedistribution')?'gamedistribution':dir,full=dir==='crazygames-full',ctx=await browser.newContext({viewport:{width:907,height:510}}),pg=await ctx.newPage();let intercepted=0;
  await ctx.addInitScript(()=>{window.__celebrationStamps=[];document.addEventListener('DOMContentLoaded',()=>{const el=document.querySelector('#app');if(!el)return;let prior=el.dataset.celebrating;new MutationObserver(()=>{const s=el.dataset.celebrating;if(prior!==s){window.__celebrationStamps.push({value:s,ms:performance.now()});prior=s}}).observe(el,{attributes:true,attributeFilter:['data-celebrating']})})});
  ctx.setDefaultTimeout(9000);pg.on('pageerror',err=>errors.push({dir,err:String(err)}));
  await ctx.route(/^https?:\/\//,async route=>{const url=route.request().url();if(url.startsWith(base+'/'))return route.continue();if(url===targets[target]){intercepted++;return failed?route.abort('internetdisconnected'):route.fulfill({contentType:'text/javascript',body:mock(target)})}unexpected.push(url);return route.abort()});
  try{
   if(dir==='standalone')await pg.goto(pathToFileURL(p.join(built,dir,'Roofstep.html')).href);else await pg.goto(base+'/frame?dir='+dir);
   const f=dir==='standalone'?pg.mainFrame():pg.frames().find(x=>x!==pg.mainFrame());const find=a=>f.locator('[data-action="'+a+'"]').first(),screen=a=>f.locator('#app[data-screen="'+a+'"]');
   await screen('play').waitFor();const firstStarts=await f.evaluate(()=>window.__calls?.filter(x=>x[0]==='play').length||0);assert.equal(firstStarts,0,dir+' false gameplay on boot');
   await f.locator('canvas').focus();await pg.keyboard.press('Escape');await find('resume').click();await f.locator('canvas').focus();await pg.keyboard.press('Enter');await screen('result').waitFor();await find('next').waitFor();
   assert.equal(await f.locator('#app').getAttribute('data-celebrating'),'true',dir+' first celebration not shown');
   const before=await f.evaluate(()=>window.__calls||[]),C=before.map(v=>v[0]);
   assert.equal(await find('skipCelebration').isVisible(),true);assert.equal(await find('reward').count(),0,'reward concealed during active celebration');
   assert.ok(!C.includes('commercial')&&!C.includes('reward')&&!C.includes('midgame'),'no ad on victory alone');
   if(targets[target]&&!failed){const life=C.filter(x=>['play','stop'].includes(x));assert.deepEqual(life,['play','stop'],dir+' SDK lifecycle stops on final move before celebration')}
   let celebrationTest='explicit next during celebration',celebrationWaitMs=null;
   if(variant!=='plain-next'){
     if(['standalone','poki','crazygames-full'].includes(dir)&&!failed){await find('skipCelebration').click();assert.equal(await f.locator('#app').getAttribute('data-celebrating'),'false','skip must show full receipt only');celebrationTest='explicit skip';
     }else{
       await f.waitForFunction(()=>document.querySelector('#app')?.dataset.celebrating==='false');celebrationWaitMs=await f.evaluate(()=>{const t=__celebrationStamps.find(v=>v.value==='true'),end=__celebrationStamps.find(v=>v.value==='false'&&v.ms>t?.ms);return end&&t?Math.round(end.ms-t.ms):null});assert.ok(celebrationWaitMs>=1250&&celebrationWaitMs<6000,dir+' actual DOM mutation duration '+celebrationWaitMs);celebrationTest='natural 1350ms celebration';
     }
     assert.equal(await screen('result').count(),1,'completion or skip does not leave receipt');
     const after=await f.evaluate(()=>window.__calls||[]);assert.ok(!after.some(a=>['commercial','reward','midgame','rewarded'].includes(a[0])),'no ad on auto result reveal or skip');
     assert.deepEqual(after.filter(a=>['play','stop'].includes(a[0])).map(a=>a[0]),C.filter(a=>['play','stop'].includes(a)),'result reveal does not restart lifecycle');
   }

   let rewardTest='absent';if(!failed&&(target==='poki'||full)&&variant!=='plain-next'){const b=find('reward');await b.click();await f.waitForFunction(()=>typeof (__request.finish??__request.adFinished)==='function');await f.evaluate(()=>(__request.start??__request.adStarted)());await pg.keyboard.press('r');await find('next').evaluate(el=>el.click());assert.equal(await screen('result').count(),1);await f.evaluate(()=>__request.finish?__request.finish(true):__request.adFinished());await f.waitForFunction(()=>!document.querySelector('[data-action=reward]')||document.querySelector('[data-action=reward]').disabled);rewardTest='confirmed+no input leakage';
   }else if(target==='gamedistribution'){assert.equal(await f.locator('html').getAttribute('data-test-only'),'true');if(await find('reward').count()){await find('reward').click();await f.waitForFunction(()=>!document.querySelector('[data-action=reward]')||document.querySelector('[data-action=reward]').disabled);rewardTest='TEST-ONLY explicit complete relay'} }
   else if(variant==='plain-next')assert.equal(await find('reward').count(),0);else assert.equal(await find('reward').count(),0);
   await f.waitForTimeout(100);await find('next').click();
   if(target==='poki'&&!failed&&variant==='plain-next'){
     await f.waitForFunction(()=>typeof __request.commercialFinish==='function');
     await find('next').evaluate(el=>el.click());await pg.keyboard.press('r');
     await f.waitForTimeout(1450);
     assert.equal(await screen('result').count(),1);assert.equal(await f.locator('#app').getAttribute('data-celebrating'),'true','ad must freeze pending celebration');
     const during=await f.evaluate(()=>__calls.map(a=>a[0]));assert.equal(during.filter(x=>x==='commercial').length,1);assert.deepEqual(during.filter(x=>['play','stop'].includes(x)),['play','stop']);
     await f.evaluate(()=>__request.commercialFinish());
     celebrationTest='next while celebrating; duplicated action while ad pending suppressed, 1450ms freeze';
   }
   await screen('play').waitFor();await f.waitForFunction(()=>!!document.querySelector('#board'));
   const lifecalls=await f.evaluate(()=>window.__calls||[]);
   if(targets[target]&&!failed)assert.deepEqual(lifecalls.map(x=>x[0]).filter(x=>['play','stop'].includes(x)),['play','stop'],'SDK must not start next route absent player action');

   const calls=await f.evaluate(()=>window.__calls||[]),n=calls.map(a=>a[0]);if(targets[target])assert.equal(intercepted,1);
   if(targets[target]&&!failed){assert.equal(n.filter(x=>x==='init').length,1);assert.equal(n.filter(x=>x==='loaded').length,1);assert.ok(n.includes('play')&&n.includes('stop'),'lifecycle');if(target==='crazygames'){assert.ok(n.includes('read')&&n.includes('write'));assert.equal(n.includes('rewarded'),full&&variant!=='plain-next');assert.ok(!n.includes('midgame'));assert.equal(await f.locator('html').getAttribute('lang'),'cs')}}
   if(variant==='plain-next'&&target==='poki'){assert.equal(n.filter(x=>x==='commercial').length,1);assert.equal(n.includes('reward'),false)}
   if(variant==='plain-next'&&target==='crazygames'){
    assert.equal(n.includes('midgame'),false,'CG MUST NOT interrupt immediately after first tutorial win');
    const old=await f.evaluate(()=>localStorage.getItem(__prefix+'roofstep.dispatch.v3'));assert.ok(Object.keys(JSON.parse(old).p.stars).length>=1);
    await f.evaluate(()=>{window.__prefix='mock-b-';__auth()});await screen('home').waitFor();
    assert.equal(await f.evaluate(()=>localStorage.getItem(__prefix+'roofstep.dispatch.v3')),null,'old account leaked state to empty new account');
    await find('play').click();await screen('play').waitFor();await f.waitForFunction(()=>localStorage.getItem(__prefix+'roofstep.dispatch.v3'));
    const fresh=await f.evaluate(()=>JSON.parse(localStorage.getItem(__prefix+'roofstep.dispatch.v3')));assert.equal(Object.keys(fresh.p.stars).length,0,'new account must begin fresh');
   }
   results.push({dir,variant,celebrationTest,celebrationWaitMs,failedSDK:failed,inIframe:dir!=='standalone',observedStage:await f.locator('html').getAttribute('data-stage'),sdkInterceptions:intercepted,optionalReward:rewardTest,calls});
  }catch(e){throw Error(dir+': '+e+'; pageErrors='+JSON.stringify(errors))}finally{await ctx.close()}
 }
 assert.deepEqual(errors,[]);assert.deepEqual(unexpected,[]);const data={date:new Date().toISOString(),chromium:browser.version(),fixture:temp?'extracted delivery archives':'build folders',warning:'Real Chromium, local vendor API doubles or deliberately blocked URLs. No live SDK, ads, portal account, uploads or physical device.',testedFiles,runs:results,jsErrors:errors,unapprovedRemoteRequests:unexpected};const out=p.join(root,'evidence','platform-browser'+(temp?'-unpacked':'')+'.json');await fs.mkdir(p.dirname(out),{recursive:true});await fs.writeFile(out,JSON.stringify(data,null,2)+'\n');console.log(JSON.stringify(results.map(({dir,variant,celebrationTest,celebrationWaitMs})=>({dir,variant,celebrationTest,celebrationWaitMs}))));console.log(results.length+' passed; unexpected requests = '+unexpected.length+'; page errors = '+errors.length+'; '+p.relative(root,out))
}finally{await browser.close();await new Promise(r=>server.close(r));if(temp)await fs.rm(temp,{recursive:true,force:true})}
})().catch(err=>{console.error(err);process.exit(1)});
