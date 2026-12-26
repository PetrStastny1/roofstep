import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,applyMove,legalMoves,stateKey,solve,solveAsync,classifyPosition} from '../src/engine.mjs';
function fixture(mod={}){return {anchors:[{x:0,y:0},{x:1,y:0},{x:1,y:1,...mod},{x:0,y:1}],start:[[0,0],[1,0]],riders:[{id:'a',from:[0,0],to:[1,1]}]};}
test('first delivery with exactly one quarter-turn and no mutation',()=>{
 const l=fixture(),s=createState(l),before=JSON.stringify(s),r=solve(l);
 assert.equal(r.moves.length,1);assert.equal(r.optimal,true);const n=applyMove(s,r.moves[0]);
 assert.equal(n.won,true);assert.equal(s.riders[0].end,0);assert.equal(n.riders[0].end,null);assert.equal(JSON.stringify(s),before);
 assert.equal(applyMove(s,{end:1,pivot:[0,0],target:[0,0]}),s);
});
test('four independent entry restrictions and permitted direction',()=>{
 for(const a of [{phase:1},{gate:1},{needs:'power'},{oneWay:'E'}])assert(!legalMoves(createState(fixture(a))).some(m=>m.end===0));
 for(const a of [{phase:0},{gate:0},{oneWay:'S'}])assert(legalMoves(createState(fixture(a))).some(m=>m.end===0));
});
test('two seats; drop before pickup; switch is permanent',()=>{
 let l=fixture({switch:'a'});l.riders.push({id:'b',from:[1,0],to:[0,1]},{id:'c',from:[1,1],to:[0,0]});
 const s=createState(l);assert.deepEqual(s.riders.map(r=>r.status),['aboard','aboard','waiting']);
 const n=applyMove(s,legalMoves(s).find(m=>m.end===0));assert.deepEqual(n.switches,['a']);assert.deepEqual(n.riders.map(r=>r.status),['done','aboard','aboard']);assert.equal(n.riders[2].end,0);
 assert.equal(stateKey(n),stateKey({...n,moves:n.moves+1}));assert.notEqual(stateKey(n),stateKey({...n,switches:[]}));
 const t=createState(fixture({phase:1}));assert.notEqual(stateKey(t),stateKey({...t,moves:1}));
});
test('asynchronous solver, cancellation, bounded exhaustion, unreachable goal',async()=>{
 const l=fixture();assert.deepEqual(await solveAsync(l),solve(l));assert.equal((await solveAsync(l,{cancel:()=>true})).reason,'cancelled');
 assert.equal(solve(l,{maxStates:1}).reason,'limit');l.riders[0].to=[9,9];assert.equal(solve(l).reason,'unreachable');
});
test('identity of pivot, geometry, capacity and delivery monotonicity across a reachable graph',()=>{
 const level={w:3,h:3,anchors:Array.from({length:9},(_,i)=>({x:i%3,y:(i/3)|0})),start:[[0,1],[1,1]],
 riders:[{id:'a',from:[0,1],to:[2,1]},{id:'b',from:[2,2],to:[0,0]},{id:'c',from:[1,1],to:[0,2]}]};
 const q=[createState(level)],seen=new Set;let edges=0;
 for(let h=0;h<q.length;h++){
  const s=q[h];if(seen.has(stateKey(s)))continue;seen.add(stateKey(s));
  assert.equal(s.won,s.delivered===level.riders.length);
  assert(s.riders.filter(r=>r.status==='aboard').length<=2);
  for(const m of legalMoves(s)){
   const n=applyMove(s,m);assert.equal(n.moves,s.moves+1);assert.deepEqual(n.ends[1-m.end],s.ends[1-m.end]);
   const dx=s.ends[m.end][0]-m.pivot[0],dy=s.ends[m.end][1]-m.pivot[1],vx=m.target[0]-m.pivot[0],vy=m.target[1]-m.pivot[1];
   assert(dx*vx+dy*vy===0);assert.equal(vx*vx+vy*vy,1);assert(n.delivered>=s.delivered);
   if(!seen.has(stateKey(n)))q.push(n);edges++;
  }
 }
 assert(seen.size>50);assert(edges>100);const r=solve(level);assert(r.solvable&&r.optimal);
 let n=createState(level);for(const move of r.moves)n=applyMove(n,move);assert(n.won);
});
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import {campaign,districts,generateLevel,campaignMeta,legacyRouteIds} from '../src/levels.mjs';
import * as progress from '../src/progress.mjs';
// Controller contract fixture. This is deliberately not reported as browser/device testing.
async function controllerFixture(storage=new Map(),override={}){
 const code=(await readFile(new URL('../src/app.mjs',import.meta.url),'utf8')).replace(/^import .*?;\s*$/gm,'');
 const listeners={},docEvents={},canvasEvents={},frameMap=new Map(),events=[];let id=0,t=0,m,opts,action;
 const canvas={style:{},hasAttribute:()=>true,addEventListener:(k,f)=>canvasEvents[k]=f,focus(){}};
 const d={documentElement:{},hidden:false,body:{},querySelector:()=>({}),addEventListener:(k,f)=>docEvents[k]=f};
 const platform={target:'standalone',init:async()=>{},load:async k=>storage.get(k)||null,save:async(k,v)=>storage.set(k,v),loadingFinished(){events.push('loaded')},gameplayStart(){events.push('start')},gameplayStop(){events.push('stop')},...override};
 const context={window:{matchMedia:()=>({matches:false}),addEventListener:(k,f)=>listeners[k]=f},document:d,
 createAudio:()=>({unlock(){},setEnabled(){},pause(){},resume(){},play(n){events.push('audio:'+n)}}),createPlatform:()=>platform,
 createUI:(root,fn)=>{action=fn;return {canvas,update(model){m=model;}}},createRenderer:()=>({resize(){},draw(s,o){opts=o},hitTest(){return opts.hint||opts.legalMoves[0]}}),
 requestAnimationFrame:fn=>{id++;frameMap.set(id,fn);return id},cancelAnimationFrame:i=>frameMap.delete(i),
 campaign,districts,generateLevel,campaignMeta,legacyRouteIds,createState,legalMoves,applyMove,solveAsync,classifyPosition,...progress,performance:{now:()=>t},navigator:{language:"en"},crypto:globalThis.crypto};
 vm.runInNewContext(code,context,{filename:'controller-under-test.mjs'});
 await new Promise(r=>setImmediate(r));
 function ticks(n=65){for(let i=0;i<n;i++){t+=16.7;const q=[...frameMap.values()];frameMap.clear();q.forEach(f=>f(t));}}
 return {model:()=>m,events,action,ticks,opts:()=>opts,click(){canvasEvents.pointerdown({button:0,isPrimary:true,clientX:0,clientY:0,preventDefault(){}})},hidden(v){d.hidden=v;docEvents.visibilitychange()},storage};
}
test('controller: campaign win, record, resume journal, undo, restart, locale, layered pause, daily, endless (mock UI/clock)',async()=>{
 const x=await controllerFixture();assert.equal(x.model().screen,'play');x.ticks(2);
 x.click();x.ticks();assert.equal(x.model().screen,'result');assert.equal(x.model().result.stars,3);assert.equal(x.model().progress.unlocked,1);
 x.action('next');x.action('hint');x.action('hint-confirm');x.ticks(2);x.click();assert.equal(x.model().state.moves,0,'rapid post-Continue tap must be ignored');x.ticks(15);x.click();x.ticks();assert.equal(x.model().state.moves,1);await new Promise(r=>setImmediate(r));
 const y=await controllerFixture(x.storage);y.action('play');assert.equal(y.model().levelIndex,1);assert.equal(y.model().state.moves,1);
 y.action('undo');assert.equal(y.model().state.moves,0);y.action('pause');y.action('settings');y.action('language','cs');
 y.action('close');assert.equal(y.model().modal,'pause');y.action('resume');assert.equal(y.model().modal,null);
 y.action('hint');if(y.model().modal==='hint')y.action('hint-confirm');y.ticks(2);y.click();y.ticks();y.action('restart');assert.equal(y.model().state.moves,0);
 y.action('daily');const id=y.model().level.id;y.action('home');y.action('daily');assert.equal(y.model().level.id,id);
 y.action('endless');assert.equal(y.model().mode,'endless');assert.equal(y.model().levelIndex,0);
 for(const step of y.model().level.solution){y.action('hint');if(y.model().modal==='hint')y.action('hint-confirm');y.ticks(2);y.click();y.ticks();}
 assert.equal(y.model().screen,'result');assert.equal(y.model().progress.endlessBest,1);y.action('next');assert.equal(y.model().levelIndex,1);y.action('level',1);y.ticks(16);y.click();y.ticks(2);
 y.hidden(true);assert.equal(y.events.at(-1),'stop');y.hidden(false);assert.equal(y.events.at(-1),'start');assert.equal(y.model().lang,'cs');
});
test('controller: requested ad blocks input; completed reward survives reload and restarts of the same route',async()=>{
 let end;const sdk={target:'poki',adsEnabled:true,rewardedBreak:()=>new Promise(r=>{end=r})},s=new Map();
 let x=await controllerFixture(s,sdk);x.ticks(2);x.click();x.ticks();assert.equal(x.model().celebrating,true);assert.equal(x.model().rewardAvailable,false);x.action('skipCelebration');assert.equal(x.model().rewardAvailable,true);const theme=x.model().rewardTheme;
 x.action('reward');assert.equal(x.model().adBusy,true);x.action('next');x.action('home');assert.equal(x.model().screen,'result');
 x.hidden(true);end(true);await new Promise(r=>setImmediate(r));assert.equal(x.model().adBusy,false);assert.equal(x.model().rewardAvailable,false);x.hidden(false);
 x=await controllerFixture(s,sdk);x.action('play');x.ticks(2);assert.equal(x.model().levelIndex,1);assert.equal(x.opts().theme,theme);
 x.action('restart');x.ticks(2);assert.equal(x.opts().theme,theme);assert.equal(x.model().settings.theme,0);
 x=await controllerFixture(s,sdk);x.action('play');x.ticks(2);assert.equal(x.opts().theme,theme);
 for(const step of x.model().level.solution){x.action('hint');if(x.model().modal==='hint')x.action('hint-confirm');x.ticks(2);x.click();x.ticks();}
 x.action('next');await new Promise(r=>setImmediate(r));x.ticks(2);assert.equal(x.model().levelIndex,2);assert.equal(x.opts().theme,0);
});
test('controller: ad no-fill grants nothing and navigation stays available',async()=>{
 const x=await controllerFixture(new Map(),{target:'poki',adsEnabled:true,rewardedBreak:async()=>false});
 x.ticks(2);x.click();x.ticks();x.action('skipCelebration');x.action('reward');await new Promise(r=>setImmediate(r));
 assert.equal(x.model().adBusy,false);assert.match(x.model().message,/No reward/);x.action('next');await new Promise(r=>setImmediate(r));x.ticks(2);assert.equal(x.opts().theme,0);
});
