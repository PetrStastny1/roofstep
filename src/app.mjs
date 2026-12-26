import {createState,legalMoves,applyMove,solveAsync,classifyPosition} from './engine.mjs';
import {campaign,districts,generateLevel,campaignMeta,legacyRouteIds} from './levels.mjs';
import {createRenderer} from './render.mjs';
import {createUI} from './ui.mjs';
import {createAudio} from './audio.mjs';
import {createPlatform} from './platform.mjs';
import {SAVE_KEY,LEGACY_KEY,utcDate,integer,emptyProgress,settingsDefaults,decodeSave,updateRewards,ratingFor,challengeBudget,endlessStartEnergy,scoreEndless} from './progress.mjs';

// One owner of the mutable dispatch. Board states are immutable; saved paths
// are validated against the current level before they can alter an active run.
const today=utcDate;
const defaults=()=>settingsDefaults(!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
const model={screen:'home',celebrating:false,modal:null,lang:'en',mode:'campaign',levelIndex:0,level:null,state:null,districts,campaign,campaignMeta,progress:emptyProgress(),settings:defaults(),result:null,canUndo:false,hintAvailable:false,message:'',date:today(),rewardAvailable:false,rewardTheme:null,assisted:false,deadEnd:false,budget:null,energy:null,score:0,spent:0,challengeMap:false,tutorialSkipped:false};
const audio=createAudio(),platform=createPlatform(),ui=createUI(document.querySelector('#app'),dispatch),renderer=createRenderer(ui.canvas);
const canvas=ui.canvas;
if(!canvas.hasAttribute('tabindex'))canvas.tabIndex=0;
canvas.style.touchAction='none';
let ready=false,deferred=null,priorModal=null,slots={},history=[],journal=[],runSeed='',dateKey=today(),slotKey='campaign';
let legal=[],hover=null,hint=null,hintBusy=false,hintEpoch=0,hintPath=[],positionEpoch=0,knownGoodDepth=0,anim=null,wonDelay=-1,raf=0,last=0,clock=0;
let starting=false,adLocks=0,nativePause=false,focusPaused=false,muted=false,gameplay=false,audioUnlocked=false,preview=null,nextPreview=null,adWatched=false,hasStarted=false,everStarted=false,firstDelivery=false,preRollDone=false;
let restoration=0,boardPressEpoch=-1,routeEpoch=0;
let pendingSave=null,saving=false,runAssisted=false,startRunAssisted=false,startEnergy=endlessStartEnergy,startScore=0,migrationNotice=false,inputGuardUntil=0,actualAdAttempt=Date.now();
const tr=(a,b)=>model.lang==='cs'?b:a;
const same=(a,b)=>!!a&&!!b&&a.end===b.end&&a.target[0]===b.target[0]&&a.target[1]===b.target[1];
const CELEBRATION_MS=1350;
const isPlayScene=()=>model.screen==='play'||model.screen==='result';
const isCampaign=()=>model.mode==='campaign'||model.mode==='challenge';
const measure=(event,extra={})=>{try{platform.measure?.(event,{level:model.level?.id,mode:model.mode,...extra});}catch{}};
function onUserStart(){if(!hasStarted){hasStarted=true;measure('start');}if(!everStarted){everStarted=true;measure('firstAction');}syncLifecycle();}
function restore(raw){const decoded=decodeSave(raw,campaign,legacyRouteIds,defaults());if(!decoded.valid)return false;model.progress=decoded.progress;model.settings=decoded.settings;slots=decoded.slots;nextPreview=decoded.nextPreview;migrationNotice=decoded.migrationNotice;if(decoded.lang)model.lang=decoded.lang;return true;}
function persist(){
 if(!ready)return;
 pendingSave=JSON.stringify({v:3,revision:21,lang:model.lang,s:model.settings,p:model.progress,slots,nextPreview});
 if(saving)return;saving=true;
 void(async()=>{while(pendingSave!==null){const value=pendingSave;pendingSave=null;try{await platform.save(SAVE_KEY,value);}catch{}}saving=false;})();
}
function commitSlot(done=false,failed=false){
 if(!model.level)return;
 slots[slotKey]={index:model.levelIndex,levelId:model.level.id,seed:model.mode==='daily'?dateKey:runSeed,path:journal.map(m=>[m.end,m.target[0],m.target[1]]),done,failed,skin:preview,assisted:model.assisted,runAssisted,startRunAssisted,spent:model.spent,energy:model.energy,startEnergy,score:model.score,startScore};persist();
}
function audioSync(){audio.setVolume?.(model.settings.musicVolume,model.settings.sfxVolume);audio.setEnabled(model.settings.music&&!muted,model.settings.sfx&&!muted);}
function unlock(){if(!audioUnlocked){audioUnlocked=true;try{audio.unlock();}catch{}audioSync();syncLifecycle();}}
function blocked(){return document.hidden||focusPaused||adLocks>0||nativePause||platform.inputBlocked===true;}
function syncLifecycle(){
 const on=ready&&hasStarted&&model.screen==='play'&&!model.modal&&!blocked()&&!model.state?.won&&!model.result?.failed;
 if(on!==gameplay){gameplay=on;try{on?platform.gameplayStart():platform.gameplayStop();}catch{}}
 if(audioUnlocked){if(blocked()||model.modal)audio.pause();else audio.resume();}
 if(!blocked()){if(isPlayScene())scheduleFrame();}else{cancelAnimationFrame(raf);raf=0;last=0;}
}
function message(s){model.message=s;ui.announce?.(s);updateUI();}
function cancelHint(){hintEpoch++;hintBusy=false;hint=null;hintPath=[];hover=null;}
function clearAssist(){cancelHint();model.message='';}
function invalidatePosition(){positionEpoch++;model.deadEnd=false;}
function updateUI(){
 model.canUndo=history.length>0&&model.screen==='play'&&!model.state?.won&&!anim;
 model.hintAvailable=!!(model.screen==='play'&&model.state&&!model.state.won&&!hintBusy&&!anim&&!model.deadEnd);
 model.rewardTheme=Array.from({length:8},(_,i)=>i).find(v=>!model.progress.unlockedThemes.includes(v))??null;
 model.adBusy=adLocks>0||nativePause;
 model.rewardAvailable=!!(!model.adBusy&&model.screen==='result'&&!model.celebrating&&!model.result?.failed&&(platform.canReward??platform.adsEnabled)&&!adWatched&&model.rewardTheme!==null&&model.mode!=='daily'&&(model.mode==='endless'||model.levelIndex<campaign.length-1));
 model.date=model.mode==='daily'?dateKey:today();model.sessionSaveOnly=platform.sessionSaveOnly===true;model.tutorialSkipped=model.settings.tutorialSkipped;
 document.documentElement.lang=model.lang;ui.update(model);syncLifecycle();
}
function scheduleFrame(){if(!raf&&!blocked()&&isPlayScene()&&!model.modal)raf=requestAnimationFrame(frame);}
function draw(){if(!model.state)return;renderer.draw(model.state,{restoration,legalMoves:anim||model.state.won||model.deadEnd||model.screen==='result'?[]:legal,anim,time:clock,hover,hint,reducedMotion:model.settings.reducedMotion,theme:preview??model.settings.theme,character:model.settings.character});}
function finishAnimation(){
 if(!anim)return;const old=anim.from,now=anim.to;anim=null;audio.play('lock');
 if(now.delivered>old.delivered){audio.play('deliver');audio.play('alight');if(!firstDelivery){firstDelivery=true;measure('delivery');}}
 if(now.riders.some((r,i)=>r.status==='aboard'&&old.riders[i].status==='waiting'))audio.play('board');
 if(now.switches.some(x=>!old.switches.includes(x)))audio.play('key');
 if(now.switches.length!==old.switches.length)audio.play('unseal');
 if(now.won){audio.play('win');audio.play('stars');if(model.result?.unlocks?.themes?.length||model.result?.unlocks?.characters?.length)audio.play('reward');if(model.result?.campaignComplete)audio.play('campaign');else if(model.result?.worldComplete)audio.play('world');model.screen='result';model.celebrating=true;wonDelay=clock+CELEBRATION_MS;updateUI();}
 else if(model.result?.failed){model.screen='result';inputGuardUntil=performance.now()+150;updateUI();}else updateUI();
}
function finishCelebration(){if(!model.celebrating)return;model.celebrating=false;wonDelay=-1;updateUI();}
function frame(t){
 raf=0;if(blocked()||!isPlayScene()||model.modal){last=0;return;}
 const dt=last?Math.min(64,Math.max(0,t-last)):0;last=t;clock+=dt;
 if(anim){anim.progress=Math.min(1,anim.progress+dt/anim.duration);if(anim.progress>=1)finishAnimation();}
 draw();if(model.screen==='result'&&model.celebrating&&clock>=wonDelay)finishCelebration();scheduleFrame();
}
function resize(){if(!isPlayScene()||!model.state)return;renderer.resize();draw();scheduleFrame();}
const observer=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;observer?.observe(canvas);
window.addEventListener('resize',resize);
window.addEventListener('blur',()=>{focusPaused=true;last=0;syncLifecycle();});
window.addEventListener('focus',()=>{focusPaused=false;last=0;syncLifecycle();});
document.addEventListener('visibilitychange',()=>{last=0;syncLifecycle();if(document.hidden){if(model.screen==='play')measure('leave');persist();}});
window.addEventListener('pagehide',()=>{if(gameplay){platform.gameplayStop();gameplay=false;}audio.pause();persist();});
window.addEventListener('pageshow',()=>{last=0;syncLifecycle();});
platform.onPause?.(()=>{nativePause=true;last=0;syncLifecycle();});
platform.onResume?.(()=>{nativePause=false;last=0;syncLifecycle();});
platform.onMute?.(v=>{muted=!!v;audioSync();});
function openPage(screen){
 if(model.screen==='play'&&!model.state?.won&&!model.result?.failed){measure('leave');commitSlot();}
 clearAssist();invalidatePosition();model.celebrating=false;wonDelay=-1;model.screen=screen;model.modal=null;model.challengeMap=screen==='challengeMap';priorModal=null;anim=null;hasStarted=false;last=0;cancelAnimationFrame(raf);raf=0;updateUI();
}
function playSeed(){const v=new Uint32Array(2);if(globalThis.crypto?.getRandomValues){crypto.getRandomValues(v);return v[0].toString(36)+v[1].toString(36);}return Date.now().toString(36);}
function updateRestoration(){const world=campaign.filter(x=>x.district===model.level?.district);restoration=world.filter(x=>model.progress.stars[x.id]).length/Math.max(1,world.length);}
function begin(mode,index,seed,{restoreJournal=false,keepSkin=null,key=null,energy=null,score=null,assistedRun=false}={}){
 const fromResult=model.screen==='result';routeEpoch++;
 clearAssist();invalidatePosition();knownGoodDepth=0;history=[];journal=[];anim=null;wonDelay=-1;last=0;clock=0;adWatched=false;hasStarted=false;
 model.celebrating=false;if(fromResult)inputGuardUntil=performance.now()+240;
 model.mode=mode;model.levelIndex=index;model.screen='play';model.modal=null;model.challengeMap=false;priorModal=null;model.result=null;model.assisted=false;model.spent=0;
 runSeed=seed;dateKey=mode==='daily'?seed:today();slotKey=key??(mode==='campaign'&&model.progress.stars[campaign[index]?.id]?'replay':mode);
 const level=isCampaign()?campaign[index]:generateLevel(mode,seed,index);
 if(!level){openPage('map');return;}
 model.level=level;model.state=createState(level);updateRestoration();
 startEnergy=mode==='endless'?(energy??endlessStartEnergy):0;model.energy=mode==='endless'?startEnergy:null;startScore=mode==='endless'?(score??0):0;model.score=startScore;runAssisted=mode==='endless'&&assistedRun;startRunAssisted=runAssisted;
 model.budget=mode==='challenge'?challengeBudget(level.par):null;
 preview=nextPreview??keepSkin;nextPreview=null;
 if(restoreJournal){
  const slot=slots[slotKey];if(slot&&!slot.done&&slot.index===index&&slot.seed===seed){
   if(slot.routeUpdated)migrationNotice=true;
   preview??=integer(slot.skin,0,7,null);model.assisted=slot.assisted===true;runAssisted=slot.runAssisted===true;startRunAssisted=slot.startRunAssisted===true;model.spent=slot.spent??0;
   if(mode==='endless'){startEnergy=slot.startEnergy??startEnergy;model.energy=slot.energy??startEnergy;startScore=slot.startScore??0;model.score=slot.score??startScore;}
   for(const a of slot.path){if(!Array.isArray(a)||a.length!==3)break;const m=legalMoves(model.state).find(k=>k.end===a[0]&&k.target[0]===a[1]&&k.target[1]===a[2]);if(!m){migrationNotice=true;break;}const next=applyMove(model.state,m);if(next.won)break;history.push(model.state);journal.push(m);model.state=next;}
   model.spent=Math.max(model.spent,journal.length);if(journal.length!==slot.path.length){history=[];journal=[];model.state=createState(level);model.spent=0;model.energy=mode==='endless'?startEnergy:null;model.score=startScore;}
  }
 }
 if(migrationNotice){model.message=tr('Your old progress is saved. The redesigned route starts again.','Původní postup je zachován. Upravená trasa začíná znovu.');migrationNotice=false;}
 legal=legalMoves(model.state);commitSlot();updateUI();renderer.resize();draw();scheduleFrame();canvas.focus?.({preventScroll:true});
 if(journal.length)void checkPosition();
}
function homePlay(){const s=slots.campaign;const index=s&&!s.done&&s.index<=model.progress.unlocked?s.index:model.progress.unlocked;begin('campaign',index,'',{restoreJournal:true,key:'campaign'});}
function enterMode(mode){
 if(mode==='daily'){begin(mode,0,today(),{restoreJournal:true,key:'daily'});return;}
 if(mode==='challenge'){openPage('challengeMap');return;}
 const s=slots.endless;
 if(s?.failed||!s){begin(mode,0,playSeed(),{key:'endless'});return;}
 begin(mode,s.done?s.index+1:s.index,s.seed||playSeed(),{restoreJournal:!s.done,key:'endless',energy:s.energy,score:s.score,assistedRun:s.runAssisted});
}
function minRecord(map,key,n){map[key]=Math.min(map[key]??Infinity,n);return map[key];}
function completed(){
 const s=model.state,l=model.level,p=model.progress,count=model.mode==='challenge'||model.mode==='endless'?model.spent:s.moves,par=l.par||count;
 const stars=ratingFor(count,par,model.assisted),beforeThemes=p.unlockedThemes.slice(),beforeChars=p.unlockedCharacters.slice();
 let first=true,best=count,worldComplete=false,campaignComplete=false;const firstChallengePrize=model.mode==='challenge'&&!p.achievements.includes('challenge');
 if(model.mode==='campaign'){
   const before=!!p.stars[l.id];first=!before;const rec=model.assisted?p.assistedBest:p.best;best=minRecord(rec,l.id,count);p.stars[l.id]=Math.max(p.stars[l.id]||0,stars);
   const world=campaign.filter(x=>x.district===l.district);worldComplete=first&&world.every(x=>p.stars[x.id]);campaignComplete=first&&campaign.every(x=>p.stars[x.id]);
 }else if(model.mode==='challenge'){
   first=!p.challengeStars[l.id];best=minRecord(model.assisted?p.challengeAssistedBest:p.challengeBest,l.id,count);p.challengeStars[l.id]=Math.max(p.challengeStars[l.id]||0,stars);
 }else if(model.mode==='daily'){
   const rec=model.assisted?p.dailyAssistedBest:p.dailyBest;first=!rec[dateKey];best=minRecord(rec,dateKey,count);
 }else{
   first=model.levelIndex+1>p.endlessBest;p.endlessBest=Math.max(p.endlessBest,model.levelIndex+1);model.energy=Math.min(40,(model.energy??0)+par+2+Math.max(0,par-count));model.score+=scoreEndless({moves:count,par,delivered:s.riders.length,energy:model.energy});runAssisted||=model.assisted;const k=runAssisted?'endlessAssistedHighScore':'endlessHighScore';p[k]=Math.max(p[k],model.score);best=p[k];
 }
 p.totalDelivered+=s.riders.length;updateRewards(p,campaign);updateRestoration();
 const earned=new Set(p.achievements);earned.add('first');if(stars===3&&!model.assisted)earned.add('perfect');if(worldComplete)earned.add('district');if(campaignComplete||campaign.every(x=>p.stars[x.id]))earned.add('master');if(model.mode==='daily')earned.add('daily');if(p.endlessBest>=5)earned.add('endless');if(model.mode==='challenge')earned.add('challenge');p.achievements=[...earned];
 const unlocks={themes:p.unlockedThemes.filter(x=>!beforeThemes.includes(x)),characters:p.unlockedCharacters.filter(x=>!beforeChars.includes(x))};
 model.result={stars,moves:count,par,best,first,assisted:model.assisted,worldComplete,campaignComplete,firstChallengePrize,unlocks,score:model.score};
 if(model.mode==='campaign')platform.reportProgress?.(100*Object.keys(p.stars).length/campaign.length);measure('finish',{moves:count,stars});commitSlot(true);
}
function exhausted(){const msg=model.mode==='challenge'?tr('Out of moves. Try again!','Došly tahy. Zkus to znovu!'):tr('Your shift is over. Ready for another?','Směna skončila. Zkusíš další?');model.result={failed:true,reason:msg,stars:0,moves:model.spent,par:model.level.par,best:model.mode==='endless'?model.progress.endlessHighScore:null,score:model.score,assisted:model.assisted};model.message=msg;measure('finish',{moves:model.spent,stars:0});commitSlot(true,true);}
async function checkPosition(){
 const s=model.state,token=++positionEpoch,depth=history.length;if(!s||s.won||model.result?.failed)return;
 const result=await classifyPosition(s,{maxStates:140000,cancel:()=>token!==positionEpoch});if(token!==positionEpoch||model.state!==s)return;
 if(result==='dead'){model.deadEnd=true;message(tr('You’re stuck. Go back to your last safe spot.','Tudy to dál nejde. Vrať se zpět na bezpečnou střechu.'));audio.play('error');draw();}
 else if(result==='winning'){knownGoodDepth=depth;model.deadEnd=false;}
}
async function recover(){
 if(!model.deadEnd||!history.length||anim)return;const token=++positionEpoch;
 let target=Math.min(knownGoodDepth,history.length-1);for(let n=history.length-1;n>target;n--){const k=await classifyPosition(history[n],{maxStates:140000,cancel:()=>token!==positionEpoch});if(token!==positionEpoch)return;if(k==='winning'){target=n;break;}}
 const refund=history.length-target,restored=history[target];if(!restored)return;
 clearAssist();invalidatePosition();model.state=restored;history=history.slice(0,target);journal=journal.slice(0,target);knownGoodDepth=target;model.spent=Math.max(journal.length,model.spent-refund);if(model.mode==='endless')model.energy=Math.min(startEnergy,(model.energy??0)+refund);legal=legalMoves(model.state);audio.play('undo');commitSlot();updateUI();draw();
}
function move(m){
 if(!canInput()||!m)return;
 if(platform.target==='gamedistribution'&&!preRollDone&&platform.preroll){preRollDone=true;starting=true;void(async()=>{try{await platform.preroll();}finally{starting=false;if(canInput())move(m);}})();return;}
 const from=model.state,to=applyMove(from,m);if(to===from)return;
 onUserStart();const tail=(hintPath.length&&same(hintPath[0],m))?hintPath.slice(1):[];
 clearAssist();invalidatePosition();hintPath=tail;history.push(from);journal.push(m);model.state=to;model.spent++;if(model.mode==='endless')model.energy=Math.max(0,(model.energy??0)-1);legal=legalMoves(to);
 anim={from,to,move:m,progress:0,duration:model.settings.reducedMotion?40:265};audio.play('move');
 if(to.won)completed();else if((model.mode==='challenge'&&model.spent>=model.budget)||(model.mode==='endless'&&model.energy<=0))exhausted();else{commitSlot();void checkPosition();}
 updateUI();draw();scheduleFrame();
}
function canInput(){return ready&&model.screen==='play'&&!model.modal&&!blocked()&&!starting&&!anim&&!model.state?.won&&!model.result?.failed&&!model.deadEnd&&performance.now()>=inputGuardUntil;}
function undo(){
 if(!history.length||model.screen!=='play'||model.state.won||anim||model.result?.failed)return;
 clearAssist();invalidatePosition();model.state=history.pop();journal.pop();knownGoodDepth=Math.min(knownGoodDepth,history.length);legal=legalMoves(model.state);audio.play('undo');commitSlot();updateUI();draw();scheduleFrame();void checkPosition();
}
async function requestHint(){
 if(!model.state||model.state.won||hintBusy||model.modal||anim||model.deadEnd)return;
 if(!legal.length){message(tr('No open socket. Undo your last swing.','Žádný volný čep. Vrať poslední tah.'));return;}
 const s=model.state,token=++hintEpoch;let path=hintPath.length?hintPath:null;
 if(!path&&Array.isArray(s.level.solution)&&journal.length<s.level.solution.length&&journal.every((m,i)=>same(m,s.level.solution[i])))path=s.level.solution.slice(journal.length);
 if(!path){hintBusy=true;message(tr('Tracing a route…','Hledám trasu…'));const r=await solveAsync(s.level,{startState:s,maxStates:150000,cancel:()=>token!==hintEpoch});if(token!==hintEpoch)return;hintBusy=false;if(!r.solvable){message(r.reason==='unreachable'?tr('No delivery route remains. Undo a swing.','Odtud už nejde všechny dovézt. Vrať tah.'):tr('Search unfinished. Try undoing a swing.','Hledání nedokončeno. Zkus vrátit tah.'));return;}path=r.moves;}
 hintPath=path;hint=legal.find(m=>same(m,path[0]))||null;hover=hint;
 if(hint){model.assisted=true;if(model.mode==='endless')runAssisted=true;commitSlot();measure('hint');message(tr('Marked socket. This attempt can earn at most 2 stars.','Označený čep. V tomto pokusu lze získat nejvýše 2 hvězdy.'));}draw();
}
async function adBreak(kind){
 adLocks++;actualAdAttempt=Date.now();last=0;message(tr('Checking ad availability…','Zjišťuji dostupnost reklamy…'));
 try{return await(kind==='reward'?platform.rewardedBreak():platform.commercialBreak());}catch{return false;}finally{adLocks--;last=0;model.message='';updateUI();}
}
async function advance(){
 if(starting||model.screen!=='result'||performance.now()<inputGuardUntil)return;starting=true;
 try{
  if(model.result?.failed){if(model.mode==='endless'){begin('endless',0,playSeed(),{key:'endless'});return;}begin(model.mode,model.levelIndex,runSeed,{key:slotKey});return;}
  if(model.mode==='daily'){openPage('map');return;}
  if(isCampaign()&&model.levelIndex>=campaign.length-1){openPage(model.mode==='challenge'?'challengeMap':'map');return;}
  if(platform.adsEnabled&&!adWatched&&(platform.target==='poki'||Date.now()-actualAdAttempt>=90000))await adBreak('commercial');
  const next=model.levelIndex+1;measure('continue');
  if(model.mode==='endless'){begin('endless',next,runSeed,{key:'endless',energy:model.energy,score:model.score,assistedRun:runAssisted});return;}
  if(model.mode==='campaign'&&slotKey==='replay'){const main=slots.campaign;if(main&&!main.done){openPage('map');return;}}
  begin(model.mode,next,runSeed,{key:model.mode==='campaign'?'campaign':'challenge'});
 }finally{starting=false;}
}
async function reward(){
 if(starting||!model.rewardAvailable)return;starting=true;const theme=model.rewardTheme;
 try{const ok=await adBreak('reward');if(ok){nextPreview=theme;adWatched=true;persist();message(tr('Your new bridge is ready to try!','Nový most je připravený k vyzkoušení!'));}else message(tr('No reward this time. Keep playing!','Tentokrát bez odměny. Hraj dál!'));}finally{starting=false;updateUI();}
}
function dispatch(action,payload){
 unlock();if(!ready){deferred=[action,payload];return;}
 if(blocked()||starting)return;
 switch(action){
  case 'home':openPage('home');break;
  case 'campaign':openPage('map');break;
  case 'challenge':openPage('challengeMap');break;
  case 'stats':openPage('stats');break;
  case 'rewards':openPage('rewards');break;
  case 'play':homePlay();break;
  case 'level':case 'challengeLevel':{
   const i=Number(payload),mode=action==='level'?'campaign':'challenge';if(Number.isInteger(i)&&i>=0&&i<campaign.length&&i<=(mode==='challenge'?model.progress.challengeUnlocked:model.progress.unlocked)){const key=mode==='campaign'&&model.progress.stars[campaign[i].id]?'replay':mode;begin(mode,i,'',{restoreJournal:true,key});}break;}
  case 'daily':case 'endless':enterMode(action);break;
  case 'new-shift':begin('endless',0,playSeed(),{key:'endless'});break;
  case 'settings':priorModal=model.modal==='pause'?'pause':null;model.modal='settings';last=0;updateUI();break;
  case 'pause':if(model.screen==='play'&&!model.state?.won){model.modal='pause';last=0;updateUI();}break;
  case 'resume':case 'close':model.modal=model.modal==='settings'?priorModal:null;priorModal=null;last=0;updateUI();if(!model.modal&&model.screen==='play'){canvas.focus({preventScroll:true});resize();}break;
  case 'restart':case 'replay':if(model.level&&isPlayScene()){if(performance.now()<inputGuardUntil)return;measure('retry');begin(model.mode,model.levelIndex,runSeed,{keepSkin:action==='restart'&&model.screen==='play'?preview:null,key:slotKey,energy:startEnergy,score:startScore,assistedRun:startRunAssisted});}break;
  case 'undo':if(!model.modal)undo();break;
  case 'recover':void recover();break;
  case 'next':void advance();break;
  case 'skipCelebration':if(model.screen==='result')finishCelebration();break;
  case 'reward':void reward();break;
  case 'hint':if(model.screen==='play'&&!anim&&!model.deadEnd){if(model.assisted)void requestHint();else{model.modal='hint';updateUI();}}break;
  case 'hint-confirm':model.modal=null;updateUI();void requestHint();break;
  case 'skipTutorial':model.settings.tutorialSkipped=true;persist();updateUI();break;
  case 'language':if(payload==='en'||payload==='cs'){model.lang=payload;model.message='';persist();updateUI();}break;
  case 'music':case 'sfx':model.settings[action]=typeof payload==='boolean'?payload:!model.settings[action];audioSync();if(action==='sfx'&&model.settings.sfx)audio.play('lock');persist();updateUI();break;
  case 'musicVolume':case 'sfxVolume':model.settings[action]=Math.max(0,Math.min(100,Number(payload)||0));audioSync();persist();updateUI();break;
  case 'signalFoil':if(model.progress.achievements.includes('challenge')){model.settings.signalFoil=typeof payload==='boolean'?payload:!model.settings.signalFoil;persist();updateUI();}break;
  case 'motion':model.settings.reducedMotion=typeof payload==='boolean'?payload:!model.settings.reducedMotion;persist();updateUI();break;
  case 'theme':case 'character':{const list=action==='theme'?model.progress.unlockedThemes:model.progress.unlockedCharacters;if(list.includes(Number(payload))){model.settings[action]=Number(payload);if(action==='theme')preview=null;persist();updateUI();}break;}
 }
}
function pointer(e){if(focusPaused&&document.hasFocus?.()){focusPaused=false;last=0;syncLifecycle();}if(!e.isPrimary||e.button!==0||!canInput())return;unlock();const m=renderer.hitTest(e.clientX,e.clientY);if(!m)return;e.preventDefault();canvas.focus({preventScroll:true});move(m);}
if(platform.target==='gamedistribution'){
 canvas.addEventListener('pointerdown',e=>{boardPressEpoch=e.isPrimary&&e.button===0&&canInput()?routeEpoch:-1;},{passive:true});
 canvas.addEventListener('pointercancel',()=>{boardPressEpoch=-1;});
 canvas.addEventListener('pointerup',e=>{const accepted=boardPressEpoch===routeEpoch;boardPressEpoch=-1;if(accepted)pointer(e);},{passive:false});
}else canvas.addEventListener('pointerdown',pointer,{passive:false});canvas.addEventListener('pointermove',e=>{if(!canInput())return;hover=renderer.hitTest(e.clientX,e.clientY)||null;canvas.style.cursor=hover?'pointer':'default';});canvas.addEventListener('pointerleave',()=>{hover=null;canvas.style.cursor='default';});
window.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||e.repeat||!ready||blocked())return;
 const k=e.key.toLowerCase(),editable=e.target?.matches?.('input,textarea,select,[contenteditable=true]');if(editable)return;
 if(k==='escape'){if(model.modal){e.preventDefault();dispatch('close');}else if(model.screen==='play'&&!model.state.won){e.preventDefault();dispatch('pause');}else if(['stats','rewards','map','challengeMap','result'].includes(model.screen)){e.preventDefault();dispatch('home');}return;}
 if(model.screen!=='play'||model.modal)return;
 if(k==='z'||k==='backspace'){e.preventDefault();dispatch('undo');return;}if(k==='r'){e.preventDefault();dispatch('restart');return;}if(k==='h'){e.preventDefault();dispatch('hint');return;}if(k==='p'){e.preventDefault();dispatch('pause');return;}
 if(!canInput()||!legal.length)return;
 if(['arrowright','arrowdown','arrowleft','arrowup'].includes(k)){e.preventDefault();unlock();const sorted=legal.slice().sort((a,b)=>a.target[1]-b.target[1]||a.target[0]-b.target[0]),dir=k==='arrowright'||k==='arrowdown'?1:-1,ix=sorted.findIndex(m=>same(m,hover));hover=sorted[ix<0?(dir>0?0:sorted.length-1):(ix+dir+sorted.length)%sorted.length];canvas.focus({preventScroll:true});ui.announce?.(tr('Socket','Čep')+' '+(hover.target[0]+1)+', '+(hover.target[1]+1));draw();}
 else if((k==='enter'||k===' ')&&(e.target===canvas||e.target===document.body)){e.preventDefault();unlock();if(platform.target!=='gamedistribution')move(hover||hint||(legal.length===1?legal[0]:null));}
});
window.addEventListener('keyup',e=>{if(platform.target==='gamedistribution'&&['Enter',' '].includes(e.key)&&canInput()&&(e.target===canvas||e.target===document.body)){e.preventDefault();unlock();move(hover||hint||(legal.length===1?legal[0]:null));}});
async function boot(){
 updateUI();let restored=false;
 try{await platform.init();const locale=String(platform.locale||navigator.language||'en').toLowerCase();model.lang=locale.startsWith('cs')?'cs':'en';const newSave=await platform.load(SAVE_KEY);restored=restore(newSave);if(!restored){const legacy=await platform.load(LEGACY_KEY);restored=restore(legacy);}}catch{}
 ready=true;audioSync();platform.loadingFinished();if(Object.keys(model.progress.stars).length)platform.reportProgress?.(100*Object.keys(model.progress.stars).length/campaign.length);
 if(deferred){const [a,p]=deferred;deferred=null;dispatch(a,p);}else if(!restored||(!Object.keys(model.progress.stars).length&&!slots.campaign))homePlay();else updateUI();
 persist();
 platform.onAccountChange?.(async()=>{
  // Stop old account activity without saving its scene under the new account.
  pendingSave=null;ready=false;hasStarted=false;model.celebrating=false;wonDelay=-1;clearAssist();invalidatePosition();model.screen='home';model.state=null;model.level=null;model.modal=null;model.result=null;anim=null;cancelAnimationFrame(raf);raf=0;
  model.progress=emptyProgress();model.settings=defaults();slots={};history=[];journal=[];nextPreview=null;preview=null;updateUI();
  try{const raw=await platform.load(SAVE_KEY);if(!restore(raw))restore(await platform.load(LEGACY_KEY));}catch{}
  ready=true;audioSync();updateUI();
 });
}
void boot();
