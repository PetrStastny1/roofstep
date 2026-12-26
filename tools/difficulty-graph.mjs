// Development only. Exact reachable directed graph and a reverse, multi-source
// distance proof. There are no random walks in this proof. Move count itself is
// irrelevant except to phase; immutable ends retain their checkerboard parity.
export function makeGraph(level,engine,cap=300000){
 const {createState,stateKey,legalMoves,applyMove}=engine;
 const states=[createState(level)], ids=new Map([[stateKey(states[0]),0]]), adj=[],back=[[]];
 for(let i=0;i<states.length;i++){
  const s=states[i],next=[];
  for(const m of legalMoves(s)){const n=applyMove(s,m),k=stateKey(n);let j=ids.get(k);
   if(j===undefined){if(states.length>=cap)throw Error(level.id+': graph cap ('+cap+'); NOT a dead-state proof');j=states.length;states.push(n);ids.set(k,j);back.push([]);}
   next.push({j,m,land:m.target[0]+m.target[1]*level.w,free:s.ends[m.end][0]+s.ends[m.end][1]*level.w});back[j].push(i);
  }
  adj.push(next);
 }
 const dist=new Int32Array(states.length).fill(-1),q=[];
 for(let j=0;j<states.length;j++)if(states[j].won){dist[j]=0;q.push(j);}
 for(let k=0;k<q.length;k++)for(const p of back[q[k]])if(dist[p]<0){dist[p]=dist[q[k]]+1;q.push(p);}
 return {states,adj,dist,level};
}
export function graphFacts(g){
 const {states,adj,dist}=g,path=[],targets=[];let i=0,meaningfulOnOptimal=0,branchOnOptimal=0,forcedOnOptimal=0,meaningfulForwardOnOptimal=0,forwardForksOnOptimal=0,lastVacated=-1;
 const classify=edges=>{const d=edges.map(e=>dist[e.j]);return d.length>1&&d.some(n=>n!==d[0]);};
 let deadWithMoves=0,dead=0,forced=0,open=0,decisions=0,trapEdges=0,edgesCount=0;
 for(let j=0;j<states.length;j++){
  const edges=adj[j];if(dist[j]<0){dead++;if(edges.length)deadWithMoves++;}
  if(!states[j].won){open++;if(edges.length===1)forced++;if(classify(edges))decisions++;}
  edgesCount+=edges.length;
  if(dist[j]>=0)for(const e of edges)if(dist[e.j]<0)trapEdges++;
 }
 while(dist[i]>0){const edges=adj[i],e=edges.find(e=>dist[e.j]===dist[i]-1);
  if(classify(edges))meaningfulOnOptimal++;if(edges.length>1)branchOnOptimal++;if(edges.length===1)forcedOnOptimal++;
  const forward=edges.filter(x=>x.land!==lastVacated);
  if(forward.length>1){forwardForksOnOptimal++;
   const outcomes=new Set(forward.map(x=>dist[x.j]+'|'+states[x.j].riders.map(r=>r.status+':'+r.end).join(',')+'|'+states[x.j].switches.join(',')));
   if(outcomes.size>1)meaningfulForwardOnOptimal++;
  }
  path.push(e.m);targets.push(e.m.target);lastVacated=e.free;i=e.j;
 }
 return {reachable:states.length,reachableNonTerminal:open,dead,deadWithMoves,trapEdges,
  distance:dist[0],meaningfulDecisionStates:decisions,meaningfulOnOptimal,meaningfulForwardOnOptimal,forwardForksOnOptimal,branchOnOptimal,forcedOnOptimal,
  forcedShare:open?forced/open:0,meanChoices:open?edgesCount/open:0,solution:targets};
}
