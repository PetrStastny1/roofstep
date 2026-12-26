// Rebuild the fixed campaign from authored footprints and task briefs.
// Designer-guided search chooses ticket endpoints within those literal constraints;
// all accepted contracts have an exact replayable proof and significant fittings.
import fs from 'node:fs';
import {briefs} from './levels-v2-briefs.mjs';
import {campaign as legacy} from './difficulty-baseline/levels.mjs';
import * as E from '../src/engine.mjs';
import {makeGraph} from './difficulty-graph.mjs';
import {contentFacts} from './difficulty-content.mjs';
const {solve,createState,applyMove,legalMoves,stateKey}=E;
function safeActive(candidate){let g;try{g=makeGraph(candidate,E,16000)}catch{return false}if(g.dist.some(v=>v<0))return false;return Object.values(contentFacts(candidate,E,g).mechanicEffects).every(f=>f.statesWithAlternativeBlocked>0);}
const review=new Set([48,50,63,71,76,77,79,88,89,93,95,98]);
const arg=process.argv.slice(2),slice=arg.includes('--slice'),partial=arg.find(x=>x.startsWith('--index='));
const sliceIds=[0,2,4,11,22,32,36,47,62,73,91,107],upper=args=>args;
const root=new URL('../',import.meta.url),file=p=>new URL(p,root);
// Copy all original v1 IDs onto a monotonic v2 frontier, pinning exact preserved geometry.
const reverseLegacy=new Map();for(let wi=0;wi<briefs.length;wi++){const world=briefs[wi],pins=[[-1,-1]];for(let j=0;j<world.length;j++){let v=world[j].shape;if(v.startsWith('old'))pins.push([+v.slice(3)-wi*10-1,j]);}pins.push([10,world.length]);for(let p=1;p<pins.length;p++){const [a,x]=pins[p-1],[b,y]=pins[p];if(b<=a||y-x<b-a)throw Error('Legacy order conflict');for(let k=a+1;k<=Math.min(9,b);k++){let slot=Math.round(x+(y-x)*(k-a)/(b-a));reverseLegacy.set(wi*10+k,wi*world.length+slot);}}}
const oldByNew=new Map([...reverseLegacy].map(([a,b])=>[b,a]));
function rngOf(v){return()=>{let t=v+=0x6d2b79f5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
// The premiere version's final shutter and vane never actually blocked an
// alternative. Refit the same city and four journeys with a purposeful
// shutter and vane. The whole reachable graph must remain recoverable.
function finale(old,common){
 const base=old.anchors.map(({gate,oneWay,...a})=>a),rank=[];const key=(p)=>p.join(',');
 const starts=new Set(old.start.map(key));for(const ga of base)for(const va of base){
 if(ga===va||ga.needs||ga.switch||va.needs||va.switch||starts.has(key([ga.x,ga.y]))||starts.has(key([va.x,va.y])))continue;
 const adj=base.filter(a=>Math.abs(a.x-va.x)+Math.abs(a.y-va.y)===1);if(adj.length<3)continue;
 for(const a of adj){const x=va.x-a.x,y=va.y-a.y,dir=x===1?'E':x===-1?'W':y===1?'S':'N';
 const l={...old,...common,originalRoute:null,anchors:base.map(a=>a===ga?{...a,gate:1}:a===va?{...a,oneWay:dir}:{...a})};const p=solve(l,{maxStates:8000});if(!p.solvable||p.moves.length<18||p.moves.length>25)continue;const touched=new Set(p.moves.map(m=>key(m.target)));if(l.anchors.some(a=>Object.keys(a).length>2&&!touched.has(key([a.x,a.y]))))continue;
 const level={...l,par:p.moves.length,parType:'optimal',solution:p.moves};rank.push([Math.abs(p.moves.length-21),level]);}}
 rank.sort((a,b)=>a[0]-b[0]);for(const [,l] of rank)if(safeActive(l))return l;throw Error('No safe full-combination finale');
}
// Two compact legacy footprints had >94% chance of clearing by uniform
// taps in the comparison. Replace their fare schedules, not their geometry.
// Select for a non-equivalent fork, real dual occupancy and (market) a possible
// over-capacity pickup. Random-walk success is recorded externally, not scored.
function reTicket(old,common,num){
 const count=num===8?2:3,goal=num===8?8:9,ids=old.anchors.map(a=>a.y*old.w+a.x),xy=k=>[k%old.w,Math.floor(k/old.w)],col=k=>(k%old.w+Math.floor(k/old.w))%2,dist=(a,b)=>Math.abs(a%old.w-b%old.w)+Math.abs(Math.floor(a/old.w)-Math.floor(b/old.w)),rng=rngOf(num*9817),pick=a=>a[Math.floor(rng()*a.length)],same=(x,y)=>x[0]===y[0]&&x[1]===y[1];let best=null,bscore=-1e6;
 for(let t=0;t<600;t++){let base0=pick(ids),start=[base0,pick(ids.filter(k=>dist(k,base0)===1))],used=new Set,rs=[];
 for(let j=0;j<count;j++){let available=ids.filter(k=>!used.has(k)&&!start.includes(k)),f=j===0?start[0]:pick(available);if(f==null)break;let g=pick(available.filter(k=>k!==f&&col(k)===col(f)));if(g==null)break;used.add(f);used.add(g);rs.push({id:'r'+j,symbol:j,from:xy(f),to:xy(g)});}if(rs.length<count)continue;
 const l={...old,...common,originalRoute:null,riders:rs,start:start.map(xy)};const g=makeGraph(l,E,3000),par=g.dist[0];if(par<goal-1||par>goal+3||g.dist.some(d=>d<0))continue;
 let id=0,free=-1,forward=0,boards=0,over=false,co=false,bothAtOnce=false,steps=[];while(g.dist[id]>0){let s=g.states[id],next=g.adj[id],good=next.find(e=>g.dist[e.j]===g.dist[id]-1),nonreverse=next.filter(e=>e.land!==free),split=new Set(nonreverse.map(e=>g.dist[e.j]));if(split.size>1)forward++;let end=s.riders.filter(r=>r.status==='aboard');if(end.length===2){co=true;if(end[0].end!==end[1].end)bothAtOnce=true;}steps.push(good.m);free=good.free;id=good.j;}
 over=g.states.some(s=>s.riders.filter(r=>r.status==='aboard').length===2&&s.riders.some(r=>r.status==='waiting'&&s.ends.some(p=>same(p,r.from))));if(!co||num===19&&!over||forward<2)continue;let value=forward*1.35-Math.abs(par-goal)*1.5+(bothAtOnce?2:0)+Math.min(3,g.adj[0].length);if(value>bscore){bscore=value;best={...l,par,solution:steps,parType:'optimal'};}}
 if(!best)throw Error('No safe contrasting assignment '+num);return best;
}
function mk(spec,idx){
 let {shape,rule,n,goal}=spec,world=Math.floor(idx/18),num=idx+1;let title={en:spec.en,cs:spec.cs},brief={en:spec.idea,cs:spec.ukol},id=oldByNew.has(idx)?'route-'+String(oldByNew.get(idx)+1).padStart(2,'0'):'atlas-'+(world+1)+'-'+String(idx%18+1).padStart(2,'0');
 let common={id,district:world,number:num,worldNumber:idx%18+1,title,brief,designProblem:brief,focus:rule};
 if(shape.startsWith('old')){const old=legacy[+shape.slice(3)-1];if(old.id==='route-60')return finale(old,common);if(old.id==='route-07'||old.id==='route-11')return reTicket(old,common,num);return {...old,...common,originalRoute:old.id};}
 const rows=shape.split('/').map(x=>parseInt(x,16)),w=Math.max(...rows.map(x=>Math.floor(Math.log2(x))+1)),h=rows.length,xy=k=>[k%w,Math.floor(k/w)],colour=k=>(k%w+Math.floor(k/w))&1,dist=(a,b)=>Math.abs(a%w-b%w)+Math.abs(Math.floor(a/w)-Math.floor(b/w)),ids=rows.flatMap((m,y)=>Array.from({length:w},(_,x)=>m&(1<<x)?y*w+x:null).filter(x=>x!==null)),adj=k=>ids.filter(t=>dist(k,t)===1);
 const rng=rngOf(700003+idx*8147),pick=a=>a[Math.floor(rng()*a.length)],shuffle=a=>a.map(v=>[rng(),v]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 const gate=rule.includes('gate'),key=rule.includes('key'),phase=rule.includes('phase'),vane=rule.includes('vane')||rule.startsWith('v'),tog=rule.includes('toggle')||rule==='polarity';
 let best=null,score=-Infinity;
 for(let attempt=0;attempt<350;attempt++){
   let rs=shuffle(ids),a0=pick(rs.filter(k=>adj(k).length>=2)),a1=pick(adj(a0)),start=[a0,a1];let used=new Set,startActive=rule==='pair'||(idx%5===3&&n>1)?2:idx%4===0?0:1,fares=[];
   for(let j=0;j<n;j++){
    const avail=ids.filter(k=>!used.has(k)&&!start.includes(k));let f=j<startActive?start[j]:pick(avail);
    if(f==null)break;
    let to=shuffle(avail.filter(k=>k!==f&&colour(k)===colour(f)));
    if(!to.length)break;
    if(rule==='relay'&&j>0){const prev=fares[j-1];let near=avail.filter(k=>dist(k,prev[1])===1&&k!==prev[1]);if(near.length){f=pick(near);to=shuffle(avail.filter(k=>k!==f&&colour(k)===colour(f)));}}
    if(!to.length)break;
    if(rule==='split'||rule==='queue'||rule==='fork')to.sort((a,b)=>dist(f,b)-dist(f,a));
    const g=to[0];fares.push([f,g]);used.add(f);used.add(g);
   }
   if(fares.length<n)continue;
   const mods={},set=(k,x)=>Object.assign(mods[k]??={},x),last=fares.at(-1)[1],mid=fares[Math.max(0,n-2)][1];let spare=shuffle(ids.filter(k=>!used.has(k)&&!start.includes(k)));if(spare.length<2&&(key||tog))continue;
   if(gate)set(last,{gate:rule==='gate2'?2:1});
   if(key){let ka=spare.pop();set(ka,{switch:'A'});set(last,{needs:'A'});if(rule==='keys'){let kb=spare.pop();set(kb,{needs:'A',switch:'B'});set(last,{needs:'B'});}}
   if(tog){let sw=spare.pop();set(sw,{toggle:'T'});set(last,{needs:'T'});if(rule==='polarity')set(mid,{unless:'T'});}
   if(phase){let m=key||tog?mid:last;set(m,{phase:attempt&1});if(rule==='phase2')set(mid,{phase:1-(attempt&1)});}
   if(vane){function mark(k){let approach=pick(adj(k)),dx=k%w-approach%w,dy=Math.floor(k/w)-Math.floor(approach/w);set(k,{oneWay:dx===1?'E':dx===-1?'W':dy===1?'S':'N'});}
    mark(rule==='vkey'||rule==='vgate'||rule==='vphase'?mid:last);if(rule==='vane2')mark(mid);}
   const base={...common,w,h,anchors:ids.map(k=>({x:k%w,y:Math.floor(k/w),...mods[k]})),start:start.map(xy),riders:fares.map(([a,b],j)=>({id:'r'+j,symbol:j,from:xy(a),to:xy(b)}))};
   let initial=createState(base),options=legalMoves(initial);if(options.length<(idx===2?3:2))continue;
   const proof=solve(base,{maxStates:7000});if(!proof.solvable)continue;
   const plen=proof.moves.length,lo=Math.max(2,goal-4),hi=goal+5;if(plen<lo||plen>hi)continue;
   let st=initial,duo=false,swCount=0,seen=new Set,pivots=[],choices=0,blocked=false;
   const loose={...base,anchors:base.anchors.map(({x,y})=>({x,y}))};let neutral=createState(loose);
   for(const m of proof.moves){const k=m.target[1]*w+m.target[0];seen.add(k);if(mods[k]?.toggle)swCount++;choices+=legalMoves(st).length-1;if(legalMoves(neutral).length>legalMoves(st).length)blocked=true;
    st=applyMove(st,m);neutral=applyMove(neutral,m);if(st.riders.filter(r=>r.status==='aboard').length>=2)duo=true;pivots.push(m.end);}
   const touched=Object.keys(mods).every(k=>seen.has(+k));if(!touched||Object.keys(mods).length&&!blocked)continue;
   if((rule==='pair'||rule==='queue')&&!duo)continue;
   // For fork lesson both opening moves must not be equally efficient.
   if(idx===2){const ds=options.map(m=>solve(base,{startState:applyMove(initial,m),maxStates:500}).moves.length);if(new Set(ds).size<2)continue;}
   let strict=0;if(Object.keys(mods).length){let p=solve(loose,{maxStates:7000});strict=p.solvable?plen-p.moves.length:0;}
   // Prefer rich forks and actual prerequisite cost, not needless route length.
   let val=-Math.abs(plen-goal)*1.8+Math.min(3,strict)*2 + Math.min(1.7,choices/plen)*2 +(duo?2:0)+(rule==='polarity'&&swCount>=2?4:0)+options.length*.4;
   if(val>score){const candidate={...base,par:plen,parType:'optimal',solution:proof.moves};if(review.has(num)&&!safeActive(candidate))continue;best=candidate;score=val}
   if(best&&attempt>=24&&Math.abs(best.par-goal)<=1&&(Object.keys(mods).length===0||strict>0))break;
 }
 if(!best)throw Error('No conforming contract for '+num+' '+spec.en+' '+rule);
 return best;
}
const specs=briefs.flat(),which=partial?[+partial.split('=')[1]]:slice?sliceIds:specs.map((_,i)=>i),out=[];
for(const i of which){const l=mk(specs[i],i);out.push(l);console.log(l.number,l.title.en,l.par);}
if(partial)process.exit(0);
if(slice){fs.writeFileSync(file('evidence/levels-slice.json'),JSON.stringify(out));console.log('slice consists of 12 full playable level objects');}
else {let short=out.map(l=>{let key=([x,y])=>(y*l.w+x).toString(36),shape=Array.from({length:l.h},(_,y)=>Array.from({length:l.w},(_,x)=>l.anchors.some(a=>a.x===x&&a.y===y)?'#':'.').join('')).join('/'),mods={};for(const {x,y,...rest} of l.anchors)if(Object.keys(rest).length)mods[key([x,y])]=rest;return [l.district,l.id,l.title.en,l.title.cs,l.brief.en,l.brief.cs,l.focus,shape,l.start.map(key).join(''),l.riders.map(r=>key(r.from)+key(r.to)).join(','),mods,l.solution.map(m=>key(m.target)).join(''),l.originalRoute||null]});fs.writeFileSync(file('src/atlas-v2.mjs'),'// Authored and solver-certified. Generated by tools/levels-v2-build.mjs.\nexport const atlasRows=[\n'+short.map(t=>JSON.stringify(t)).join(',\n')+'\n];\n');fs.writeFileSync(file('evidence/levels-solutions.json'),JSON.stringify(out.map(l=>({id:l.id,number:l.number,world:l.district+1,title:l.title,designProblem:l.brief,focus:l.focus,optimal:l.par,targets:l.solution.map(m=>m.target)})),null,2));}
