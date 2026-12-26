/** Independently recompute no-plan bot statistics over first district from real
 * engine transitions; no graph-policy cache or reference solution used by bots.
 * Immutable position graph reverse proof and independent shortest-path oracle
 * separately check every current campaign board. */
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {pathToFileURL,fileURLToPath} from 'node:url';import {oracle} from './qa-v2-oracle.mjs';import {makeGraph,graphFacts} from '../tools/difficulty-graph.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),ev=path.join(root,'evidence/qa-v21');fs.mkdirSync(ev,{recursive:true});
const old=process.argv.includes('--old'),R=old?path.resolve(root,'../roofstep-v2'):root,tag=old?'before':'after',E=await import(pathToFileURL(path.join(R,'src/engine.mjs'))),{campaign}=await import(pathToFileURL(path.join(R,'src/levels.mjs')));
function seeded(n,k,t){let x=0x5e37179d;for(const z of [n,k,t])x=Math.imul(x^z,0x45d9f3b)>>>0;x||=1;return()=>{let z=x+=0x6d2b79f5;z=Math.imul(z^z>>>15,z|1);z^=z+Math.imul(z^z>>>7,z|61);return((z^z>>>14)>>>0)/4294967296}}
function run(l,n,k,t){
 let s=E.createState(l),rng=seeded(n,k,t),last=null;
 for(let i=0;i<40&&!s.won;i++){
  let moves=E.legalMoves(s);if(!moves.length)return false;
  if(k>0&&moves.length>1){let f=moves.filter(m=>!last||m.target[0]!==last[0]||m.target[1]!==last[1]);if(f.length)moves=f;}
  let options=moves.map(m=>({m,state:E.applyMove(s,m)}));
  if(k===2&&options.length>1){for(const o of options){o.score=o.state.delivered>s.delivered?2:o.state.riders.some((r,i)=>r.status==='aboard'&&s.riders[i].status==='waiting')?1:0;}const hi=Math.max(...options.map(o=>o.score));options=options.filter(o=>o.score===hi);}
  const c=options[Math.floor(rng()*options.length)];last=s.ends[c.m.end];s=c.state;
 }
 return s.won;
}
const rows=[];for(let i=0;i<campaign.length;i++){const l=campaign[i],r=oracle(l);assert.equal(r.solvable,true,l.id);assert.equal(r.moves.length,l.par,l.id);const facts=graphFacts(makeGraph(l,E));assert.equal(facts.distance,l.par,l.id);
 let rates=null;if(i<18){rates=[];for(let k=0;k<3;k++){let wins=0;for(let t=0;t<1000;t++)if(run(l,i+1,k,t))wins++;rates.push(wins/1000)}console.log(i+1,l.id,'par',l.par,'A/B/C',rates.map(x=>Math.round(x*1000)/10),'meaningful',facts.meaningfulForwardOnOptimal); }
 rows.push({number:i+1,id:l.id,title:l.title.en,par:l.par,dead:facts.dead,states:facts.reachable,meaningfulForward:facts.meaningfulForwardOnOptimal,rates});
}
const mean=(a,f)=>a.reduce((s,x)=>s+f(x),0)/a.length,first18=rows.slice(0,18),first7=rows.slice(0,7),after7=rows.slice(7,18),summary={tag,levels:rows.length,parTotal:rows.reduce((s,x)=>s+x.par,0),states:rows.reduce((a,x)=>a+x.states,0),dead:rows.reduce((s,x)=>s+x.dead,0),first18:first18[0].rates.map((_,i)=>mean(first18,r=>r.rates[i])),first7:first7[0].rates.map((_,i)=>mean(first7,r=>r.rates[i])),level8:rows[7],after7:after7[0].rates.map((_,i)=>mean(after7,r=>r.rates[i])),lateMeanPar:mean(after7,r=>r.par),lateMeaningfulOnOptimum:mean(after7,r=>r.meaningfulForward)};fs.writeFileSync(path.join(ev,'difficulty-'+tag+'.json'),JSON.stringify({summary,rows},null,2));console.log(JSON.stringify(summary));assert.equal(summary.dead,0);assert.equal(rows.length,108);
