// Roofstep rulebook. Coordinates are integral; the ends retain identity during every swing.
const meta = new WeakMap();
const pos = p => p[0] + ',' + p[1];
const eq = (a,b) => Array.isArray(a) && Array.isArray(b) && a[0]===b[0] && a[1]===b[1];
function board(level){
 let b=meta.get(level);
 if(!b){b={at:new Map(level.anchors.map(a=>[a.x+','+a.y,a])),phase:level.anchors.some(a=>a.phase!=null)};meta.set(level,b);}
 return b;
}
function service(s){
 let delivered=0, aboard=0;
 const riders=s.riders.map(r=>{
   if(r.status==='aboard'&&eq(s.ends[r.end],r.to))r={...r,status:'done',end:null};
   if(r.status==='done') delivered++; else if(r.status==='aboard') aboard++;
   return r;
 });
 for(let i=0;i<riders.length&&aboard<2;i++){
   const r=riders[i];if(r.status!=='waiting')continue;
   const e=s.ends.findIndex(p=>eq(p,r.from));if(e>=0){riders[i]={...r,status:'aboard',end:e};aboard++;}
 }
 return {...s,riders,delivered,won:delivered===riders.length};
}
export function createState(level){
 return service({level,ends:level.start.map(p=>[p[0],p[1]]),riders:level.riders.map(r=>({...r,status:'waiting',end:null})),moves:0,switches:[],delivered:0,won:false});
}
export function legalMoves(s){
 if(s.won)return [];
 const b=board(s.level), options=[];
 for(let end=0;end<2;end++){
   const cur=s.ends[end], pivot=s.ends[1-end], dx=cur[0]-pivot[0],dy=cur[1]-pivot[1];
   for(const sign of [-1,1]){
     const vx=-dy*sign,vy=dx*sign,target=[pivot[0]+vx,pivot[1]+vy], a=b.at.get(pos(target));
     if(!a || (a.gate!=null&&s.delivered<a.gate) || (a.phase!=null&&s.moves%2!==a.phase) || (a.needs&&!s.switches.includes(a.needs)) || (a.unless&&s.switches.includes(a.unless)))continue;
     if(a.oneWay && a.oneWay !== (vx===1?'E':vx===-1?'W':vy===1?'S':'N'))continue;
     options.push({end,pivot,target});
   }
 }
 return options;
}
function step(s,m){
 const ends=s.ends.slice();ends[m.end]=[...m.target];const a=board(s.level).at.get(pos(m.target));
 let switches=s.switches;
 if(a.switch&&!switches.includes(a.switch))switches=[...switches,a.switch].sort();
 if(a.toggle)switches=switches.includes(a.toggle)?switches.filter(k=>k!==a.toggle):[...switches,a.toggle].sort();
 return service({...s,ends,moves:s.moves+1,switches});
}
export function applyMove(s,m){
 if(!m)return s; const found=legalMoves(s).find(t=>m.end===t.end&&eq(m.target,t.target)&&eq(m.pivot,t.pivot));return found?step(s,found):s;
}
export function stateKey(s){
 const b=board(s.level);return pos(s.ends[0])+';'+pos(s.ends[1])+';'+s.riders.map(r=>r.status==='done'?'D':r.status==='waiting'?'W':r.end).join('')+';'+JSON.stringify(s.switches)+';'+(b.phase?s.moves%2:'');
}
// BFS packs queue ancestry separately and releases each expanded state to bound memory.
// "optimal" means solved at the first possible depth, never an estimate from a cutoff.
function* search(level,{maxStates=180000,startState=null}={}){
 const init=startState||createState(level);
 if(init.won)return {solvable:true,moves:[],visited:1,optimal:true};
 const queue=[init], prev=[-1], via=[null],seen=new Set([stateKey(init)]);
 for(let head=0;head<queue.length;head++){
   if(head>0 && head%128===0)yield head;
   const s=queue[head];queue[head]=null;
   for(const m of legalMoves(s)){
     const n=step(s,m),k=stateKey(n);if(seen.has(k))continue;
     if(seen.size>=maxStates)return {solvable:false,moves:[],visited:seen.size,optimal:false,reason:'limit'};
     seen.add(k);
     if(n.won){
       const moves=[m];for(let i=head;prev[i]>=0;i=prev[i])moves.push(via[i]);
       return {solvable:true,moves:moves.reverse(),visited:seen.size,optimal:true};
     }
     queue.push(n);prev.push(head);via.push(m);
   }
 }
 return {solvable:false,moves:[],visited:seen.size,optimal:false,reason:'unreachable'};
}

export function solve(level,options={}){
 const it=search(level,options);let p; do{p=it.next();}while(!p.done);return p.value;
}
export async function solveAsync(level,options={}){
 const it=search(level,options);let p;
 do{
   if(options.cancel?.())return {solvable:false,moves:[],visited:0,optimal:false,reason:'cancelled'};
   const stop=globalThis.performance.now()+7;
   do{p=it.next();}while(!p.done&&globalThis.performance.now()<stop);
   if(!p.done)await new Promise(r=>setTimeout(r,0));
 }while(!p.done);return p.value;
}

// A limit or cancellation is never evidence of a trap. The memo stores only
// completed proofs, not tasks: cancellation in one view cannot poison another.
const verdicts=new WeakMap();
function witness(s,path,memo){
 memo.set(stateKey(s),'winning');
 for(const m of path){const n=applyMove(s,m);if(n===s)return;s=n;memo.set(stateKey(s),'winning');}
}
export async function classifyPosition(s,options={}){
 if(options.cancel?.())return 'unknown';
 if(s.won)return 'winning';
 let memo=verdicts.get(s.level);
 if(!memo){memo=new Map;verdicts.set(s.level,memo);
  // Only accept a data-file witness if it legally reaches a terminal win.
  if(Array.isArray(s.level.solution)){
   let n=createState(s.level);for(const m of s.level.solution)n=applyMove(n,m);
   if(n.won)witness(createState(s.level),s.level.solution,memo);
  }
 }
 const k=stateKey(s);
 if(memo.has(k))return memo.get(k);
 const r=await solveAsync(s.level,{...options,startState:s});
 if(r.solvable){witness(s,r.moves,memo);return 'winning';}
 if(r.reason==='unreachable'){memo.set(k,'dead');return 'dead';}
 return 'unknown';
}
