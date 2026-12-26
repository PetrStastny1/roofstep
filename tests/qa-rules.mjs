import assert from 'node:assert/strict';
import * as E from '../src/engine.mjs';
import * as L from '../src/levels.mjs';
// Independent oracle. Separate integer-cell state space, action model and queue,
// not a replay of E.legalMoves. A shortest path is obtained by uniform BFS.
const pstr=p=>p.join(','), distance=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);
function oracle(l,max=350000){
 const ix=p=>p[0]+l.w*p[1], nodes=new Map(l.anchors.map(a=>[ix([a.x,a.y]),a])), tickets=l.riders.map(r=>[ix(r.from),ix(r.to)]), switches=[...new Set(l.anchors.map(a=>a.switch).filter(Boolean))], phase=l.anchors.some(a=>a.phase!=null);
 const service=(ab,rs)=>{rs=rs.map((v,i)=>v>=0&&v<2&&ab[v]===tickets[i][1]?2:v);let cap=2-rs.filter(r=>r===0||r===1).length;for(let i=0;i<rs.length&&cap;i++) if(rs[i]===-1&&ab.includes(tickets[i][0])){rs[i]=ab.indexOf(tickets[i][0]); cap--}return rs};
 let ab=l.start.map(ix),rs=service(ab,tickets.map(()=>-1)),ring=[[ab,rs,0,0]],at=0;
 const key=(a,r,t,m)=>[...a,...r,t,phase?m%2:0].join(':');const seen=new Set([key(ab,rs,0,0)]);
 while(at<ring.length){let [a,r,t,m]=ring[at];ring[at++]=null;if(r.every(v=>v===2))return m;for(let e=0;e<2;e++){let i=a[1-e],j=a[e];let x=i%l.w,y=Math.floor(i/l.w),jx=j%l.w,jy=Math.floor(j/l.w);
 for(const [dx,dy,dir] of [[0,1,'S'],[1,0,'E'],[0,-1,'N'],[-1,0,'W']]){if((jx-x)*dx+(jy-y)*dy||x+dx<0||x+dx>=l.w||y+dy<0||y+dy>=l.h)continue; const k=ix([x+dx,y+dy]),h=nodes.get(k);if(!h||(h.oneWay&&h.oneWay!==dir)||(h.gate!=null&&h.gate>r.filter(v=>v===2).length)||(h.phase!=null&&h.phase!==m%2)||(h.needs&&!(t&(1<<switches.indexOf(h.needs)))))continue;
 let next=[...a];next[e]=k;const n=service(next,r);const st=h.switch?t|(1<<switches.indexOf(h.switch)):t,hash=key(next,n,st,m+1);if(!seen.has(hash)){seen.add(hash);ring.push([next,n,st,m+1]);} }}if(seen.size>max)throw Error('Oracle cap '+l.id); }return -1;
}
const rule=(obj={})=>({id:'fixture',district:0,w:3,h:3,anchors:Array.from({length:9},(_,i)=>({x:i%3,y:Math.floor(i/3)})),start:[[0,1],[1,1]],riders:[{id:'p',from:[0,1],to:[1,0],symbol:0}],...obj});
function fixtures(){
 const l=rule(), s=E.createState(l), snap=JSON.stringify(s);
 assert.equal(E.legalMoves(s).length,4);for(const move of [null,{}, {end:2,pivot:[1,1],target:[1,0]}, {end:0,pivot:[1,1],target:[2,1]}, {end:0,pivot:[0,1],target:[1,0]}])assert.equal(E.applyMove(s,move),s,'invalid must not change state');
 assert.equal(E.solve(l).moves.length,1);assert.equal(oracle(l),1);
 for(const [attr,v,n] of [['oneWay','S',3],['oneWay','N',4],['gate',1,3],['phase',1,3],['phase',0,4],['needs','A',3],['gate',0,4]]){const q=rule();q.anchors.find(a=>a.x===1&&a.y===0)[attr]=v;assert.equal(E.legalMoves(E.createState(q)).length,n,attr+' '+v)}
 const z=rule({riders:[{id:1,from:[0,1],to:[2,1]},{id:2,from:[0,1],to:[1,0]},{id:3,from:[1,1],to:[1,2]}]});z.anchors.find(a=>a.x==1&&a.y==0).switch='A';
 const a=E.createState(z);assert.deepEqual(a.riders.map(r=>r.end),[0,0,null]);const b=E.applyMove(a,E.legalMoves(a).find(m=>pstr(m.target)==='1,0'));assert.deepEqual(b.riders.map(r=>r.status),['aboard','done','aboard']);assert.equal(b.riders[2].end,1);assert.deepEqual(b.switches,['A']);
 assert.equal(JSON.stringify(s),snap);const par=JSON.parse(JSON.stringify(s));par.level=s.level;par.moves++;assert.equal(E.stateKey(s),E.stateKey(par));
 const floor=rule();floor.anchors[0].phase=1;const g=E.createState(floor);assert.notEqual(E.stateKey(g),E.stateKey({...g,moves:1}));
 const sealed=rule({anchors:[{x:0,y:1},{x:1,y:1},{x:1,y:0,needs:'A'}]});assert.equal(E.solve(sealed).solvable,false);assert.equal(oracle(sealed),-1);
}
function levelTest(l,doOracle=true){
 assert.ok(l.title.en&&l.title.cs);assert.ok((new Set(l.anchors.map(a=>pstr([a.x,a.y])))).size===l.anchors.length);const cells=new Set(l.anchors.map(a=>pstr([a.x,a.y])));for(const r of l.riders){assert.ok(cells.has(pstr(r.from))&&cells.has(pstr(r.to)));assert.notEqual(pstr(r.from),pstr(r.to))}for(const p of l.start)assert.ok(cells.has(pstr(p)));assert.equal(distance(...l.start),1);
 const result=E.solve(l,{maxStates:350000});assert.ok(result.solvable&&result.optimal,l.id+' solver');assert.equal(result.moves.length,l.par,l.id+' par');
 if(doOracle)assert.equal(oracle(l),l.par,l.id+' independent optimum');let s=E.createState(l);
 for(const m of result.moves){const old=JSON.stringify(s),n=E.applyMove(s,m);assert.notEqual(s,n,l.id);assert.equal(JSON.stringify(s),old);assert.equal(n.moves,s.moves+1);assert.equal(distance(...n.ends),1);assert.deepEqual(n.ends[1-m.end],s.ends[1-m.end]);assert.equal(n.riders.length,l.riders.length);assert.equal(n.delivered,n.riders.filter(r=>r.status==='done').length);assert.ok(n.riders.filter(r=>r.status==='aboard').length<=2);for(let i=0;i<s.riders.length;i++){const o=s.riders[i],r=n.riders[i];if(o.status==='done')assert.equal(r.status,'done');if(o.status==='aboard'&&r.status==='done')assert.deepEqual(n.ends[o.end],r.to);if(r.status==='aboard')assert.ok(r.end===0||r.end===1);}s=n;}
 assert.ok(s.won);assert.equal(s.delivered,l.riders.length);assert.equal(E.legalMoves(s).length,0);return {id:l.id,par:l.par,visited:result.visited};
}
fixtures();console.log('Independent synthetic rule suite PASS.');
let start=performance.now();const records=L.campaign.map(l=>levelTest(l));console.log('Campaign count='+records.length+'; both BFS solvers and replay PASS; par range='+Math.min(...records.map(l=>l.par))+'..'+Math.max(...records.map(l=>l.par))+'; measured '+Math.round(performance.now()-start)+'ms');
if(!process.argv.includes('--initial')){
 assert.equal(L.campaign.length,60);assert.equal(new Set(L.campaign.map(l=>l.id)).size,60);for(let i=0;i<6;i++)assert.equal(L.campaign.filter(l=>l.district===i).length,10);
 let samples=0;for(const mode of ['daily','endless'])for(let i=0;i<12;i++){
 let n=mode==='daily'?0:i*3;const l=L.generateLevel(mode,1000+i*15,n),copy=L.generateLevel(mode,1000+i*15,n);assert.deepEqual(l,copy,mode+' same-seed drift');levelTest(l);samples++;
 }console.log(samples+' generated challenges independently solved, deterministic, replayed.');
}
if(process.argv.includes('--extended')){
 let n=0,parMax=0;for(let day=0;day<365;day++){const seed=new Date(Date.UTC(2027,0,1+day)).toISOString().slice(0,10),l=L.generateLevel('daily',seed);assert.deepEqual(l,L.generateLevel('daily',seed));levelTest(l);n++;parMax=Math.max(parMax,l.par)}
 for(const seed of ['night','shift','canal'])for(let i=0;i<60;i++){let l=L.generateLevel('endless',seed,i);assert.deepEqual(l,L.generateLevel('endless',seed,i));levelTest(l);n++;parMax=Math.max(parMax,l.par)}
 console.log('Extended PASS: '+n+' additional scenarios; every UTC date of 2027 (365) and three 60-stop Endless runs (180). Exact par, deterministic output and solution replay. Highest observed par '+parMax+'.');
}
