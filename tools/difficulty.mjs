import {makeGraph,graphFacts} from './difficulty-graph.mjs';
import {contentFacts} from './difficulty-content.mjs';
import fs from 'node:fs/promises';
const argv=process.argv.slice(2), isOld=argv.includes('--baseline'),prefix=isOld?'./difficulty-baseline/':'../src/';
const E=await import(prefix+'engine.mjs');
const option=(s,def)=>{const a=argv.find(x=>x.startsWith(s+'='));return a?a.slice(s.length+1):def;};
const campaign=option('--file',null)?JSON.parse(await fs.readFile(option('--file',null),'utf8')):(await import(prefix+'levels.mjs')).campaign;
const trials=+option('--trials','1000'),end=+option('--end',campaign.length),start=+option('--start',1),out=option('--out',isOld?'evidence/difficulty-original.json':'evidence/difficulty-v2.json');
const fixedSeed=0x5e37179d; const seed=(a,b,c)=>{let x=fixedSeed;for(const z of [a,b,c])x=Math.imul(x^z,0x45d9f3b)>>>0;return x||1;};
const avg=(vs)=>vs.length?vs.reduce((a,b)=>a+b,0)/vs.length:null;
const md=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);
function potential(s){
 if(s.won)return 20000;let nearest=Infinity,waiting=Infinity,second=0,aboard=0;
 for(const r of s.riders)if(r.status==='aboard'){aboard++;const d=md(s.ends[r.end],r.to);nearest=Math.min(nearest,d);second+=d;}
 else if(r.status==='waiting'){for(const p of s.ends){if((p[0]+p[1]-r.from[0]-r.from[1])%2===0)waiting=Math.min(waiting,md(p,r.from));}}
 return s.delivered*900+aboard*110-(aboard?nearest:waiting===Infinity?0:waiting)*10-second+(s.switches.length?1:0);
}
function experiment(g,f,number){
 const n=g.states.length,util=g.states.map(potential);
 // Four-ply bounded, discounted utility. No use of exact distances, route
 // strings, hint, trap oracle or stored solutions by strategy D.
 let value=Float64Array.from(util);
 for(let d=0;d<3;d++){const v=new Float64Array(n);for(let i=0;i<n;i++)v[i]=g.adj[i].length?0.98*Math.max(...g.adj[i].map(e=>value[e.j]))+.02*util[i]:util[i];value=v;}
 const preps=[], pickLevel=k=>{const cache=new Map;return (i,prevFree)=>{
  const ck=i*128+prevFree+1;if(cache.has(ck))return cache.get(ck);let es=g.adj[i];
  if(k>0&&es.length>1){let other=es.filter(e=>e.land!==prevFree);if(other.length)es=other;}
  if(k===2&&es.length>1){
   const scores=es.map(e=>{let s=g.states[i],n=g.states[e.j],pickup=n.riders.some((r,t)=>r.status==='aboard'&&s.riders[t].status==='waiting');return n.delivered>s.delivered?2:pickup?1:0;});const hi=Math.max(...scores);es=es.filter((_,t)=>scores[t]===hi);
  }
  cache.set(ck,es);return es;
 };};
 for(let k=0;k<4;k++)preps.push(pickLevel(k));
 const p2=2*f.distance+4,horizon=Math.max(40,p2),results={};
 for(let k=0;k<4;k++){
  let win40=0,winP2=0,three=0,wins=0,winningMoves=0,allMoves=0,forced=0,visits=0,trapped=0;
  let counts=k===3?new Uint16Array(n):null,touched=[];
  for(let t=0;t<trials;t++){
   let x=seed(number,k,t),i=0,free=-1,steps=0,trap=false;
   for(;steps<horizon&&!g.states[i].won;steps++){
    if(g.dist[i]<0)trap=true;const original=g.adj[i];if(!original.length)break;
    if(original.length===1)forced++;visits++;
    const es=preps[k](i,free);let options=es;
    if(k===3){
     if(!counts[i])touched.push(i);counts[i]++;
     if(es.length>1){const sc=es.map(e=>value[e.j]-Math.min(16,counts[e.j])*100);const hi=Math.max(...sc);options=es.filter((_,j)=>sc[j]===hi);}
    }
    // Mulberry32: stable seed and uniform across ties, consumed on every move.
    let z=x+=0x6d2b79f5;z=Math.imul(z^z>>>15,z|1);z^=z+Math.imul(z^z>>>7,z|61);const r=((z^z>>>14)>>>0)/4294967296;
    let e=options[Math.floor(r*options.length)];i=e.j;free=e.free;
   }
   if(k===3){for(const id of touched)counts[id]=0;touched.length=0;}
   if(trap||g.dist[i]<0)trapped++;
   if(g.states[i].won){wins++;winningMoves+=steps;if(steps<=40)win40++;if(steps<=p2)winP2++;if(steps<=f.distance)three++;}
   allMoves+=steps;
  }
  results[['A_uniform','B_nonreturn','C_greedy','D_fourPly'][k]]={trials,win40:win40/trials,win2x4:winP2/trials,threeStar:three/trials,
   meanMovesOnWin:wins?winningMoves/wins:null,meanActualMoves:allMoves/trials,winsAtHorizon:wins,hitTrap:trapped/trials,forcedMoveShare:visits?forced/visits:0};
 }
 results.E_optimal={exact:true,win40:Number(f.distance>=0&&f.distance<=40),win2x4:Number(f.distance>=0),threeStar:Number(f.distance>=0),meanMovesOnWin:f.distance,meanActualMoves:f.distance,hitTrap:0,forcedMoveShare:f.distance>0?f.forcedOnOptimal/f.distance:0};
 return results;
}
const data={version:isOld?'Roofstep 1.0 @ 379f2884':campaign.some(l=>l.revisedIn21)?'Roofstep 2.1':'Roofstep 2.0',protocol:'walk-v2.1',seed:fixedSeed,trials,levels:[]};
for(let i=start-1;i<Math.min(end,campaign.length);i++){
 const l=campaign[i],g=makeGraph(l,E),f=graphFacts(g);if(f.distance!==l.par)throw Error(l.id+': declared '+l.par+' vs reverse proof '+f.distance);
 const simulation=experiment(g,f,i+1);data.levels.push({number:i+1,id:l.id,title:l.title,district:l.district,
    tutorial:i<3,par:l.par,graph:f,content:contentFacts(l,E,g),simulation});
 console.log((isOld?'Base':data.version.endsWith('2.1')?'V2.1':'V2'),i+1,g.states.length,'states, par',f.distance,'A/C',simulation.A_uniform.win40.toFixed(2),simulation.C_greedy.win40.toFixed(2));
}
const summary=arr=>({levels:arr.length,meanPar:avg(arr.map(l=>l.par)),dead:arr.reduce((s,l)=>s+l.graph.dead,0),
 meanLegalChoices:avg(arr.map(l=>l.graph.meanChoices)),meanMeaningfulOnOptimal:avg(arr.map(l=>l.graph.meaningfulOnOptimal)),meanMeaningfulForwardOnOptimal:avg(arr.map(l=>l.graph.meaningfulForwardOnOptimal)),
 forcedShare:avg(arr.map(l=>l.graph.forcedShare)),bots:Object.fromEntries(Object.keys(data.levels[0].simulation).map(k=>[k,Object.fromEntries(['win40','win2x4','threeStar','meanMovesOnWin','meanActualMoves','hitTrap','forcedMoveShare'].map(m=>[m,avg(arr.map(l=>l.simulation[k][m]).filter(x=>x!==null))]))]))});
data.summary={all:summary(data.levels),nonTutorial:summary(data.levels.filter(l=>!l.tutorial)),worlds:[...new Set(data.levels.map(l=>l.district))].map(d=>({id:d,...summary(data.levels.filter(l=>l.district===d))}))};
await fs.mkdir(new URL('../evidence/',import.meta.url),{recursive:true});await fs.writeFile(out,JSON.stringify(data,null,2)+'\n');
console.log('Complete',out,JSON.stringify(data.summary.all.bots));
