import test from 'node:test';
import assert from 'node:assert/strict';
import {campaign,districts,generateLevel,campaignMeta,legacyRouteIds} from '../src/levels.mjs';
import {createState,applyMove,legalMoves,solve} from '../src/engine.mjs';
const key=p=>p.join(',');
function prove(l) {
 const pos=new Set(l.anchors.map(a=>[a.x,a.y].join(',')));
 assert.equal(pos.size,l.anchors.length,l.id+':duplicate roof');
 assert(l.anchors.every(a=>a.x>=0&&a.x<l.w&&a.y>=0&&a.y<l.h));
 let lastFlights=new Set, s=createState(l);
 const riders=new Set;
 for(const r of l.riders){assert(!riders.has(r.id));riders.add(r.id);assert(pos.has(key(r.from))&&pos.has(key(r.to)));assert.notDeepEqual(r.from,r.to);assert.equal((r.from[0]+r.from[1])%2,(r.to[0]+r.to[1])%2);}
 for(const m of l.solution){const next=applyMove(s,m);assert.notEqual(s,next,l.id+': invalid witness swing');assert(next.riders.filter(r=>r.status==='aboard').length<=2);lastFlights.add(key(m.target));s=next;}
 assert(s.won&&s.riders.every(r=>r.status==='done'),l.id);
 assert.equal(s.moves,l.par);const proof=solve(l,{maxStates:10000});assert(proof.optimal&&proof.solvable,l.id);assert.equal(proof.moves.length,l.par);
 return lastFlights;
}
// Canonicalize over all 8 isometries of a square grid, ignoring translation.
function roofprint(l){return Array.from({length:8},(_,k)=>{
 let coords=l.anchors.map(p=>{let x=(k&1?-1:1)*p.x,y=(k&2?-1:1)*p.y;return k&4?[y,x]:[x,y]});
 const a=Math.min(...coords.map(p=>p[0])),b=Math.min(...coords.map(p=>p[1]));
 return coords.map(([x,y])=>[x-a,y-b].join(',')).sort().join(';');
}).sort()[0]}
const rawSignature=l=>JSON.stringify([l.w,l.h,l.anchors,l.start,l.riders]);
test('108 distinct campaign contracts, balanced chapters, stable monotone legacy migration and exact pars',()=>{
 assert.equal(campaign.length,108);assert.equal(districts.length,6);assert.equal(campaignMeta.routeCount,campaign.length);assert.equal(campaignMeta.maxStars,campaign.length*3);assert.equal(campaignMeta.worldCount,districts.length);assert(campaignMeta.worlds.every(w=>w.count===18));assert.equal(legacyRouteIds.length,60);assert(legacyRouteIds.every((id,i)=>campaign.findIndex(l=>l.id===id)>=0&&(!i||campaign.findIndex(l=>l.id===id)>campaign.findIndex(l=>l.id===legacyRouteIds[i-1]))));
 assert.equal(new Set(campaign.map(rawSignature)).size,campaign.length);
 assert.equal(new Set(campaign.map(roofprint)).size,campaign.length,'Silhouettes must differ even under reflection and rotation');
 assert.equal(new Set(campaign.map(l=>l.id)).size,campaign.length);
 for (const [i,l] of campaign.entries()) {assert.equal(l.district,campaignMeta.worlds.find(w=>i>=w.start && i<=w.last).id);assert(l.title.en&&l.title.cs&&l.brief.en&&l.brief.cs);assert.equal(l.number,i+1);const entered=prove(l);
 for(const a of l.anchors.filter(a=>Object.keys(a).length>2))assert(entered.has(key([a.x,a.y])),l.id+' orphan fitting');}
 assert.equal(legalMoves(createState(campaign[0])).length,1);assert.equal(campaign[0].par,1);assert(campaign.at(-1).par>=15);
});
test('Daily reproducibility, independent seeds, certified optimum on sampled dates',()=>{
 const keys=new Set;
 for(let i=0;i<64;i++){const iso=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10),l=generateLevel('daily',iso);assert.deepEqual(l,generateLevel('daily',iso));prove(l);keys.add(rawSignature(l));}
 assert.equal(keys.size,64);
});
test('Endless seeds, scaling bands, independently replayable per-leg saves',()=>{
 const keys=new Set,average={early:[],late:[]};
 for(let i=0;i<96;i++){
  const n=i%32,seed='night-'+Math.floor(i/32),l=generateLevel('endless',seed,n);assert.deepEqual(l,generateLevel('endless',seed,n));prove(l);
  if(n<3)average.early.push(l.par);if(n>=18)average.late.push(l.par);keys.add(rawSignature(l));
 }
 const mean=a=>a.reduce((s,n)=>s+n,0)/a.length;
 assert(keys.size>=93);assert(mean(average.late)>mean(average.early)+4);
});
test('advanced fittings block a genuine alternative; capacity and shortest-path audit',()=>{
 let fullLoads=0,strict=0;
 for(const l of campaign){const loose={...l,anchors:l.anchors.map(({x,y})=>({x,y}))};let s=createState(l),t=createState(loose),blocked=false,full=false;
 for(const m of l.solution){if(legalMoves(t).length>legalMoves(s).length)blocked=true;if(s.riders.filter(r=>r.status==='aboard').length===2)full=true;s=applyMove(s,m);t=applyMove(t,m);}
 if(full)fullLoads++;if(l.district>=2){assert(blocked,l.id+' never denies an available alternative');const unrestricted=solve(loose,{});assert(unrestricted.solvable);if(unrestricted.moves.length<l.par)strict++;}}
 assert(fullLoads>=.85*campaign.length,'two occupied seats should be genuinely useful');assert(strict>=Math.floor(.75*campaign.filter(l=>l.district>=2).length),'advanced fittings should usually change optimal distance');
});
if(process.env.ROOFSTEP_ATLAS_AUDIT==='1')test('extended deterministic 384-manifest sample',()=>{
 const manifests=[new Set,new Set],recipes={},tiers=[[],[],[],[],[],[]],durations=[];
 for(let i=0;i<384;i++){
  const day=i<192,seed=day?new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10):'audit-'+Math.floor((i-192)/32),idx=day?0:(i-192)%32;
  const t=performance.now(),l=generateLevel(day?'daily':'endless',seed,idx);durations.push(performance.now()-t);
  prove(l);manifests[day?0:1].add(rawSignature(l));recipes[l.recipe]=(recipes[l.recipe]||0)+1;
  if(!day)tiers[Math.min(5,Math.floor(idx/3))].push(l.par);
 }
 durations.sort((a,b)=>a-b);console.log({unique:manifests.map(s=>s.size),recipes,tierMean:tiers.map(a=>(a.reduce((x,y)=>x+y)/a.length).toFixed(2)),medianMs:durations[192],p95Ms:durations[364],worstMs:durations.at(-1)});
 assert(manifests.every(s=>s.size>=185),'sampled generated manifests should rarely repeat');
});

test('first meaningful fork and third-route decision cannot be solved by an equivalent tap',()=>{
 const l=campaign[2],s=createState(l),moves=legalMoves(s);assert(moves.length>=2);
 const lengths=moves.map(m=>solve(l,{startState:applyMove(s,m)}).moves.length);assert(new Set(lengths).size>=2);
});
test('district finales, assignment briefs and migration aliases remain unique',()=>{
 for (const w of campaignMeta.worlds){assert.equal(campaign[w.start].worldNumber,1);assert.equal(campaign[w.last].worldNumber,w.count);assert(campaign[w.last].par>=campaign[w.start].par+4);assert(districts[w.id].landmark.en&&districts[w.id].landmark.cs);}
 for (const lang of ['en','cs'])assert.equal(new Set(campaign.map(l=>l.brief[lang])).size,campaign.length);
});
test('every reachable campaign position can finish and every mechanic family changes play',async()=>{
 const E=await import('../src/engine.mjs'),{makeGraph}=await import('../tools/difficulty-graph.mjs'),{contentFacts}=await import('../tools/difficulty-content.mjs');
 for(const l of campaign){const g=makeGraph(l,E,30000);assert.equal(g.dist[0],l.par,l.id);assert(g.dist.every(d=>d>=0),l.id+': reachable trap');const audit=contentFacts(l,E,g);for(const [group,work] of Object.entries(audit.mechanicEffects))assert(work.statesWithAlternativeBlocked>0,l.id+' inactive '+group);}
});

test('2.1 balance overlay changes exactly the intended contracts while retaining stable route identities',async()=>{
 const {atlasRows}=await import('../src/atlas-v2.mjs');
 const revised=new Set(['route-06','route-07','atlas-1-09','route-08','atlas-1-12','atlas-1-13','route-09','atlas-1-15','route-10','atlas-1-17','atlas-1-18']);
 for(const [i,l] of campaign.entries()){
  const [,id,,,,,,shape,start,tickets]=atlasRows[i];
  assert.equal(l.id,id);assert.equal(Boolean(l.revisedIn21),revised.has(id),id);
  const oldWidth=shape.split('/')[0].length,xy=c=>{const n=parseInt(c,36);return[n%oldWidth,Math.floor(n/oldWidth)];};
  const actualShape=Array.from({length:l.h},(_,y)=>Array.from({length:l.w},(_,x)=>l.anchors.some(a=>a.x===x&&a.y===y)?'#':'.').join('')).join('/');
  const oldContract=[shape,[...start].map(xy),tickets.split(',').map(p=>[xy(p[0]),xy(p[1])])];
  const newContract=[actualShape,l.start,l.riders.map(r=>[r.from,r.to])];
  if(revised.has(id))assert.notDeepEqual(newContract,oldContract,id+' should change a playable contract');
  else assert.deepEqual(newContract,oldContract,id+' historical contract changed');
 }
});
test('route 8 capacity decision: taking the nearby waiting courier immediately costs five extra swings',()=>{
 const l=campaign[7],s=createState(l);
 assert.equal(l.id,'route-07');assert.equal(l.riders.length,3);assert.equal(l.par,9);assert.equal(s.riders.filter(r=>r.status==='aboard').length,1);
 const ms=legalMoves(s);assert.equal(ms.length,2);
 const delayed=applyMove(s,ms.find(m=>key(m.target)==='2,1')),greedy=applyMove(s,ms.find(m=>key(m.target)==='1,1'));
 assert.equal(delayed.riders.filter(r=>r.status==='aboard').length,1);assert.equal(greedy.riders.filter(r=>r.status==='aboard').length,2);
 const optimal=solve(l,{startState:delayed}),detour=solve(l,{startState:greedy});
 assert(optimal.optimal&&optimal.solvable&&detour.optimal&&detour.solvable);
 assert.equal(optimal.moves.length+1,l.par);assert.equal(detour.moves.length-optimal.moves.length,5,'premature pickup must have a real long-term cost');
});
test('2.1 side-mode generator matches the frozen v2.0 normal and actual relief corpora',async()=>{
 const {execFileSync}=await import('node:child_process'),{fileURLToPath}=await import('node:url');
 const tool=fileURLToPath(new URL('../tools/sunpier-v21-compat.mjs',import.meta.url));
 const get=args=>JSON.parse(execFileSync(process.execPath,[tool,...args],{encoding:'utf8'}));
 const normal=get([]),relief=get(['--relief']);
 assert.equal(normal.samples,717);assert.equal(normal.sha,'1db525dd36abbcd487d51f934ff0d88d978f0d9860406c020329efd5ea4bb3e1');
 assert.equal(relief.samples,717);assert.equal(relief.recipes.relief,717);assert.equal(relief.sha,'4c0a10488436e64ea4067c095587dcf6418a16fe504682f10fdfe5eaad075f74');
});
