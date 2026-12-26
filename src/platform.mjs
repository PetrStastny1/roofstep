// Port contract. Marked adapter blocks are physically stripped by the release packer.
// Source/dev builds keep all adapters, but load none unless explicitly selected.
const harmless=(fn,fallback)=>{try{return fn()}catch{return fallback}};
const notify=(s,...a)=>{for(const f of s)harmless(()=>f(...a))};
const listen=(s,f)=>{s.add(f);return ()=>s.delete(f)};
const drivers={};
function bounded(p,ms){return new Promise((ok,no)=>{const t=setTimeout(()=>no(Error('SDK start timeout')),ms);Promise.resolve(p).then(v=>{clearTimeout(t);ok(v)},e=>{clearTimeout(t);no(e)})})}
// <driver:poki>
drivers.poki=async(h)=>{
 const sdk=globalThis.PokiSDK;if(!sdk)return null;await bounded(sdk.init(),10000);
 return {loaded:()=>sdk.gameLoadingFinished(),play:v=>sdk[v?'gameplayStart':'gameplayStop'](),
  get ads(){return typeof sdk.commercialBreak==='function'&&typeof sdk.rewardedBreak==='function'},
  get reward(){return typeof sdk.rewardedBreak==='function'},
  ad:async(k,start)=>{const value=await sdk[k==='rewarded'?'rewardedBreak':'commercialBreak'](start);return k==='rewarded'?value===true:true},
  measure:(cat,thing,event)=>sdk.measure?.(cat,thing,event),get store(){return globalThis.localStorage}};
};
// </driver:poki>
// <driver:crazygames>
drivers.crazygames=async(h,stage)=>{
 const sdk=globalThis.CrazyGames?.SDK;if(!sdk)return null;await bounded(sdk.init(),10000);
 if(!['local','crazygames'].includes(sdk.environment))return null;
 const settings=v=>h.master(v?.muteAudio===true),auth=()=>h.swap();harmless(()=>settings(sdk.game.settings));
 harmless(()=>sdk.game.addSettingsChangeListener(settings));harmless(()=>sdk.user?.addAuthListener(auth));
 const base={load:()=>sdk.game.loadingStart(),loaded:()=>sdk.game.loadingStop(),play:v=>sdk.game[v?'gameplayStart':'gameplayStop'](),
   progress:p=>sdk.game.reportGameCompletedPercentage?.(p),get locale(){return sdk.user?.systemInfo?.locale},
   get store(){return sdk.data},dispose:()=>{sdk.game.removeSettingsChangeListener?.(settings);sdk.user?.removeAuthListener?.(auth)}};
 // <driver:cgfull>
 if(stage==='full')Object.assign(base,{ads:typeof sdk.ad?.requestAd==='function',reward:typeof sdk.ad?.requestAd==='function',
  ad:(kind,start)=>new Promise((resolve,reject)=>{let terminal=false;const finish=v=>{if(!terminal){terminal=true;resolve(v)}};try{const p=sdk.ad.requestAd(kind,{adStarted:()=>{if(!terminal)start()},adFinished:()=>finish(true),adError:()=>finish(false)});p?.catch?.(()=>finish(false))}catch(e){reject(e)}})});
 // </driver:cgfull>
 return base;
};
// </driver:crazygames>
// <driver:gamedistribution>
drivers.gamedistribution=async(h)=>{
 if(globalThis.__roofGDReady&&await bounded(globalThis.__roofGDReady,4800)===false)return null;
 const sdk=globalThis.gdsdk;if(!sdk||typeof sdk.showAd!=='function')return null;
 let pending=null,rewardReady=false,active=false;
 const warm=()=>{rewardReady=false;if(sdk.preloadAd)Promise.resolve().then(()=>sdk.preloadAd('rewarded')).then(()=>rewardReady=true,()=>{})};warm();
 const event=name=>{
  if(name==='SDK_GAME_PAUSE'){active=true;h.vendorPause(true);pending?.started()}
  if(name==='SDK_REWARDED_WATCH_COMPLETE'&&pending?.kind==='rewarded')pending.watched=true;
  if(name==='SDK_GAME_START'){active=false;h.vendorPause(false);pending?.settle()}
  if(name==='AD_ERROR'||name==='SDK_ERROR'){active=false;h.vendorPause(false);if(pending){pending.error=true;pending.promiseDone=true;pending.settle()}}
 };
 const listener=e=>event(e.detail);globalThis.__roofGDListening=true;globalThis.addEventListener?.('roofstep-gd-event',listener);
 for(const name of (globalThis.__roofGDEarly||[]))event(name);
 globalThis.__roofGDEarly=[];
 return {get ads(){return true},get reward(){return rewardReady},
   get store(){return globalThis.localStorage},dispose:()=>{globalThis.__roofGDListening=false;globalThis.removeEventListener?.('roofstep-gd-event',listener)},
   ad:(kind,started)=>new Promise(resolve=>{
    if(kind==='rewarded'&&!rewardReady){resolve(false);return}
    const request={kind,started,watched:false,error:false,promiseDone:false,settle(){
      if(active||!request.promiseDone||pending!==request)return;
      pending=null;if(kind==='rewarded')warm();
      resolve(!request.error&&(kind!=='rewarded'||request.watched))}};
    pending=request;
    try{const p=kind==='rewarded'?sdk.showAd('rewarded'):sdk.showAd();Promise.resolve(p).then(()=>{request.promiseDone=true;request.settle()},()=>{request.error=true;request.promiseDone=true;request.settle()})}
    catch{request.error=true;request.promiseDone=true;request.settle()}
   })};
};
// </driver:gamedistribution>
export function createPlatform(options={}){
 const meta=globalThis.document?.documentElement?.dataset??{},target=options.target??meta.portal??'standalone',stage=options.stage??meta.stage??'basic';
 const mem=new Map(),reads=new Set(),pauses=new Set(),resumes=new Set(),mutes=new Set(),accounts=new Set();
 let d=null,boot=null,finish=false,finished=false,want=false,playing=false,disposed=false,lock=false,vendorLock=false,adMuted=false,master=false,limited=false,readFailed=false,pct=-1,epoch=0,prerollDone=false;
 const isCloud=target==='crazygames',blocked=()=>lock||vendorLock,muted=()=>master||adMuted||vendorLock;
 const muteChange=fn=>{const before=muted();fn();if(muted()!==before)notify(mutes,muted())};
 function reconcile(){
  if(!d||disposed)return;
  if(finish&&!finished){finished=true;harmless(()=>d.loaded?.())}
  const desired=want&&finished&&!blocked();
  if(playing!==desired){playing=desired;harmless(()=>d.play?.(desired))}
 }
 function switchLock(which,v){
  const was=blocked();muteChange(()=>{if(which==='sdk')vendorLock=v;else lock=v});if(was===blocked())return;
  if(blocked()){reconcile();notify(pauses)}else{notify(resumes);reconcile()}
 }
 const hooks={master:m=>muteChange(()=>{master=m}),vendorPause:v=>switchLock('sdk',v),swap:()=>{epoch++;reads.clear();mem.clear();readFailed=false;limited=false;pct=-1;notify(accounts)}};
 const init=()=>boot??=(async()=>{
  if(!drivers[target])return;
  try{
   if(globalThis.__roofSdkReady&&await bounded(globalThis.__roofSdkReady,6500)===false)return;
   const candidate=await drivers[target](hooks,stage);if(!candidate)return;
   if(disposed){candidate.dispose?.();return}d=candidate;harmless(()=>d.load?.());reconcile()
  }catch{/* Offline/adblocked startup remains playable. No late cloud save adoption. */}
 })();
 const allowed=()=>!disposed&&d?.ads===true;
 async function ad(kind){
  if(blocked()||!allowed()||(kind==='rewarded'&&!d.reward))return false;
  switchLock('app',true);let live=true;
  try{return (await d.ad(kind,()=>{if(live&&!disposed)muteChange(()=>{adMuted=true})}))===true}
  catch{return false}
  finally{live=false;muteChange(()=>{adMuted=false});switchLock('app',false)}
 }
 const store=()=>isCloud?d?.store:globalThis.localStorage;
 const metrics=new Set(['first-action','first-delivery','level-start','level-complete','exit','hint','retry','continue']);
 return {target,stage,init,get adsEnabled(){return allowed()},get canReward(){return allowed()&&!!d?.reward},
  get locale(){return harmless(()=>d?.locale)||'en'},get safeAreas(){return ['top','right','bottom','left'].map(k=>harmless(()=>getComputedStyle(document.documentElement).getPropertyValue('--safe-area-inset-'+k).trim(),'')||'0px')},
  get muted(){return muted()},get inputBlocked(){return blocked()},get sessionSaveOnly(){return limited||isCloud&&!d},
  loadingFinished(){finish=true;reconcile()},gameplayStart(){want=true;reconcile()},gameplayStop(){want=false;reconcile()},
  commercialBreak:()=>ad('midgame'),rewardedBreak:()=>ad('rewarded'),
  preroll(){if(target!=='gamedistribution'||prerollDone)return Promise.resolve(false);prerollDone=true;return ad('midgame')},
  onPause:f=>listen(pauses,f),onResume:f=>listen(resumes,f),onMute(f){const off=listen(mutes,f);harmless(()=>f(muted()));return off},onAccountChange:f=>listen(accounts,f),
  reportProgress(p){const n=Math.max(0,Math.min(100,Math.floor(p)));if(d&&!blocked()&&Number.isFinite(n)&&n!==pct){pct=n;harmless(()=>d.progress?.(n))}},
  measure(event,detail={}){
    event=({start:'level-start',firstAction:'first-action',delivery:'first-delivery',leave:'exit',finish:'level-complete'})[event]||event;
    if(!metrics.has(event)||blocked())return;
    if(d?.measure){const route=String(detail.level??'route').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,40)||'route';harmless(()=>d.measure(event.startsWith('level-')?'level':'dispatch',event.startsWith('level-')?route:event,event.startsWith('level-')?event.slice(6):'interact'))}
    else if(target==='standalone'||target==='web')harmless(()=>{const s=globalThis.localStorage,k='roofstep.metrics.local.v1',m=JSON.parse(s.getItem(k)||'{}');m[event]=Math.min(9999999,Number(m[event]||0)+1);s.setItem(k,JSON.stringify(m))});
  },
  async load(key){await init();if(mem.has(key))return mem.get(key);try{const s=store();if(!s)throw 0;const t=s.getItem(key);reads.add(key);if(t!=null){mem.set(key,t);return t}}catch{limited=true;if(isCloud)readFailed=true}return null},
  async save(key,data){const requestedEpoch=epoch;await init();if(requestedEpoch!==epoch)return;
   const str=String(data);mem.set(key,str);
   try{const s=store();if(!s||isCloud&&readFailed)throw 0;
    if(isCloud&&!reads.has(key)){const existing=s.getItem(key);if(existing!=null){mem.set(key,existing);limited=true;return}reads.add(key)}
    if(isCloud&&new TextEncoder().encode(str).length>=1048576)throw 0;s.setItem(key,str)
   }catch{limited=true}},
  destroy(){want=false;reconcile();disposed=true;harmless(()=>d?.dispose?.());for(const s of [pauses,resumes,mutes,accounts])s.clear()}
 };
}
