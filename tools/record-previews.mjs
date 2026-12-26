/* Optional capture of real gameplay in local Chromium with two viewport shapes.
   No portals are contacted: requests are fulfilled from source files. */
import {createRequire} from 'node:module';import path from 'node:path';import fs from 'node:fs/promises';import {fileURLToPath} from 'node:url';import {spawnSync} from 'node:child_process';
import {campaign} from '../src/levels.mjs';import {solve} from '../src/engine.mjs';
const require=createRequire(import.meta.url),{chromium}=require('playwright');const root=path.resolve(fileURLToPath(new URL('../',import.meta.url)));
const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE||process.env.ROOFSTEP_CHROMIUM||undefined,headless:true,args:['--disable-dev-shm-usage','--disable-gpu']});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css'};const log=[];
function pixel(level,target,r){const X=level.anchors.map(a=>a.x),Y=level.anchors.map(a=>a.y),lo=Math.min(...X),hi=Math.max(...X),bot=Math.min(...Y),top=Math.max(...Y),W=r.width,H=r.height,iso=.82,px=Math.min(18,.033*W),py=Math.min(15,.039*H);let s=Math.min((W-2*px)/(hi-lo+1.04),(H-2*py)/(iso*(top-bot)+1.08));s=Math.max(6,Math.min(s,210,Math.max(108,.49*Math.min(W,H))));return[r.x+W*.5+(target[0]-(hi+lo)/2)*s,r.y+H*.507+(target[1]-(top+bot)/2)*s*iso]}
const button=(p,a)=>p.locator(`[data-action="${a}"]:visible`).first();const state=(p,s)=>p.waitForFunction(s=>document.querySelector('#app')?.dataset.screen===s,s,{timeout:12000});
async function record(name,viewport,output){
 const c=await browser.newContext({viewport,deviceScaleFactor:1});const p=await c.newPage();const errors=[];const requests=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await c.route(/^https?:/,async route=>{const u=new URL(route.request().url());if(u.origin!=='http://roofstep.test'){requests.push(u.origin);return route.abort()};try{const file=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':u.pathname));if(!file.startsWith(root+path.sep))throw Error();await route.fulfill({body:await fs.readFile(file),contentType:mime[path.extname(file)]||'application/octet-stream'})}catch{await route.fulfill({status:404,body:'Missing capture file'})}});
 await p.goto('http://roofstep.test/');await state(p,'home');await button(p,'play').click();await state(p,'play');await p.waitForTimeout(300);
 const dir=path.join(root,'marketing','.capture-frames',name);await fs.mkdir(dir,{recursive:true});const ses=await c.newCDPSession(p);let seq=[],capStarted=Date.now();
 await ses.send('Page.enable');ses.on('Page.screencastFrame',f=>{void ses.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{});if(seq.length<900)seq.push({data:f.data,t:Date.now()})});await ses.send('Page.startScreencast',{format:'jpeg',quality:90,maxWidth:viewport.width,maxHeight:viewport.height,everyNthFrame:1});
 let moves=0,levels=0;let start=Date.now();await p.waitForTimeout(500);
 for(let i=0;i<campaign.length&&Date.now()-start<15500;i++){
  const l=campaign[i];let count=0;
  for(const m of solve(l).moves){if(Date.now()-start>=15500)break;const rect=await p.locator('#board').boundingBox();let [x,y]=pixel(l,m.target,rect);await p.mouse.click(x,y);count++;moves++;
   await p.waitForFunction(n=>Number(document.querySelector('.meter b')?.textContent)===n||document.querySelector('#app')?.dataset.screen==='result',count,{timeout:8000});await p.waitForTimeout(650);}
  if(count===l.par){await state(p,'result');levels++;await p.waitForTimeout(500);await button(p,'next').click();await state(p,'play');await p.waitForTimeout(350)}
 }
 const remain=16000-(Date.now()-start);if(remain>0)await p.waitForTimeout(remain);let elapsed=Date.now()-capStarted;await ses.send('Page.stopScreencast');await ses.detach();await c.close();
 if(seq.length<15)throw Error('Too few genuine screencast frames '+name+': '+seq.length);
 // Real time, no fast forwarding. Fill the actual time between frames, including static screen waits.
 const lines=[];for(let i=0;i<seq.length;i++){const f='f'+String(i).padStart(4,'0')+'.jpg';await fs.writeFile(path.join(dir,f),Buffer.from(seq[i].data,'base64'));lines.push(`file '${f}'`);let dt=i<seq.length-1?Math.max(.001,(seq[i+1].t-seq[i].t)/1000):Math.max(.033,(capStarted+elapsed-seq[i].t)/1000);lines.push('duration '+dt.toFixed(5));}lines.push(`file 'f${String(seq.length-1).padStart(4,'0')}.jpg'`);await fs.writeFile(path.join(dir,'frames.txt'),lines.join('\n')+'\n');
 const intermediate=path.join(dir,'capture.mp4');const {width,height}=output;let r=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i','frames.txt','-vf',`fps=30,scale=${width}:${height}:force_original_aspect_ratio=decrease,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2,setsar=1`,'-t','16.5','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-an','-movflags','+faststart',intermediate],{cwd:dir,encoding:'utf8'});if(r.status!==0)throw Error(r.stderr);
 // Opening cover is synthesized as a static thumbnail frame, followed by unchanged actual capture.
 const cover=path.join(root,'marketing',name==='landscape'?'CrazyGames-Cover-Landscape.jpg':'CrazyGames-Cover-Portrait.jpg');
 const dest=path.join(root,'marketing',name==='landscape'?'Roofstep-Gameplay-Landscape.mp4':'Roofstep-Gameplay-Portrait.mp4');
 try{await fs.access(cover);r=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-loop','1','-framerate','30','-t','0.7','-i',cover,'-i',intermediate,'-filter_complex',`[0:v]scale=${width}:${height},setsar=1[a];[1:v]setsar=1[b];[a][b]concat=n=2:v=1:a=0[v]`,'-map','[v]','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-an','-movflags','+faststart',dest],{encoding:'utf8'});if(r.status!==0)throw Error(r.stderr)}catch(e){if(e.code!=='ENOENT')throw e;await fs.copyFile(intermediate,dest)}
 const info=spawnSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=width,height,r_frame_rate,duration','-of','json',dest],{encoding:'utf8'});log.push({name,frames:seq.length,capturedWallMs:elapsed,moves,levels,actualPreview:JSON.parse(info.stdout),errors,externalRequests:requests});console.log(JSON.stringify(log.at(-1)));
}
try{await record('landscape',{width:1280,height:720},{width:1920,height:1080});await record('portrait',{width:800,height:1200},{width:1080,height:1620})}finally{await browser.close();await fs.writeFile(path.join(root,'marketing','PREVIEW-REPORT.json'),JSON.stringify(log,null,2)+'\n')}
