import {createState,legalMoves,applyMove,solveAsync} from './engine.mjs';
import {campaign,districts,generateLevel} from './levels.mjs';
import {createRenderer} from './render.mjs';
import {createUI} from './ui.mjs';
import {createAudio} from './audio.mjs';
import {createPlatform} from './platform.mjs';

/** Dispatch owns the only mutable session. Puzzle states themselves are immutable.
 * The save is a versioned journal of actual legal moves; never trust a stored board. */
const KEY='roofstep.dispatch.v2';
const today=()=>new Date().toISOString().slice(0,10);
const clampInt=(v,lo,hi,d=lo)=>Number.isSafeInteger(v)&&v>=lo&&v<=hi?v:d;
const obj=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{};
const emptyProgress=()=>({stars:{},best:{},unlocked:0,endlessBest:0,dailyBest:{},totalDelivered:0,unlockedThemes:[0],unlockedCharacters:[0],achievements:[]});
const defaults=()=>({music:true,sfx:true,reducedMotion:!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,theme:0,character:0});
const model={screen:'home',modal:null,lang:'en',mode:'campaign',levelIndex:0,level:null,state:null,districts,campaign,progress:emptyProgress(),settings:defaults(),result:null,canUndo:false,hintAvailable:false,message:'',date:today(),rewardAvailable:false,rewardTheme:null};
const audio=createAudio(),platform=createPlatform(),ui=createUI(document.querySelector('#app'),dispatch),renderer=createRenderer(ui.canvas);
const canvas=ui.canvas;
if(!canvas.hasAttribute('tabindex'))canvas.tabIndex=0;
canvas.style.touchAction='none';
let ready=false,deferred=null,priorModal=null,slots={},history=[],journal=[],runSeed='',dateKey=today();
let legal=[],hover=null,hint=null,hintBusy=false,hintEpoch=0,hintPath=[],anim=null,wonDelay=0,raf=0,last=0,clock=0;
let starting=false,adLocks=0,nativePause=false,muted=false,gameplay=false,audioUnlocked=false,preview=null,nextPreview=null,adWatched=false,playCount=0;
let pendingSave=null,saving=false;
const tr=(a,b)=>model.lang==='cs'?b:a;
const equalMove=(a,b)=>!!a&&!!b&&a.end===b.end&&a.target[0]===b.target[0]&&a.target[1]===b.target[1];
function updateRewards(){
 const p=model.progress,total=Object.values(p.stars).reduce((a,b)=>a+b,0),wins=Object.keys(p.stars).length;
 p.unlockedThemes=[0,10,40,90].flatMap((t,i)=>total>=t?[i]:[]);
 p.unlockedCharacters=[0,5,20,45].flatMap((t,i)=>wins>=t?[i]:[]);
 // Only completed contiguous campaign routes unlock the next one.
 let u=0;while(u<campaign.length-1&&p.stars[campaign[u].id])u++;p.unlocked=u;
}
function restore(raw){
 if(!raw)return;
 try{
  const x=JSON.parse(raw);if(x.v!==2)return;const p=obj(x.p),s=obj(x.s),d=defaults();
  model.lang=x.lang==='cs'?'cs':'en';nextPreview=clampInt(x.nextPreview,0,3,null);
  model.settings={music:typeof s.music==='boolean'?s.music:d.music,sfx:typeof s.sfx==='boolean'?s.sfx:d.sfx,reducedMotion:typeof s.reducedMotion==='boolean'?s.reducedMotion:d.reducedMotion,theme:clampInt(s.theme,0,3),character:clampInt(s.character,0,3)};
  for(const l of campaign){const n=clampInt(p.stars?.[l.id],1,3,0),best=clampInt(p.best?.[l.id],1,1e6,0);if(n&&best){model.progress.stars[l.id]=n;model.progress.best[l.id]=best;}}
  for(const [k,v] of Object.entries(obj(p.dailyBest)))if(/^\d{4}-\d{2}-\d{2}$/.test(k)&&clampInt(v,1,1e6,0))model.progress.dailyBest[k]=v;
  model.progress.totalDelivered=clampInt(p.totalDelivered,0,1e9);model.progress.endlessBest=clampInt(p.endlessBest,0,1e6);
  model.progress.achievements=[...new Set((Array.isArray(p.achievements)?p.achievements:[]).filter(k=>['first','perfect','district','daily','endless','master'].includes(k)))];
  updateRewards();if(!model.progress.unlockedThemes.includes(model.settings.theme))model.settings.theme=0;
  if(!model.progress.unlockedCharacters.includes(model.settings.character))model.settings.character=0;
  for(const name of ['campaign','daily','endless']){
    const v=obj(x.slots?.[name]);if(Number.isInteger(v.index)&&v.index>=0&&v.index<=1e6&&typeof v.seed==='string'&&v.seed.length<128&&Array.isArray(v.path)&&v.path.length<=5000){slots[name]={index:v.index,seed:v.seed,path:v.path,done:v.done===true,skin:clampInt(v.skin,0,3,null)};}
  }
 }catch{/* An invalid or old save must not block a new game. */}
}
function persist(){
 if(!ready)return;
 pendingSave=JSON.stringify({v:2,lang:model.lang,s:model.settings,p:model.progress,slots,nextPreview});
 if(saving)return; saving=true;
 void (async()=>{while(pendingSave!==null){const value=pendingSave;pendingSave=null;try{await platform.save(KEY,value);}catch{/* Game stays playable when persistence is denied. */}}saving=false;})();
}
function commitSlot(done=false){
 slots[model.mode]={index:model.levelIndex,seed:model.mode==='daily'?dateKey:runSeed,path:journal.map(m=>[m.end,m.target[0],m.target[1]]),done,skin:preview};persist();
}
function audioSync(){audio.setEnabled(model.settings.music&&!muted,model.settings.sfx&&!muted);}
function unlock(){if(!audioUnlocked){audioUnlocked=true;try{audio.unlock();}catch{}audioSync();syncLifecycle();}}
function blocked(){return document.hidden||adLocks>0||nativePause;}
function syncLifecycle(){
 const on=ready&&model.screen==='play'&&!model.modal&&!blocked()&&!model.state?.won;
 if(on!==gameplay){gameplay=on;try{on?platform.gameplayStart():platform.gameplayStop();}catch{}}
 if(audioUnlocked){if(document.hidden||model.modal)audio.pause();else audio.resume();}
 if(!blocked()){if(model.screen==='play')scheduleFrame();}else{cancelAnimationFrame(raf);raf=0;last=0;}
}
function message(s){model.message=s;ui.announce?.(s);updateUI();}
function clearAssist(){hintEpoch++;hintBusy=false;hint=null;hintPath=[];hover=null;model.message='';}
function updateUI(){
 model.canUndo=history.length>0&&model.screen==='play'&&!model.state?.won;
 model.hintAvailable=!!(model.screen==='play'&&model.state&&!model.state.won&&!hintBusy);
 model.rewardTheme=[0,1,2,3].find(v=>!model.progress.unlockedThemes.includes(v))??null;
 model.adBusy=adLocks>0||nativePause;
 model.rewardAvailable=!!(!model.adBusy&&(platform.target!=='crazygames'||Date.now()-actualAdAttempt>=180000)&&model.screen==='result'&&platform.adsEnabled&&!adWatched&&model.rewardTheme!==null&&model.mode!=='daily'&&(model.mode==='endless'||model.levelIndex<campaign.length-1));
 model.date=model.mode==='daily'?dateKey:today();
 model.sessionSaveOnly=platform.sessionSaveOnly===true;
 document.documentElement.lang=model.lang;
 ui.update(model);syncLifecycle();
}
function scheduleFrame(){if(!raf&&!blocked()&&model.screen==='play'&&!model.modal)raf=requestAnimationFrame(frame);}
function draw(){
 if(!model.state)return;
 renderer.draw(model.state,{legalMoves:anim||model.state.won?[]:legal,anim,time:clock,hover,hint,reducedMotion:model.settings.reducedMotion,theme:preview??model.settings.theme,character:model.settings.character});
}
function frame(t){
 raf=0;if(blocked()||model.screen!=='play'||model.modal){last=0;return;}
 const dt=last?Math.min(64,Math.max(0,t-last)):0;last=t;clock+=dt;
 if(anim){
   anim.progress=Math.min(1,anim.progress+dt/anim.duration);
   if(anim.progress>=1){
     const old=anim.from,now=anim.to;anim=null;
     audio.play('lock');
     if(now.delivered>old.delivered)audio.play('deliver');
     if(now.riders.some((r,i)=>r.status==='aboard'&&old.riders[i].status==='waiting'))audio.play('board');
     if(now.won){audio.play('win');wonDelay=model.settings.reducedMotion?40:410;}
   }
 }else if(model.state?.won&&wonDelay>=0){wonDelay-=dt;if(wonDelay<=0){model.screen='result';wonDelay=-1;updateUI();return;}}
 draw();scheduleFrame();
}
function resize(){if(model.screen!=='play'||!model.state)return;renderer.resize();draw();scheduleFrame();}
const observer=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;observer?.observe(canvas);
window.addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{last=0;syncLifecycle();if(document.hidden)persist();});
window.addEventListener('pagehide',()=>{if(gameplay){platform.gameplayStop();gameplay=false;}audio.pause();persist();});
window.addEventListener('pageshow',()=>{last=0;syncLifecycle();});
platform.onPause?.(()=>{nativePause=true;last=0;syncLifecycle();});
platform.onResume?.(()=>{nativePause=false;last=0;syncLifecycle();});
platform.onMute?.(v=>{muted=!!v;audioSync();});
function openPage(screen){
 clearAssist();model.screen=screen;model.modal=null;priorModal=null;anim=null;last=0;cancelAnimationFrame(raf);raf=0;updateUI();
}
function playSeed(){const v=new Uint32Array(2);if(globalThis.crypto?.getRandomValues){crypto.getRandomValues(v);return v[0].toString(36)+v[1].toString(36);}return Date.now().toString(36);}
function begin(mode,index,seed,{restoreJournal=false,keepSkin=null}={}){
 clearAssist();history=[];journal=[];anim=null;wonDelay=-1;last=0;clock=0;adWatched=false;
 model.mode=mode;model.levelIndex=index;model.screen='play';model.modal=null;priorModal=null;model.result=null;
 runSeed=seed;dateKey=mode==='daily'?seed:today();
 const level=mode==='campaign'?campaign[index]:generateLevel(mode,seed,index);
 if(!level){openPage('map');return;}
 model.level=level;model.state=createState(level);
 preview=nextPreview??keepSkin;nextPreview=null;
 if(restoreJournal){
  const slot=slots[mode];if(slot&&!slot.done&&slot.index===index&&slot.seed===seed){
   preview??=clampInt(slot.skin,0,3,null);
   for(const a of slot.path){
    if(!Array.isArray(a)||a.length!==3)break;
    const m=legalMoves(model.state).find(k=>k.end===a[0]&&k.target[0]===a[1]&&k.target[1]===a[2]);if(!m)break;
    const next=applyMove(model.state,m);if(next.won)break;
    history.push(model.state);journal.push(m);model.state=next;
   }
  }
 }
 legal=legalMoves(model.state);commitSlot();updateUI();
 renderer.resize();draw();scheduleFrame();canvas.focus?.({preventScroll:true});
}
function homePlay(){
 const s=slots.campaign;const index=s&&!s.done&&s.index<=model.progress.unlocked?s.index:model.progress.unlocked;
 begin('campaign',index,'',{restoreJournal:true});
}
function enterMode(mode){
 if(mode==='daily'){begin(mode,0,today(),{restoreJournal:true});return;}
 const s=slots.endless;
 begin(mode,s?(s.done?s.index+1:s.index):0,s?.seed||playSeed(),{restoreJournal:!!s&&!s.done});
}
function completed(){
 const s=model.state,l=model.level,p=model.progress,count=s.moves,par=l.par||count;
 const stars=count<=par?3:count<=par+Math.max(2,Math.ceil(par*.35))?2:1;
 let first=true,best=count;
 if(model.mode==='campaign'){
   first=!p.best[l.id];best=Math.min(p.best[l.id]??Infinity,count);p.best[l.id]=best;p.stars[l.id]=Math.max(p.stars[l.id]||0,stars);
 }else if(model.mode==='daily'){
   first=!p.dailyBest[dateKey];best=Math.min(p.dailyBest[dateKey]??Infinity,count);p.dailyBest[dateKey]=best;
 }else{first=model.levelIndex+1>p.endlessBest;p.endlessBest=Math.max(p.endlessBest,model.levelIndex+1);}
 p.totalDelivered+=s.riders.length;updateRewards();
 const earned=new Set(p.achievements);earned.add('first');if(count<=par)earned.add('perfect');
 if(Object.keys(p.stars).length>=10)earned.add('district');if(Object.keys(p.stars).length>=60)earned.add('master');
 if(model.mode==='daily')earned.add('daily');if(p.endlessBest>=5)earned.add('endless');p.achievements=[...earned];
 model.result={stars,moves:count,par,best,first};if(model.mode==='campaign')platform.reportProgress?.(100*Object.keys(p.stars).length/campaign.length);playCount++;commitSlot(true);
}
function move(m){
 if(!canInput()||!m)return;
 const from=model.state,to=applyMove(from,m);if(to===from)return;
 const tail=(hintPath.length&&equalMove(hintPath[0],m))?hintPath.slice(1):[];
 clearAssist();hintPath=tail;history.push(from);journal.push(m);model.state=to;legal=legalMoves(to);
 if(!to.won&&!legal.length)model.message=tr('No open socket. Undo your last swing.','Žádný volný čep. Vrať poslední tah.');
 anim={from,to,move:m,progress:0,duration:model.settings.reducedMotion?50:285};audio.play('move');if(to.won)completed();else commitSlot();
 updateUI();draw();scheduleFrame();
}
function canInput(){return ready&&model.screen==='play'&&!model.modal&&!blocked()&&!anim&&!model.state?.won;}
function undo(){
 if(!history.length||model.screen!=='play'||model.state.won)return;
 clearAssist();anim=null;model.state=history.pop();journal.pop();legal=legalMoves(model.state);audio.play('undo');commitSlot();updateUI();draw();scheduleFrame();
}
async function requestHint(){
 if(!model.state||model.state.won||hintBusy||model.modal||anim)return;
 if(!legal.length){message(tr('No open socket. Undo your last swing.','Žádný volný čep. Vrať poslední tah.'));return;}
 const s=model.state,token=++hintEpoch;
 let path=hintPath.length?hintPath:null;
 if(!path&&Array.isArray(s.level.solution)&&journal.length<s.level.solution.length&&journal.every((m,i)=>equalMove(m,s.level.solution[i])))path=s.level.solution.slice(journal.length);
 if(!path){
   hintBusy=true;message(tr('Tracing a route…','Hledám trasu…'));
   const r=await solveAsync(s.level,{startState:s,maxStates:150000,cancel:()=>token!==hintEpoch});
   if(token!==hintEpoch)return;hintBusy=false;
   if(!r.solvable){message(r.reason==='limit'?tr('Route search limit. Undo a swing and try again.','Limit hledání. Vrať tah a zkus to znovu.'):tr('These tickets cannot finish from here. Undo a swing.','Odtud už nejde všechny dovézt. Vrať tah.'));return;}
   path=r.moves;
 }
 hintPath=path;hint=legal.find(m=>equalMove(m,path[0]))||null;hover=hint;
 if(hint)message(tr('Follow the marked socket.','Klepni na označený čep.'));draw();
}
let lastAdAt=Date.now(),actualAdAttempt=0;
async function adBreak(kind){
 adLocks++;actualAdAttempt=Date.now();last=0;message(tr('Checking ad availability…','Zjišťuji dostupnost reklamy…'));
 try{return await (kind==='reward'?platform.rewardedBreak():platform.commercialBreak());}
 catch{return false;}
 finally{adLocks--;lastAdAt=Date.now();last=0;model.message='';updateUI();}
}
async function advance(){
 if(starting||model.screen!=='result')return;
 starting=true;
 try{
  if(platform.adsEnabled&&!adWatched&&playCount>=3&&Date.now()-lastAdAt>180000){
   await adBreak('commercial');playCount=0;
  }
  if(model.mode==='daily'){openPage('map');return;}
  if(model.mode==='campaign'&&model.levelIndex>=campaign.length-1){openPage('map');return;}
  begin(model.mode,model.levelIndex+1,runSeed);
 }finally{starting=false;}
}
async function reward(){
 if(starting||!model.rewardAvailable)return;
 starting=true;const theme=model.rewardTheme;
 try{
   const ok=await adBreak('reward');
   if(ok){nextPreview=theme;adWatched=true;persist();message(tr('Livery ready for your next route.','Nový nátěr je připravený na příští trasu.'));}
   else message(tr('No reward issued. You can continue playing.','Odměna nebyla vydána. Můžeš pokračovat ve hře.'));
 }finally{starting=false;updateUI();}
}
function dispatch(action,payload){
 unlock();if(!ready){deferred=[action,payload];return;}
 if(blocked()||starting)return;
 switch(action){
  case 'home':openPage('home');break;
  case 'campaign':openPage('map');break;
  case 'stats':openPage('stats');break;
  case 'rewards':openPage('rewards');break;
  case 'play':homePlay();break;
  case 'level':{const i=Number(payload);if(Number.isInteger(i)&&i>=0&&i<campaign.length&&i<=model.progress.unlocked)begin('campaign',i,'',{restoreJournal:true});break;}
  case 'daily':case 'endless':enterMode(action);break;
  case 'settings':priorModal=model.modal==='pause'?'pause':null;model.modal='settings';last=0;updateUI();break;
  case 'pause':if(model.screen==='play'&&!model.state?.won){model.modal='pause';last=0;updateUI();}break;
  case 'resume':case 'close':model.modal=model.modal==='settings'?priorModal:null;priorModal=null;last=0;updateUI();if(!model.modal&&model.screen==='play'){canvas.focus({preventScroll:true});resize();}break;
  case 'restart':case 'replay':if(model.level&&(model.screen==='play'||model.screen==='result'))begin(model.mode,model.levelIndex,runSeed,{keepSkin:action==='restart'&&model.screen==='play'?preview:null});break;
  case 'undo':if(!model.modal)undo();break;
  case 'next':void advance();break;
  case 'reward':void reward();break;
  case 'hint':if(model.screen==='play')void requestHint();break;
  case 'language':if(payload==='en'||payload==='cs'){model.lang=payload;model.message='';persist();updateUI();}break;
  case 'music':case 'sfx':model.settings[action]=typeof payload==='boolean'?payload:!model.settings[action];audioSync();if(action==='sfx'&&model.settings.sfx)audio.play('lock');persist();updateUI();break;
  case 'motion':model.settings.reducedMotion=typeof payload==='boolean'?payload:!model.settings.reducedMotion;persist();updateUI();break;
  case 'theme':case 'character':{
   const list=action==='theme'?model.progress.unlockedThemes:model.progress.unlockedCharacters;
   if(list.includes(Number(payload))){model.settings[action]=Number(payload);if(action==='theme')preview=null;persist();updateUI();}
   break;
  }
 }
}
function pointer(e){
 if(!e.isPrimary||e.button!==0||!canInput())return;
 unlock();const m=renderer.hitTest(e.clientX,e.clientY);if(!m)return;
 e.preventDefault();canvas.focus({preventScroll:true});move(m);
}
canvas.addEventListener('pointerdown',pointer,{passive:false});
canvas.addEventListener('pointermove',e=>{if(!canInput())return;hover=renderer.hitTest(e.clientX,e.clientY)||null;canvas.style.cursor=hover?'pointer':'default';});
canvas.addEventListener('pointerleave',()=>{hover=null;canvas.style.cursor='default';});
window.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||e.repeat||!ready||blocked())return;
 const k=e.key.toLowerCase(),editable=e.target?.matches?.('input,textarea,select,[contenteditable=true]');
 if(editable)return;
 if(k==='escape'){
   if(model.modal){e.preventDefault();dispatch('close');}
   else if(model.screen==='play'&&!model.state.won){e.preventDefault();dispatch('pause');}
   else if(['stats','rewards','map'].includes(model.screen)){e.preventDefault();dispatch('home');}
   return;
 }
 if(model.screen!=='play'||model.modal)return;
 if(k==='z'||k==='backspace'){e.preventDefault();dispatch('undo');return;}
 if(k==='r'){e.preventDefault();dispatch('restart');return;}
 if(k==='h'){e.preventDefault();dispatch('hint');return;}
 if(k==='p'){e.preventDefault();dispatch('pause');return;}
 if(!canInput()||!legal.length)return;
 if(['arrowright','arrowdown','arrowleft','arrowup'].includes(k)){
   e.preventDefault();unlock();const sorted=legal.slice().sort((a,b)=>a.target[1]-b.target[1]||a.target[0]-b.target[0]),dir=k==='arrowright'||k==='arrowdown'?1:-1,ix=sorted.findIndex(m=>equalMove(m,hover));
   hover=sorted[ix<0?(dir>0?0:sorted.length-1):(ix+dir+sorted.length)%sorted.length];canvas.focus({preventScroll:true});
   ui.announce?.(tr('Socket','Čep')+' '+(hover.target[0]+1)+', '+(hover.target[1]+1));draw();
 }else if((k==='enter'||k===' ')&&(e.target===canvas||e.target===document.body)){
   e.preventDefault();unlock();move(hover||hint||(legal.length===1?legal[0]:null));
 }
});
async function boot(){
 // Start and finish only our own player; no third-party analytics or network in the standalone target.
 updateUI();
 try{await platform.init();restore(await platform.load(KEY));}catch{/* adapter unavailable/offline */}
 ready=true;audioSync();platform.loadingFinished();if(Object.keys(model.progress.stars).length)platform.reportProgress?.(100*Object.keys(model.progress.stars).length/campaign.length);
 if(deferred){const [a,p]=deferred;deferred=null;dispatch(a,p);}
 else if(platform.target==='crazygames')homePlay();else updateUI();
}
void boot();
