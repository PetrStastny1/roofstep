const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
(async()=>{
 const phase=process.argv.includes('--early')?'first-slice':'final-slice',folder=path.join(process.cwd(),'evidence/playtest',phase),routes=JSON.parse(fs.readFileSync(path.join(folder,'routes.json')));
 const {campaign}=await import('../src/levels.mjs'),E=await import('../src/engine.mjs'),slice=phase==='first-slice'?JSON.parse(fs.readFileSync('evidence/levels-slice.json')):routes.map(r=>campaign.find(l=>l.id===r.id));
 const h=http.createServer((r,s)=>{let f=path.join(folder,new URL(r.url,'http://127.0.0.1').pathname);if(!fs.existsSync(f)||!fs.statSync(f).isFile()){s.writeHead(404);s.end();return}s.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});s.end(fs.readFileSync(f))});await new Promise(r=>h.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+h.address().port+'/Game.html?sample=';
 const exe=process.env.CHROMIUM_PATH||['/tmp/roofstep-browsers/chrome-headless-shell-linux64/chrome-headless-shell','/usr/bin/chromium'].find(fs.existsSync);
 const browser=await chromium.launch({executablePath:exe,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});const results=[];
 try{
 for(let k=0;k<slice.length;k++){let l=slice[k],context=await browser.newContext({viewport:{width:k%2?430:360,height:k%2?932:640},reducedMotion:'reduce'}),p=await context.newPage();p.setDefaultTimeout(7500);let errors=[],requests=[];p.on('pageerror',e=>errors.push(String(e)));p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:'))requests.push(r.url())});
  const start=Date.now();
  try{
   await p.goto(url+(k+1));await p.locator('#app[data-screen=play]').waitFor();await p.locator('#board').focus();await p.waitForTimeout(140);let s=E.createState(l);
   if([0,2,9,11].includes(k))await p.screenshot({path:path.join(folder,'sample-'+(k+1)+'.png')});
   for(const m of l.solution){const moves=E.legalMoves(s).sort((a,b)=>a.target[1]-b.target[1]||a.target[0]-b.target[0]);let ix=moves.findIndex(x=>x.target.join()===m.target.join());if(ix<0)throw Error('invalid witness');
    for(let i=0;i<=ix;i++)await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');s=E.applyMove(s,m);await p.waitForTimeout(115);
   }
   await p.locator('#app[data-screen=result]').waitFor();let dom=await p.locator('.screen-layer').innerText();if(requests.length)errors.push('External requests: '+requests.join(','));const keys=await p.evaluate(()=>Object.keys(localStorage));if(keys.some(k=>k.startsWith('roofstep.')&&!k.startsWith('roofstep.test12.')))errors.push('Non-test save key used: '+keys.join(','));results.push({id:l.id,par:l.par,elapsedMs:Date.now()-start,won:true,errors,result:dom.split('\n').slice(0,8).join(' | ')});
  }catch(e){results.push({id:l.id,par:l.par,won:false,errors:[...errors,String(e.message)],dom:(await p.locator('body').innerText()).slice(0,700)});}
  await context.close();console.log(JSON.stringify(results.at(-1)));
 }
 }finally{await browser.close();await new Promise(r=>h.close(r));}
 fs.writeFileSync(path.join(folder,'browser-smoke.json'),JSON.stringify({browser:'Chromium '+browser.version(),physicalDevice:false,input:'keyboard through browser; no hints or game-state injection',results},null,2));if(results.some(r=>!r.won||r.errors.length))process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)});
