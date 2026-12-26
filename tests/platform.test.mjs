import {test,afterEach} from 'node:test';
import assert from 'node:assert/strict';
import {createPlatform} from '../src/platform.mjs';
function set(name,v){Object.defineProperty(globalThis,name,{value:v,configurable:true,writable:true})}
afterEach(()=>{for(const n of ['localStorage','CrazyGames','PokiSDK','__roofSdkReady'])delete globalThis[n]});
function store(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}}
function crazy(){
 const calls=[],data=store(),cb={};
 const sdk={environment:'local',init:async()=>calls.push('init'),data,game:{
  settings:{muteAudio:false},loadingStart:()=>calls.push('loadStart'),loadingStop:()=>calls.push('loadStop'),gameplayStart:()=>calls.push('start'),gameplayStop:()=>calls.push('stop'),
  addSettingsChangeListener:f=>cb.settings=f,removeSettingsChangeListener:()=>calls.push('unsub'),reportGameCompletedPercentage:n=>calls.push(n)},
  ad:{requestAd:(kind,c)=>{cb.ad=c;calls.push(kind)}}
 };set('CrazyGames',{SDK:sdk});return {calls,cb,sdk,data};
}
test('standalone never initializes foreign SDK; memory fallback if storage is forbidden',async()=>{
 set('PokiSDK',{init:()=>assert.fail()});set('CrazyGames',{SDK:{init:()=>assert.fail()}});Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw Error('denied')}});
 const p=createPlatform();await p.init();await p.save('route','A');assert.equal(await p.load('route'),'A');assert.equal(await p.load('missing'),null);assert.equal(p.sessionSaveOnly,true);assert.equal(await p.rewardedBreak(),false);assert.equal(await p.commercialBreak(),false);
});
test('Poki: deduplicated init/load/start/stop; rejection resumes without granting reward',async()=>{
 const calls=[];let grant;set('PokiSDK',{init:async()=>calls.push('init'),gameLoadingFinished:()=>calls.push('loaded'),gameplayStart:()=>calls.push('start'),gameplayStop:()=>calls.push('stop'),
   commercialBreak:async f=>f(),rewardedBreak:f=>{f();return new Promise(ok=>{grant=ok})}});
 const p=createPlatform({target:'poki'});p.loadingFinished();p.gameplayStart();await Promise.all([p.init(),p.init()]);p.loadingFinished();p.gameplayStart();
 p.onPause(()=>calls.push('lock'));p.onResume(()=>calls.push('unlock'));p.onMute(m=>calls.push('mute:'+m));
 const ad=p.rewardedBreak();assert.equal(p.inputBlocked,true);assert.equal(await p.rewardedBreak(),false);grant(false);assert.equal(await ad,false);
 assert.deepEqual(calls,['init','loaded','start','mute:false','stop','lock','mute:true','mute:false','unlock','start']);p.gameplayStop();p.gameplayStop();assert.equal(calls.filter(v=>v==='stop').length,2);
});
test('Poki: reward only on explicit true; localStorage round-trips across instances',async()=>{
 set('PokiSDK',{init:async()=>{},rewardedBreak:async()=>true,commercialBreak:async()=>{}});set('localStorage',store());
 const a=createPlatform({target:'poki'});await a.save('state','abc');assert.equal(await a.rewardedBreak(),true);
 assert.equal(await createPlatform({target:'poki'}).load('state'),'abc');
});
test('CG Basic uses SDK data exclusively; no ads; lifecycle and completion de-duped',async()=>{
 const {calls,data}=crazy();Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){assert.fail('forbidden CG fallback')}});
 const p=createPlatform({target:'crazygames'});await p.init();p.loadingFinished();p.loadingFinished();p.gameplayStart();p.gameplayStart();p.reportProgress(22.8);p.reportProgress(22);p.gameplayStop();
 assert.equal(p.adsEnabled,false);assert.equal(await p.commercialBreak(),false);await p.save('state','abc');assert.equal(data.getItem('state'),'abc');assert.deepEqual(calls,['init','loadStart','loadStop','start',22,'stop']);
});
test('CG Full: request blocks immediately; mute only while playing; master mute survives ad; duplicate callbacks ignored',async()=>{
 const {cb,calls}=crazy();const p=createPlatform({target:'crazygames',stage:'full'});await p.init();p.loadingFinished();p.gameplayStart();const changes=[];p.onMute(m=>changes.push(m));
 const request=p.rewardedBreak();assert.equal(p.inputBlocked,true);assert.equal(p.muted,false);cb.ad.adStarted();assert.equal(p.muted,true);cb.settings({muteAudio:true});p.gameplayStop();cb.ad.adFinished();cb.ad.adError();assert.equal(await request,true);assert.equal(p.muted,true);assert.equal(p.inputBlocked,false);cb.settings({muteAudio:false});assert.deepEqual(changes,[false,true,false]);assert.equal(calls.at(-1),'rewarded');cb.ad.adStarted();assert.equal(p.muted,false);
});
test('CG Full: adError does not reward or lock controls, no mute flicker for unfilled placement',async()=>{
 const {cb}=crazy();const p=createPlatform({target:'crazygames',stage:'full'});await p.init();const changes=[];p.onMute(m=>changes.push(m));const request=p.rewardedBreak();cb.ad.adError({code:'adCooldown'});assert.equal(await request,false);assert.equal(p.inputBlocked,false);assert.deepEqual(changes,[false]);
});
test('CG Disabled or throwing SDK never advertises or writes a competing browser/cloud save',async()=>{
 const {sdk,calls}=crazy();sdk.environment='disabled';set('localStorage',{setItem:()=>assert.fail(),getItem:()=>assert.fail()});
 const p=createPlatform({target:'crazygames',stage:'full'});await p.save('state','abc');assert.equal(await p.load('state'),'abc');assert.equal(p.sessionSaveOnly,true);assert.equal(await p.rewardedBreak(),false);assert.deepEqual(calls,['init']);
 sdk.environment='local';sdk.init=async()=>{throw Error('offline')};const q=createPlatform({target:'crazygames'});await q.init();assert.equal(q.adsEnabled,false);
});
test('storage quota failure preserves new state for this session only',async()=>{
 const s=store();s.setItem('save','old');s.setItem=()=>{throw Error('quota')};set('localStorage',s);
 const p=createPlatform();assert.equal(await p.load('save'),'old');await p.save('save','new');assert.equal(await p.load('save'),'new');assert.equal(p.sessionSaveOnly,true);
});
