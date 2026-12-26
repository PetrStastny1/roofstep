// Canonicalize authored challenges modulo translation, rotation, reflection,
// endpoint renaming and equivalent circuit identifiers. A matching fingerprint
// denotes the same rule problem (rider order retained: boarding priority matters).
import {createHash} from 'node:crypto';
const vect={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]};
const compass=(x,y)=>x===1?'E':x===-1?'W':y===1?'S':'N';
const tuples=[(x,y)=>[x,y],(x,y)=>[-y,x],(x,y)=>[-x,-y],(x,y)=>[y,-x],
 (x,y)=>[-x,y],(x,y)=>[y,x],(x,y)=>[x,-y],(x,y)=>[-y,-x]];
function fingerprint(l,geometryOnly){
 const forms=[];
 for(const T of tuples){
  let xy=l.anchors.map(a=>T(a.x,a.y)),minX=Math.min(...xy.map(p=>p[0])),minY=Math.min(...xy.map(p=>p[1]));
  const P=([x,y])=>{let [a,b]=T(x,y);return [a-minX,b-minY];};
  const anchors=l.anchors.map(a=>({...a,p:P([a.x,a.y])})).sort((a,b)=>a.p[1]-b.p[1]||a.p[0]-b.p[0]);
  const channels=new Map(),sym=x=>{if(x==null)return null;if(!channels.has(x))channels.set(x,channels.size);return channels.get(x);};
  const form=anchors.map(a=>geometryOnly?a.p:[a.p,a.gate??null,a.phase??null,a.oneWay?compass(...T(...vect[a.oneWay])):null,sym(a.switch),sym(a.toggle),sym(a.needs),sym(a.unless)]);
  forms.push(JSON.stringify(geometryOnly?form:[form,l.start.map(P).sort(),l.riders.map(r=>[P(r.from),P(r.to)])]));
 }
 forms.sort();return createHash('sha256').update(forms[0]).digest('hex').slice(0,20);
}
export function contentFacts(l,engine,g){
 const groups={shutter:['gate'],vane:['oneWay'],beat:['phase'],electric:['needs','switch','toggle','unless']},result={};
 for(const [name,props] of Object.entries(groups)){
  if(!l.anchors.some(a=>props.some(k=>a[k]!=null)))continue;
  const alt={...l,anchors:l.anchors.map(a=>Object.fromEntries(Object.entries(a).filter(([k])=>!props.includes(k))))};
  const r=engine.solve(alt,{maxStates:80000});
  let blocked=0;for(let i=0;i<g.states.length;i++){
    const s=g.states[i];if(s.won)continue;
    const legal=new Set(g.adj[i].map(e=>e.m.target.join('/')));
    if(engine.legalMoves({...s,level:alt}).some(m=>!legal.has(m.target.join('/'))))blocked++;
  }
  result[name]={statesWithAlternativeBlocked:blocked,relaxedPar:r.solvable?r.moves.length:null,relaxedReason:r.reason||null,extraOptimalMoves:r.solvable?l.par-r.moves.length:null};
 }
 return {geometricFingerprint:fingerprint(l,true),puzzleFingerprint:fingerprint(l,false),mechanicEffects:result};
}
