/** Real pointer-only traversal from an empty browser context. Uses independent BFS
 * for targets, never dispatch or game state setters. Capture also verifies hint-
 * assisted records. Only animation rAF advances deterministically in this test;
 * this is a functional regression, not timing/performance evidence.
 * QA_CHROME=/... node tests/full-campaign.cjs [--assisted] [--file=/path/Roofstep.html]
 * node tests/full-campaign.cjs --limit=12 for a representative early smoke.
 */
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const D=path.resolve(__dirname,'..'),ev=path.join(D,'evidence/qa-v21');fs.mkdirSync(ev,{recursive:true});
 const {campaign}=await import(pathToFileURL(path.join(D,'src/levels.mjs')));
 const {oracle}=await import(pathToFileURL(path.join(D,'tests/qa-v2-oracle.mjs')));const {boardGeometry}=await import(pathToFileURL(path.join(D,'src/render.mjs')));
 const launch={headless:true,args:['--disable-dev-shm-usage','--disable-gpu']};if(process.env.QA_CHROME||process.env.CHROMIUM_PATH)launch.executablePath=process.env.QA_CHROME||process.env.CHROMIUM_PATH;
 const b=await chromium.launch(launch);const p=await b.newPage({viewport:{width:907,height:510},reducedMotion:'reduce'}),errors=[],requests=[];
 const dir=process.argv.find(s=>s.startsWith('--dir='))?.slice(6),server=dir?await require('./qa-v2-harness.cjs').host(path.resolve(dir)):null;
 const file=process.argv.find(s=>s.startsWith('--file='))?.slice(7),url=server?server.url:file?pathToFileURL(path.resolve(file)).href:'http://roofstep.test/', assisted=process.argv.includes('--assisted'),cap=+(process.argv.find(s=>s.startsWith('--limit='))?.slice(8)||campaign.length);
 const label=(assisted?'assisted':'clean')+(server?'-web':file?'-build':'-source')+(cap<campaign.length?'-partial':'')+(process.argv.includes('--release')?'-final':'');
 p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await p.route(/^https?:/,async r=>{let u=new URL(r.request().url());if(server&&u.origin===server.origin)return r.continue();if(file||server||u.origin!=='http://roofstep.test'){requests.push(u.origin);return r.abort();}
 let f=path.resolve(D,'.'+(u.pathname==='/'?'/index.html':u.pathname));if(!f.startsWith(D+'/')||!fs.existsSync(f))return r.fulfill({status:404,body:''});
 return r.fulfill({body:fs.readFileSync(f),contentType:f.endsWith('.html')?'text/html':f.endsWith('.css')?'text/css':'text/javascript'});});
 await p.addInitScript(()=>{let callbacks=new Map(),seq=0,t=performance.now();window.requestAnimationFrame=f=>{callbacks.set(++seq,f);return seq};window.cancelAnimationFrame=i=>callbacks.delete(i);window.__qaFrames=n=>{for(let i=0;i<n;i++){t+=60;const cc=[...callbacks.values()];callbacks.clear();for(const f of cc)f(t);}};window.__qaHints=0;document.addEventListener('click',e=>{if(e.target.closest?.('[data-action="hint-confirm"]'))window.__qaHints++;},true)});
 const frames=(n=3)=>p.evaluate(n=>window.__qaFrames(n),n);
 const action=async id=>{let loc=p.locator('[data-action="'+id+'"]:visible').last(),r=await loc.boundingBox();if(!r)throw Error('Missing button '+id);await p.mouse.click(r.x+r.width/2,r.y+r.height/2);await frames(2);};
 const screen=()=>p.locator('#app').getAttribute('data-screen'), saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('roofstep.dispatch.v3')));let rows=[];
 try{await p.goto(url);await p.waitForFunction(()=>document.querySelector('#app')?.dataset.screen==='play',null,{polling:25,timeout:9000});await frames(4);
 for(let i=0;i<Math.min(cap,campaign.length);i++){
  let l=campaign[i],ind=oracle(l);assert(ind.solvable&&ind.moves.length===l.par,l.id);if(await screen()!=='play')throw Error('Expected play at '+l.id);
  if(assisted){await action('hint');await action('hint-confirm');}const r=await p.locator('#board').boundingBox();let g=boardGeometry(l,r.width,r.height);
  let moveNo=0;
  for(const [e,x,y] of ind.moves){const pt=g.xy(x,y);await p.mouse.click(r.x+pt.x,r.y+pt.y);await frames(4);moveNo++;
    if(moveNo===1||moveNo===ind.moves.length){const d=await saved(), slot=d.slots.campaign;if(slot.index!==i||slot.path.length!==moveNo)throw Error('Pointer not applied '+l.id+' #'+moveNo+' wanted '+[x,y]+' actual slot '+JSON.stringify(slot)+' screen '+await screen());}
  }
  assert.equal(await screen(),'result',l.id);const s=await saved(),pstar=s.p.stars[l.id];assert.equal(pstar,assisted?2:3,l.id+' stars');assert.equal((assisted?s.p.assistedBest:s.p.best)[l.id],l.par,l.id+' best');
  rows.push({id:l.id,par:l.par,stars:pstar});if((i+1)%18===0){console.log('Completed route '+(i+1)+'/'+campaign.length+'; '+label);}
  if(i+1<cap){await p.waitForTimeout(170);await action('next');await frames(3);await p.waitForTimeout(260);await p.waitForTimeout(260);}
 }
 const data=await saved(), calls=await p.evaluate(()=>window.__qaHints);assert.equal(calls,assisted?rows.length:0);assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
 if(rows.length===campaign.length){assert.equal(data.p.unlocked,campaign.length-1);assert(data.p.achievements.includes('master'));assert.equal(Object.keys(data.p.stars).length,campaign.length);await p.waitForTimeout(180);await action('next');assert.notEqual(await screen(),'play');}
 let result={browser:b.version(),variant:label,count:rows.length,pointerSwings:rows.reduce((s,r)=>s+r.par,0),stars:rows.reduce((s,r)=>s+r.stars,0),hintConfirmations:calls,external:requests,pageErrors:errors,unlocked:data.p.unlocked,achievements:data.p.achievements,routes:rows};fs.writeFileSync(path.join(ev,'campaign-'+label+'.json'),JSON.stringify(result,null,2));console.log('PASS '+label,rows.length,result.pointerSwings,result.stars,'stars');
 }catch(e){try{await p.screenshot({path:path.join(ev,'failure-'+label+'.png'),timeout:3000});console.log('last complete',rows.at(-1), 'errors',errors,(await p.locator('body').innerText()).slice(0,600));}catch{}throw e;}finally{await b.close();await server?.close();}
})().catch(e=>{console.error(e);process.exit(1)});
