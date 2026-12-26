// A real game is rendered once per time step (not interpolated footage).
// Playwright clock advances the running application's rAF in 1/60s increments;
// actual Playwright mouse events deliver couriers at normal in-game speed.
import fs from 'node:fs/promises';import os from 'node:os';import path from 'node:path';import {createHash} from 'node:crypto';import {createRequire} from 'node:module';import {spawnSync} from 'node:child_process';
import {campaign} from '../src/levels.mjs';import {solve} from '../src/engine.mjs';import {boardGeometry} from '../src/render.mjs';
const require=createRequire(import.meta.url),{chromium}=require('playwright');const html=await fs.readFile('build/standalone/Roofstep.html');const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'roofstep-poki-frames-'));
const browser=await chromium.launch({executablePath:process.env.ROOFSTEP_CHROMIUM||undefined,headless:true,args:['--disable-dev-shm-usage','--no-sandbox']});const p=await browser.newPage({viewport:{width:1080,height:1080},deviceScaleFactor:1});const errors=[],requests=[],hashes=new Set(),inputLog=[];p.on('pageerror',e=>errors.push(String(e)));
await p.route('**/*',r=>{if(r.request().url()==='https://roofstep.test/')return r.fulfill({contentType:'text/html; charset=utf-8',body:html});requests.push(r.request().url());return r.abort()});
async function swing(index,mi){const m=solve(campaign[index]).moves[mi],r=await p.locator('#board').boundingBox();const {x,y}=boardGeometry(campaign[index],r.width,r.height).xy(...m.target);await p.mouse.click(r.x+x,r.y+y);inputLog.push({type:'swing',route:index+1,move:mi+1,virtualMs:await p.evaluate(()=>performance.now())});}
async function next(){const loc=p.locator('[data-action=next]:visible').first();if(!await loc.isVisible())throw Error('Result is not visible at anticipated frame');await loc.click({force:true});inputLog.push({type:'continue',virtualMs:await p.evaluate(()=>performance.now())});}
try{
 await p.clock.install({time:new Date('2026-12-26T05:00:00Z')});await p.goto('https://roofstep.test/');await p.waitForFunction(()=>document.querySelector('#app')?.dataset.screen==='play');await p.clock.pauseAt(new Date((await p.evaluate(()=>Date.now()))+50));
 let wanted=0;
 for(let f=0;f<300;f++){
  const t=Math.floor(f*1000/60);if(t>wanted){await p.clock.runFor(t-wanted);wanted=t;}
  if(f===30)await swing(0,0);if(f===92)await next();if(f===120)await swing(1,0);if(f===158)await swing(1,1);if(f===220)await next();if(f===250)await swing(2,0);
  const buffer=await p.screenshot({type:'jpeg',quality:90,animations:'allow'});hashes.add(createHash('sha256').update(buffer).digest('hex'));await fs.writeFile(path.join(tmp,'f'+String(f).padStart(4,'0')+'.jpg'),buffer);
  if(f%60===0)console.log('frame '+f+', screen '+await p.locator('#app').getAttribute('data-screen'));
 }
 const file=path.resolve('marketing/poki/gameplay-square.mp4');const r=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-framerate','60','-i','f%04d.jpg','-frames:v','300','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-an','-movflags','+faststart',file],{cwd:tmp,encoding:'utf8'});if(r.status!==0)throw Error(r.stderr);
 const meta=JSON.parse(spawnSync('ffprobe',['-v','error','-show_entries','stream=codec_type,width,height,r_frame_rate,nb_frames,duration:format=duration,size','-of','json',file],{encoding:'utf8'}).stdout);
 const result={method:'300 real Chromium screenshot frames at fixed 1/60 second in-game-clock steps via Playwright (actual DOM pointer actions; no frame interpolation or time compression); not a realtime device screen recording or performance measurement',sha256Html:createHash('sha256').update(html).digest('hex'),browser:browser.version(),renderedFrames:300,distinctFrameHashes:hashes.size,inputLog,errors,requests,meta};await fs.writeFile('evidence/poki-fixed-capture.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));if(errors.length||requests.length)throw Error('Unexpected game error/network');
}finally{await browser.close();await fs.rm(tmp,{recursive:true,force:true});}
