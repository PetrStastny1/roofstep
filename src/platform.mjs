// The target is a build-time HTML attribute, never a URL parameter.
// Hosted SDKs are loaded by their respective portal HTML shells only.
const value = (fn, fallback) => { try { return fn(); } catch { return fallback; } };
const broadcast = (set, ...v) => { for (const f of set) value(() => f(...v)); };
const subscribe = (set, cb) => { set.add(cb); return () => set.delete(cb); };
function deadline(task, ms, fail) {
  return new Promise((ok, no) => {
    const id=setTimeout(() => no(new Error(fail)), ms);
    Promise.resolve(task).then(result=>{clearTimeout(id); ok(result)},err=>{clearTimeout(id); no(err)});
  });
}
// Keep SDK-specific behavior isolated; no advertising, tracker or network shim.
const pokiDriver = sdk => ({
  loading(){}, loaded(){sdk.gameLoadingFinished()}, playing(b){sdk[b?'gameplayStart':'gameplayStop']()},
  get canAdvertise(){return typeof sdk.commercialBreak==='function' && typeof sdk.rewardedBreak==='function'},
  async ad(kind, started){const result=await sdk[kind==='rewarded'?'rewardedBreak':'commercialBreak'](started);return kind==='rewarded'?result===true:true},
  progress(){}, listen(){return ()=>{}}
});
const crazyDriver = sdk => ({
  loading(){sdk.game.loadingStart()}, loaded(){sdk.game.loadingStop()}, playing(b){sdk.game[b?'gameplayStart':'gameplayStop']()},
  get canAdvertise(){return typeof sdk.ad?.requestAd==='function'},
  ad(kind, started){return new Promise((ok,no)=>{
    try {const response=sdk.ad.requestAd(kind,{adStarted:started,adFinished:()=>ok(true),adError:()=>ok(false)}); response?.catch?.(no);}catch(e){no(e);}
  })},
  progress(n){sdk.game.reportGameCompletedPercentage?.(n)},
  listen(fn){const cb=v=>fn(v?.muteAudio===true);cb(sdk.game.settings);sdk.game.addSettingsChangeListener?.(cb);return ()=>sdk.game.removeSettingsChangeListener?.(cb)}
});

/**
 * Platform lifecycle. App owns page visibility/modal state. Ad requests lock
 * input immediately; master audio mute begins only when an SDK says adStarted.
 * The application combines portal mute with user/visibility/pause settings.
 * @param {{target?:string,stage?:string}} options
 */
export function createPlatform(options={}) {
  const meta=globalThis.document?.documentElement?.dataset??{};
  const target=['poki','crazygames'].includes(options.target??meta.portal)?(options.target??meta.portal):'standalone';
  const stage=(options.stage??meta.stage??'basic');
  const mem=new Map(), pauseSubs=new Set(), resumeSubs=new Set(), muteSubs=new Set();
  let driver=null,sdk=null,boot=null,finishRequested=false,finished=false,wantsPlay=false,playing=false,disposed=false;
  let locked=false,masterMuted=false,adMuted=false,unlisten=null,lastPct=-1,storageLimited=false;
  const effectiveMute=()=>adMuted||masterMuted;
  const setMaster=m=>{const before=effectiveMute();masterMuted=m;if(before!==effectiveMute())broadcast(muteSubs,effectiveMute())};
  const setAdMute=m=>{const before=effectiveMute();adMuted=m;if(before!==effectiveMute())broadcast(muteSubs,effectiveMute())};
  function reconcile(){
    if(!driver||disposed)return;
    if(finishRequested&&!finished){finished=true;value(()=>driver.loaded())}
    const desired=finished&&wantsPlay&&!locked;
    if(desired!==playing){playing=desired;value(()=>driver.playing(desired))}
  }
  async function start(){
    if(target==='standalone')return;
    try {
      // Script loader and init are bounded independently. A timed-out late
      // SDK is never adopted mid-session (avoids overwriting a cloud save).
      if(globalThis.__roofSdkReady) await deadline(globalThis.__roofSdkReady,6500,'SDK loader timeout');
      const instance=target==='poki'?globalThis.PokiSDK:globalThis.CrazyGames?.SDK;
      if(!instance)return;
      await deadline(instance.init(),10000,'SDK init timeout');
      if(disposed||(target==='crazygames'&&!['local','crazygames'].includes(instance.environment)))return;
      sdk=instance; driver=target==='poki'?pokiDriver(sdk):crazyDriver(sdk);
      value(()=>driver.loading()); unlisten=value(()=>driver.listen(setMaster));
      reconcile();
    }catch{ /* no SDK: continue local play; no ads or third-party calls */ }
  }
  const init=()=>boot??=(start());
  function storage(){
    // CrazyGames reserves SDK.data for both guests and account holders. An
    // unavailable/disabled SDK does not get a competing local cloud save.
    return target==='crazygames'?sdk?.data:globalThis.localStorage;
  }
  function allowed(){return !disposed&&!!driver?.canAdvertise&&(target==='poki'||(target==='crazygames'&&stage==='full'))}
  async function ad(kind){
    if(locked||!allowed())return false;
    locked=true; reconcile();broadcast(pauseSubs);
    // Only the SDK may end an accepted ad. A speculative client timeout
    // could restore audio/input while a delayed portal advertisement starts.
    const active=driver;
    let live=true;
    try {return (await active.ad(kind,()=>{if(live&&!disposed)setAdMute(true)}))===true}
    catch {return false}
    finally {live=false;setAdMute(false);locked=false;if(!disposed){broadcast(resumeSubs);reconcile()}}
  }
  return {
    target, init, get adsEnabled(){return allowed()}, get muted(){return effectiveMute()}, get inputBlocked(){return locked},
    get sessionSaveOnly(){return storageLimited||(target==='crazygames'&&!sdk)},
    loadingFinished(){finishRequested=true;reconcile()}, gameplayStart(){wantsPlay=true;reconcile()}, gameplayStop(){wantsPlay=false;reconcile()},
    commercialBreak:()=>ad('midgame'),rewardedBreak:()=>ad('rewarded'),
    onPause:fn=>subscribe(pauseSubs,fn),onResume:fn=>subscribe(resumeSubs,fn),
    onMute(fn){const off=subscribe(muteSubs,fn);value(()=>fn(effectiveMute()));return off},
    reportProgress(percent){const n=Math.max(0,Math.min(100,Math.floor(percent)));if(driver&&Number.isFinite(n)&&lastPct!==n){lastPct=n;value(()=>driver.progress(n))}},
    async load(key){await init();if(mem.has(key))return mem.get(key);try{const store=storage();if(!store)throw 0;const text=store.getItem(key);if(text!=null){mem.set(key,text);return text}}catch{storageLimited=true}return mem.get(key)??null},
    async save(key,data){await init();const str=String(data);mem.set(key,str);try{const store=storage();if(!store)throw 0;store.setItem(key,str)}catch{storageLimited=true}},
    destroy(){wantsPlay=false;reconcile();disposed=true;value(()=>unlisten?.());pauseSubs.clear();resumeSubs.clear();muteSubs.clear()}
  };
}
