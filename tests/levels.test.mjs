import test from 'node:test';
import assert from 'node:assert/strict';
import {campaign,districts,generateLevel} from '../src/levels.mjs';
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
test('60 distinct campaign manifests, six districts, all exact pars, no decorative-only fittings',()=>{
 assert.equal(campaign.length,60);assert.equal(districts.length,6);
 assert.equal(new Set(campaign.map(rawSignature)).size,60);
 assert.equal(new Set(campaign.map(roofprint)).size,60,'Silhouettes must differ even under reflection and rotation');
 assert.equal(new Set(campaign.map(l=>l.id)).size,60);
 for (const [i,l] of campaign.entries()) {assert.equal(l.district,Math.floor(i/10));assert(l.title.en&&l.title.cs);const entered=prove(l);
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
 assert.equal(fullLoads,56);assert.equal(strict,39);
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
 assert.deepEqual(manifests.map(s=>s.size),[192,191]);
});
