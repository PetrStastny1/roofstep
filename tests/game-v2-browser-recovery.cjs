// Real V2 renderer, app, persistence and input, with *unmodified V1 board data*
// loaded instead of the new level table to force the two reported traps.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {host,launch,state,action,track,ev,root}=require('./qa-v2-harness.cjs');
(async()=>{const {campaign:old}=await import('../tools/difficulty-baseline/levels.mjs'),{districts}=await import('../src/levels.mjs'),E=await import('../src/engine.mjs');const server=await host(root),b=await launch(),out=[];
 try{for(const [id,path] of [[36,[[1,1],[0,2],[0,1],[1,1],[1,0]]],[40,[[1,2],[2,1]]]]){
  const l=old[id-1],ctx=await b.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}),p=await ctx.newPage();p.setDefaultTimeout(7500);const {errors,requests}=track(p,server.origin);
  await p.route('**/src/levels.mjs',r=>r.fulfill({contentType:'text/javascript',body:`export const campaign=${JSON.stringify([l])},districts=${JSON.stringify(districts)},legacyRouteIds=[],campaignMeta={version:2,routeCount:1,maxStars:3,worldCount:districts.length,worlds:[]}; export function generateLevel(){throw Error('Not part of this fixture');}`}));
  await p.goto(server.url);await state(p,'play');await p.locator('#board').focus();await p.waitForTimeout(170);let s=E.createState(l),before=s;
  async function pick(target){const opts=E.legalMoves(s).sort((a,b)=>a.target[1]-b.target[1]||a.target[0]-b.target[0]);let i=opts.findIndex(x=>String(x.target)===String(target));assert(i>=0);before=s;for(let k=0;k<=i;k++)await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');s=E.applyMove(s,opts[i]);await p.waitForTimeout(180);}
  for(const t of path)await pick(t);await action(p,'recover').waitFor({state:'visible'});
  const legalMovesInTrap=E.legalMoves(s).length,notice=await p.locator('.play-tip').innerText(),stepsBefore=Number(await p.locator('.meter b').first().textContent());assert.equal(stepsBefore,path.length);assert.equal(E.solve(l,{startState:s}).reason,'unreachable');
  // Attempts to move again do not change the game while this proof is displayed.
  await p.locator('#board').focus();await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');assert.equal(Number(await p.locator('.meter b').first().textContent()),stepsBefore);
  await action(p,'recover').click();await action(p,'recover').waitFor({state:'hidden'});const stepsAfter=Number(await p.locator('.meter b').first().textContent());assert.equal(stepsAfter,path.length-1);const restored=await p.evaluate(()=>JSON.parse(localStorage.getItem('roofstep.dispatch.v3')).slots.campaign);assert.equal(restored.spent,path.length-1);assert.deepEqual(restored.path.map(x=>x.slice(1)),path.slice(0,-1));
  s=before;await p.locator('#board').focus();const proof=E.solve(l,{startState:s});assert.ok(proof.solvable);for(const m of proof.moves)await pick(m.target);await state(p,'result');assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  out.push({originalRoute:id,path,legalMovesInTrap,stepsBefore,stepsAfter,spentAfterRecovery:restored.spent,notice,actuallyFinishedAfterRecovery:true,errors,externalRequests:requests});console.log(JSON.stringify(out.at(-1)));await ctx.close();
 }}finally{await b.close();await server.close();}
 fs.mkdirSync(ev,{recursive:true});fs.writeFileSync(ev+'/v1-traps-v2-ui.json',JSON.stringify({fixture:'V1 original board data, otherwise actual V2 source app',input:'Chromium keyboard and recovery button; no move hint',results:out},null,2));
})().catch(e=>{console.error(e);process.exit(1)});
