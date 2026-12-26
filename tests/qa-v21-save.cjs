/** Test migration in actual packaged browser entry point, not through state injection after boot.
 * QA_CHROME=/... NODE_PATH=/... node tests/qa-v21-save.cjs --dir=build/web */
const assert=require('node:assert/strict'),path=require('node:path');
const {launch,host,state,saved,tap,track}=require('./qa-v2-harness.cjs');
(async()=>{
 const {campaign}=await import('../src/levels.mjs');
 const changed=campaign.findIndex(l=>l.revisedIn21),unchanged=campaign.findIndex((l,i)=>i>0&&i<changed&&!l.revisedIn21);
 assert(changed>0&&unchanged>0);
 const route=campaign[changed],other=campaign[unchanged],u=other.solution[0];
 const previous={v:3,lang:'cs',p:{stars:{[route.id]:2,[other.id]:3},best:{[route.id]:4,[other.id]:other.par},assistedBest:{[route.id]:6},unlocked:changed,unlockedThemes:[0,1],unlockedCharacters:[0,1]},s:{theme:1},slots:{campaign:{index:changed,levelId:route.id,seed:'',path:[[1,0,2]],assisted:true,spent:3},replay:{index:unchanged,levelId:other.id,seed:'',path:[[u.end,...u.target]],spent:1}}};
 const dir=process.argv.find(s=>s.startsWith('--dir='))?.slice(6)||'build/web';
 const h=await host(path.resolve(dir)),b=await launch();
 try{
  const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  await c.addInitScript(previous=>{if(!localStorage.getItem('roofstep.dispatch.v3'))localStorage.setItem('roofstep.dispatch.v3',JSON.stringify(previous))},previous);
  const p=await c.newPage(),tracker=track(p,h.origin);
  await p.goto(h.url);await state(p,'home');await p.waitForFunction(()=>JSON.parse(localStorage.getItem('roofstep.dispatch.v3')).revision===21);
  const st=await saved(p);assert.equal(st.p.stars[route.id],2);assert.equal(st.p.previousV2Best[route.id],4);assert.equal(st.p.previousV2AssistedBest[route.id],6);assert.equal(st.p.best[route.id],undefined);assert.equal(st.p.best[other.id],other.par);assert.equal(st.s.theme,1);assert.deepEqual(st.slots.replay.path,previous.slots.replay.path);assert.equal(st.slots.campaign.routeUpdated,true);
  await p.reload();await state(p,'home');await tap(p,'play');await state(p,'play');assert.match(await p.locator('body').innerText(),/Původní postup je zachován/);
  const res=await saved(p);assert.equal(res.slots.campaign.index,changed);assert.deepEqual(res.slots.campaign.path,[]);assert.equal(res.slots.campaign.spent,0);assert.equal(res.slots.campaign.assisted,false);assert.equal(res.slots.campaign.routeUpdated,undefined);assert.deepEqual(res.slots.replay.path,previous.slots.replay.path);
  assert.deepEqual(tracker.errors,[]);assert.deepEqual(tracker.requests,[]);console.log('PASS revised route migration, reload pending notice, prior stars/cosmetics/records and replay preserved',route.id);
 }finally{await b.close();await h.close();}
})().catch(e=>{console.error(e);process.exit(1)});
