/* Optional local marketing capture: real headless Chromium, no external traffic.
   Set PLAYWRIGHT_CHROMIUM_EXECUTABLE for nonstandard Chromium installations. */
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import path from 'node:path';
import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {campaign} from '../src/levels.mjs';
import {solve} from '../src/engine.mjs';
const require=createRequire(import.meta.url), {chromium}=require('playwright');
const root=path.resolve(fileURLToPath(new URL('../',import.meta.url)));
const out=path.join(root,'marketing','screenshots'), frames=path.join(root,'marketing','.capture-frames');
await fs.mkdir(out,{recursive:true});await fs.mkdir(frames,{recursive:true});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{try{const url=new URL(req.url,'http://127.0.0.1');const name=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));if(!name.startsWith(root+path.sep)&&name!==root)throw Error();const b=await fs.readFile(name);res.writeHead(200,{'Content-Type':mime[path.extname(name)]||'application/octet-stream','Cache-Control':'no-store'});res.end(b)}catch{res.writeHead(404);res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const executablePath=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE||process.env.ROOFSTEP_CHROMIUM||undefined;
const browser=await chromium.launch({executablePath,headless:true,args:['--disable-dev-shm-usage','--disable-gpu']});
const errors=[],requests=[], evidence=[];
async function context(opts={}){const c=await browser.newContext(opts);await c.route('**/*',route=>{const u=route.request().url();requests.push(u);return u.startsWith(base)||u.startsWith('data:')?route.continue():route.abort()});return c}
function watch(p){p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})}
const sel=(a,v)=>`[data-action="${a}"]${v===undefined?'':`[data-value="${v}"]`}`;
async function click(p,a,v){await p.locator(sel(a,v)).filter({visible:true}).first().click({timeout:8000});}
async function shot(p,n,detail){await p.screenshot({path:path.join(out,n+'.png'),animations:'allow'});evidence.push({file:n+'.png',detail,viewport:p.viewportSize()});}
async function board(p){await p.locator('#board').waitFor({state:'visible',timeout:8000});await p.waitForTimeout(300)}
async function swing(p,level,m){const r=await p.locator('#board').boundingBox();const xs=level.anchors.map(a=>a.x),ys=level.anchors.map(a=>a.y),lo=Math.min(...xs),hi=Math.max(...xs),bot=Math.min(...ys),top=Math.max(...ys),W=r.width,H=r.height,iso=.82,px=Math.min(18,.033*W),py=Math.min(15,.039*H);let scale=Math.min((W-2*px)/(hi-lo+1.04),(H-2*py)/(iso*(top-bot)+1.08));scale=Math.max(6,Math.min(scale,210,Math.max(108,.49*Math.min(W,H))));await p.mouse.click(r.x+W*.5+(m.target[0]-(hi+lo)/2)*scale,r.y+H*.507+(m.target[1]-(top+bot)/2)*scale*iso);await p.waitForTimeout(700)}
let recordingFailed=null;
try{
 const c=await context({viewport:{width:1280,height:720},deviceScaleFactor:1});const p=await c.newPage();watch(p);await p.goto(base);await p.locator(sel('play')).first().waitFor({state:'visible'});await p.waitForTimeout(200);await shot(p,'01-depot','Fresh English depot, default progress');
 await click(p,'play');await board(p);await shot(p,'02-first-light','Campaign route 01, first playable state');
 // Actual interaction recorded with Chrome DevTools screencast rather than reconstructing images.
 let seq=[],session;
 try{if(!process.argv.includes('--record'))throw Error('screencast not requested in this capture pass');session=await c.newCDPSession(p);await session.send('Page.enable');session.on('Page.screencastFrame',f=>{void session.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{});if(seq.length<240)seq.push({data:f.data,t:f.metadata?.timestamp||Date.now()/1000});});await session.send('Page.startScreencast',{format:'jpeg',quality:90,maxWidth:960,maxHeight:540,everyNthFrame:1});await p.waitForTimeout(600)}catch(e){recordingFailed=String(e)}
 await swing(p,campaign[0],solve(campaign[0]).moves[0]);await p.locator(sel('next')).first().waitFor({state:'visible',timeout:12000});await p.waitForTimeout(350);await shot(p,'03-delivered','Actual route 01 completion/receipt after a legal move');await p.waitForTimeout(500);
 await click(p,'next');await board(p);await click(p,'hint');await p.waitForTimeout(250);await swing(p,campaign[1],solve(campaign[1]).moves[0]);await p.waitForTimeout(400);
 if(session){try{await session.send('Page.stopScreencast');await session.detach();if(seq.length>=8){const lines=[];for(let i=0;i<seq.length;i++){const name='f'+String(i).padStart(4,'0')+'.jpg';await fs.writeFile(path.join(frames,name),Buffer.from(seq[i].data,'base64'));lines.push(`file '${name}'`);let dt=i<seq.length-1?Math.max(.017,Math.min(.7,seq[i+1].t-seq[i].t)):.8;lines.push('duration '+dt.toFixed(5));}lines.push(`file 'f${String(seq.length-1).padStart(4,'0')}.jpg'`);await fs.writeFile(path.join(frames,'frames.txt'),lines.join('\n')+'\n');const res=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i','frames.txt','-vf','fps=30,scale=960:540:force_original_aspect_ratio=decrease,pad=960:540:(ow-iw)/2:(oh-ih)/2','-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart',path.join(root,'marketing','Roofstep-Gameplay.mp4')],{cwd:frames,encoding:'utf8'});if(res.status!==0)throw Error(res.stderr);evidence.push({file:'Roofstep-Gameplay.mp4',detail:'Actual local Chromium screencast of a route completion and next route; silent.',capturedFrames:seq.length})}else recordingFailed='CDP gave fewer than 8 frames';}catch(e){recordingFailed=String(e)}}
 // New context with a clearly staged, already-unlocked local test save. No public account or remote modification.
 const c2=await context({viewport:{width:1280,height:720},deviceScaleFactor:1});await c2.addInitScript(({entries})=>{if(!localStorage.getItem('roofstep.dispatch.v2'))localStorage.setItem('roofstep.dispatch.v2',JSON.stringify({v:2,lang:'en',s:{music:false,sfx:false,reducedMotion:false,theme:0,character:0},p:{stars:Object.fromEntries(entries.map(([id])=>[id,3])),best:Object.fromEntries(entries),dailyBest:{},totalDelivered:120,endlessBest:4,achievements:['first','perfect','district']},slots:{},nextPreview:null}));},{entries:campaign.slice(0,59).map(l=>[l.id,l.par])});const p2=await c2.newPage();watch(p2);await p2.goto(base);await click(p2,'campaign');await p2.waitForTimeout(300);await shot(p2,'04-city-atlas','Real map screen, test save used to unlock all districts');
 for(const [i,n] of [[11,'05-copper-market'],[22,'06-foundry-locks'],[32,'07-windward-docks'],[42,'08-clockglass-arcade'],[59,'09-aurora-works']]){
  if(await p2.locator('#board').isVisible()){await click(p2,'pause');await click(p2,'home');await click(p2,'campaign');}
  await click(p2,'district',Math.floor(i/10));await click(p2,'level',i);await board(p2);await shot(p2,n,`Actual campaign route ${i+1}, staged unlocked test save; no rendering mockup`);
 }
 const cm=await context({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const mp=await cm.newPage();watch(mp);await mp.goto(base);await click(mp,'daily');await board(mp);await shot(mp,'10-daily-mobile','Real Chromium mobile/touch emulation, daily mode (not a physical phone)');
 const cp=await context({viewport:{width:800,height:1200},deviceScaleFactor:1,hasTouch:true,isMobile:true});const pp=await cp.newPage();watch(pp);await pp.goto(base);await click(pp,'play');await board(pp);await shot(pp,'11-first-light-mobile','Real portrait Chromium capture, campaign route 01 (emulated touch)');
 await c.close();await c2.close();await cm.close();await cp.close();
} finally {await browser.close();await new Promise(r=>server.close(r));await fs.writeFile(path.join(root,'marketing','CAPTURE-REPORT.json'),JSON.stringify({chromium:browser.version(),evidence,errors,externalRequests:requests.filter(u=>!u.startsWith(base)&&!u.startsWith('data:')),recordingFailed},null,2)+'\n');console.log(JSON.stringify({evidenceCount:evidence.length,errors,recordingFailed}));}
