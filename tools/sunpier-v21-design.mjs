// Fixed-footprint courier contract workshop, Roofstep 2.1.
// This script records exact game-graph decision metrics; it is a design tool,
// not a runtime generator. The final choices are reviewed & fixed in source.
import {readFile} from 'node:fs/promises';
// Replay the historical workshop against the frozen v2.0 campaign, not its overlay.
const sourceUrl=new URL('../src/levels.mjs',import.meta.url),original=await readFile(sourceUrl,'utf8');
const frozen=original.replace('import {sunpierRevisions} from "./sunpier-v21.mjs";','const sunpierRevisions=[];')
 .replace(/from\s+["'](\.[^"']+)["']/g,(_,s)=>'from "'+new URL(s,sourceUrl).href+'"');
const {campaign}=await import('data:text/javascript;base64,'+Buffer.from(frozen).toString('base64'));
import {makeGraph,graphFacts} from './difficulty-graph.mjs';
import {contentFacts} from './difficulty-content.mjs';
import * as E from '../src/engine.mjs';
import fs from 'node:fs';
const {solve}=E;
const rngOf=v=>()=>{let t=v+=0x6d2b79f5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
const pos=([x,y],w)=>y*w+x;
const at=(s,t)=>s.delivered<t.delivered?2:t.riders.some((r,i)=>r.status==='aboard'&&s.riders[i].status==='waiting')?1:0;
const choose=(g,i,free,k)=>{
 let edges=g.adj[i];if(k>=1&&edges.length>1){let forward=edges.filter(e=>e.land!==free);if(forward.length)edges=forward;}
 if(k>=2&&edges.length>1){const ranks=edges.map(e=>at(g.states[i],g.states[e.j])),hi=Math.max(...ranks);edges=edges.filter((_,t)=>ranks[t]===hi);}
 return edges;
};
function decisive(g) {
 let i=0,free=-1,duo=false,critical=[],missedPickup=0,meaningful=0,first=null;
 while(g.dist[i]>0){let s=g.states[i],all=g.adj[i],good=all.find(e=>g.dist[e.j]===g.dist[i]-1),forward=all.filter(e=>e.land!==free),bad=forward.filter(e=>g.dist[e.j]>=g.dist[good.j]+2);
  if(forward.length>1&&bad.length&&forward.includes(good)){meaningful++;if(first==null)first=g.dist[0]-g.dist[i];}
  let gs=choose(g,i,free,2),others=gs.filter(e=>g.dist[e.j]>g.dist[good.j]);
  if(others.length&&!gs.includes(good)&&forward.includes(good)){
   const wrong=others.sort((a,b)=>g.dist[b.j]-g.dist[a.j])[0],penalty=g.dist[wrong.j]-g.dist[good.j];
   if(penalty>=2){const rank=at(s,g.states[wrong.j]),correct=at(s,g.states[good.j]);if(rank===1&&!correct)missedPickup++;
    critical.push({turn:g.dist[0]-g.dist[i]+1,board:good.m.target,premature:wrong.m.target,wasted:penalty,correct,temptation:rank});}
  }
  if(s.riders.filter(r=>r.status==='aboard').length===2)duo=true;
  free=good.free;i=good.j;
 }
 return {duo,meaningful,first,critical,missedPickup};
}
// Exact finite-horizon success of an unplanned, nonreturning immediate-service
// policy. Dynamic programming in the state+(most recently vacated roof) graph.
function greedy40(g,horizon=40){
 const stride=64,n=g.states.length,keys=[0],idx=new Map([[0,0]]),wins=[],adj=[];
 for(let q=0;q<keys.length;q++){
  const k=keys[q],i=Math.floor(k/stride),free=k%stride-1;
  wins[q]=g.states[i].won;const es=choose(g,i,free,2);
  adj[q]=es.map(e=>{const key=e.j*stride+e.free+1;if(!idx.has(key)){idx.set(key,keys.length);keys.push(key);}return idx.get(key);});
 }
 let v=Float64Array.from(wins);for(let t=0;t<horizon;t++){
  const next=Float64Array.from(wins);
  for(let i=0;i<keys.length;i++)if(!wins[i]&&adj[i].length){let s=0;for(let j of adj[i])s+=v[j];next[i]=s/adj[i].length;}
  v=next;
 }
 return v[0];
}
function plannerEstimate(g,seed=17831,count=25){
 // Same bounded four-ply policy as the independent difficulty census;
 // only used as a broad sanity check, never as the criterion for novelty.
 const d=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);
 const util=g.states.map(s=>{if(s.won)return 20000;let nearest=Infinity,waiting=Infinity,second=0,aboard=0;
 for(const r of s.riders)if(r.status==='aboard'){aboard++;const dd=d(s.ends[r.end],r.to);nearest=Math.min(nearest,dd);second+=dd;}
 else if(r.status==='waiting')for(const p of s.ends)if((p[0]+p[1]-r.from[0]-r.from[1])%2===0)waiting=Math.min(waiting,d(p,r.from));
 return s.delivered*900+aboard*110-(aboard?nearest:waiting===Infinity?0:waiting)*10-second;});
 let val=Float64Array.from(util);for(let p=0;p<3;p++){let next=new Float64Array(val.length);for(let i=0;i<val.length;i++)next[i]=g.adj[i].length?.98*Math.max(...g.adj[i].map(e=>val[e.j]))+.02*util[i]:util[i];val=next;}
 const rng=rngOf(seed);let won=0;for(let r=0;r<count;r++){let cnt=new Uint16Array(g.states.length),i=0,free=-1;
  for(let t=0;t<40&&!g.states[i].won;t++){let es=choose(g,i,free,1),scores=es.map(e=>val[e.j]-Math.min(16,cnt[e.j])*100),hi=Math.max(...scores);cnt[i]++;let opts=es.filter((_,k)=>scores[k]===hi);if(!opts.length)break;const e=opts[Math.floor(rng()*opts.length)];i=e.j;free=e.free;}
  if(g.states[i].won)won++;
 }
 return won/count;
}
// After four introductory turns, three riders begin competing for two seats.
// Retain early geometry where possible. New footprint 8 lets the player
// commit to an early either/or pickup. Later level 10 is a two-fare rest beat.
const specs=[
 [6,2,7,.90,{}],[7,2,8,.75,{}],
 [8,3,9,.70,{shape:'F/F/3/3',initial:1,pickup:true}],
 [9,3,10,.70,{initial:1}],[10,2,8,.88,{initial:2}],
 [11,3,11,.65,{}],[12,3,12,.73,{shape:'3/3/F/C/C'}],[13,3,12,.60,{}],
 [14,3,12,.55,{}],[15,3,11,.60,{}],[16,3,13,.48,{}],
 [17,3,13,.48,{}],[18,4,15,.42,{}]
];
const roofShapes=new Set(campaign.map(l=>contentFacts(l,E,makeGraph(l,E)).geometricFingerprint));
const only=+process.argv[2]||0,results=[];
for(const [num,n,goal,target,config] of specs){
 if(only&&only!==num)continue;
 const old=campaign[num-1],rows=config.shape?.split('/').map(x=>parseInt(x,16));
 const w=rows?Math.max(...rows.map(x=>Math.floor(Math.log2(x))+1)):old.w,h=rows?rows.length:old.h;
 const ids=rows?rows.flatMap((m,y)=>Array.from({length:w},(_,x)=>m&(1<<x)?y*w+x:null).filter(x=>x!==null)):old.anchors.map(a=>a.y*w+a.x);
 const anchors=ids.map(k=>({x:k%w,y:Math.floor(k/w)})),xy=k=>[k%w,Math.floor(k/w)];
 const template={...old,w,h,anchors,originalRoute:null};if(rows&&roofShapes.has(contentFacts(template,E,{}).geometricFingerprint))throw Error('Repeated board '+num);
 const col=k=>(k%w+Math.floor(k/w))&1,dist=(a,b)=>Math.abs(a%w-b%w)+Math.abs(Math.floor(a/w)-Math.floor(b/w)),
 rng=rngOf(num*0x12541),pick=a=>a[Math.floor(rng()*a.length)],resultsHere=[],seen=new Set;
 let graphs=0,probChecks=0;
 for(let a=0;a<1400;a++){
  let first=pick(ids.filter(x=>ids.filter(y=>dist(x,y)===1).length>=2)),start=[first,pick(ids.filter(y=>dist(first,y)===1))],tickets=[],used=new Set();
  const inc=config.initial??(a%3===0?0:1);
  for(let j=0;j<n;j++){
   const avail=ids.filter(k=>!used.has(k)&&!start.includes(k)),f=j<inc?start[j]:pick(avail);
   if(f==null)break;
   const dest=avail.filter(k=>k!==f&&col(k)===col(f));
   const g=pick(dest);if(g==null)break;used.add(f);used.add(g);tickets.push({id:'r'+j,symbol:j,from:xy(f),to:xy(g)});
  }
  if(tickets.length!==n)continue;
  const l={...template,start:start.map(xy),riders:tickets};
  const sig=JSON.stringify([start,tickets.map(t=>[t.from,t.to])]);if(seen.has(sig))continue;seen.add(sig);
  let g;try{g=makeGraph(l,E,10000);}catch{continue;}graphs++;
  const par=g.dist[0];if(par<goal-2||par>goal+2||g.dist.some(d=>d<0)||g.adj[0].length<2)continue;
  const metric=decisive(g);if(!metric.duo||metric.meaningful<(num>=8?3:2)||metric.first>2||(config.pickup&&metric.missedPickup===0))continue;
  if(num>=8&&num!==10&&metric.critical.length===0)continue;
  const co=greedy40(g),fact=graphFacts(g);probChecks++;if(co>target+.16||co<target-.20)continue;
  const plan=plannerEstimate(g);if(plan<.76)continue;
  const score=-Math.abs(target-co)*12-Math.abs(par-goal)*1.3+Math.min(4,metric.critical.length)*1.2+Math.min(4,metric.meaningful)*.3+metric.missedPickup*.6+plan*3+(fact.forcedShare<.15?.5:0);
  resultsHere.push({number:num,score,co,plan,par,states:g.states.length,metric,fact,level:{...l,par,solution:solve(l).moves}});
 }
 resultsHere.sort((a,b)=>b.score-a.score);console.log(num,'graphs',graphs,'probs',probChecks,'survivors',resultsHere.length,...resultsHere.slice(0,3).map(x=>({C:x.co,D:x.plan,par:x.par,critical:x.metric.critical,first:x.metric.first,meaningful:x.metric.meaningful,score:x.score})));
 results.push(...resultsHere.slice(0,8));
}
fs.writeFileSync('evidence/sunpier-workshop'+(only?'-'+only:'')+'.json',JSON.stringify(results,null,2));
