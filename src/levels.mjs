import {solve} from "./engine.mjs";
import {atlasRows} from "./atlas-v2.mjs";
import {sunpierRevisions} from "./sunpier-v21.mjs";
/** Fixed, bilingual contract atlas. The manuscript stores target sequences
 * in base 36 (largest grid <36 cells); the moving pin follows cell parity.
 * All campaign pars are certified offline; no solver runs at game start. */
export const districts=[
 ['Sunpier','Sluneční molo','Light the beacon above a bright seaside delivery line.','Rozsviťte maják nad pobřežní kurýrní linkou.','The Breakwater Beacon','Maják na vlnolamu'],
 ['Old Town','Staré město','Work both seats around the bell courts and market queues.','Využijte obě místa v okolí zvonic a tržišť.','The Guild Bells','Cechovní zvony'],
 ['Iron Foundry','Železná slévárna','Deliver to open furnace gates; collect keys to release latches.','Zásilkami otevřete brány pecí a klíči uvolněte zámky.','The Great Furnace','Velká pec'],
 ['Shipyards','Loděnice','An arrow marks the direction of your final approach to a berth.','Šipka označuje správný směr příjezdu na molo.','The Launch Crane','Spouštěcí jeřáb'],
 ['Alpine Line','Horská dráha','Count clock beats and change the signal to the route you need.','Sledujte takty hodin a přepínejte výhybky podle své trasy.','The Summit Signal','Vrcholový semafor'],
 ['Skyworks','Nebeské dílny','Connect paired circuits, control polarity and bring the city online.','Propojte obvody, řiďte polaritu a rozsvěťte celé město.','The Dawn Observatory','Hvězdárna úsvitu']
].map(([en,cs,a,b,c,d],id)=>({id,name:{en,cs},description:{en:a,cs:b},landmark:{en:c,cs:d}}));
const unpackV2=(row,i)=>{
 const [district,id,en,cs,idea,ukol,focus,shape,start,tickets,mods,path,originalRoute]=row,rows=shape.split('/'),w=rows[0].length,h=rows.length,anchors=[];
 const xy=k=>{const n=parseInt(k,36);return[n%w,Math.floor(n/w)]};
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(rows[y][x]==='#')anchors.push({x,y,...(mods[(y*w+x).toString(36)]||{})});
 let ends=[...start].map(xy);const solution=[...path].map(c=>{const target=xy(c);const end=((target[0]+target[1]-ends[0][0]-ends[0][1])%2===0)?0:1;const move={end,pivot:[...ends[1-end]],target};ends[end]=target;return move;});
 const brief={en:idea,cs:ukol};
 return {id,district,number:i+1,worldNumber:atlasRows.slice(0,i+1).filter(r=>r[0]===district).length,title:{en,cs},brief,designProblem:brief,focus,originalRoute,w,h,anchors,start:[...start].map(xy),riders:tickets.split(',').map((t,j)=>({id:'r'+j,symbol:j,from:xy(t[0]),to:xy(t[1])})),par:solution.length,parType:'optimal',solution};
};
// Do not change the rs2 procedural pool: even a revised campaign geometry
// must not change an existing Daily/Endless relief seed or saved journal.
const campaignV20=atlasRows.map(unpackV2);
const sunpierById=new Map(sunpierRevisions.map(revision=>[revision[0],revision]));
export const campaign=atlasRows.map((row,i)=>{
 const r=sunpierById.get(row[1]);if(!r)return campaignV20[i];
 const [,focus,en,cs,shape,start,tickets,path]=r;
 return {...unpackV2([row[0],row[1],row[2],row[3],en,cs,focus,shape,start,tickets,{},path,null],i),revisedIn21:true};
});
export const campaignMeta=Object.freeze({
 version:2,routeCount:campaign.length,maxStars:campaign.length*3,worldCount:districts.length,
 worlds:districts.map(d=>{const levels=campaign.filter(l=>l.district===d.id),start=campaign.indexOf(levels[0]);return Object.freeze({id:d.id,start,count:levels.length,last:start+levels.length-1,levels:levels.map(l=>l.id)});})
});
// Every v1 route either survives exactly (originalRoute) or has an explicit
// redesigned equivalent bearing its stable ID. IDs, not ordinals, key records.
export const legacyRouteIds=Object.freeze(campaign.map(l=>l.id).filter(k=>/^route-\d+$/.test(k)).sort((a,b)=>+a.slice(6)- +b.slice(6)));
/** Deterministic station builder, versioned so a saved dispatch can be replayed.
 * Layouts are polyominoes formed from square courtyards sharing corners/edges.
 * Tickets, latch directions, phase and switch placements are sampled separately.
 * Nothing is admitted without BFS proof. A bounded fallback re-issues a certified
 * dispatch with a geometrical reflection, an optional extra playable roof.
 */
function seed32(s){let k=2166136261;for(let i=0;i<s.length;i++)k=Math.imul(k^s.charCodeAt(i),16777619);return k>>>0;}
function stream(s){let x=seed32(s);return()=>{let t=x+=0x6d2b79f5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};}
function fitter(tier,district,rng){
 const rnd=n=>Math.floor(rng()*n),choice=a=>a[rnd(a.length)],shuffle=a=>{a=[...a];for(let j=a.length-1;j>0;j--){const k=rnd(j+1);[a[j],a[k]]=[a[k],a[j]]}return a};
 const w=tier===0?3:tier>2?5:4,h=tier>=4?5:tier>=2?4:3;
 const used=new Set,blocks=[];let bx=rnd(w-1),by=rnd(h-1);
 const add=(x,y)=>{blocks.push([x,y]);for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++)used.add((y+dy)*w+x+dx);};
 add(bx,by);const rooms=2+rnd(2)+Math.min(4,tier);
 for(let i=1;i<rooms;i++){
   const front=[];
   for(let y=0;y<h-1;y++)for(let x=0;x<w-1;x++)if(!blocks.some(([a,b])=>x===a&&y===b)&&blocks.some(([a,b])=>Math.max(Math.abs(x-a),Math.abs(y-b))===1)){
     const fresh=[0,1,w,w+1].filter(o=>!used.has(y*w+x+o)).length;if(fresh>0)front.push([x,y]);}
   if(!front.length)break;add(...choice(front));
 }
 const ids=[...used].sort((a,b)=>a-b),xy=j=>[j%w,Math.floor(j/w)],clr=j=>(j%w+Math.floor(j/w))%2;
 const adj=j=>ids.filter(k=>Math.abs(k%w-j%w)+Math.abs(Math.floor(k/w)-Math.floor(j/w))===1);
 const stance=choice(ids),start=[stance,choice(adj(stance))],claimed=new Set, tickets=[];
 const count=tier===0?1:tier<3?2:tier<5?3:4;
 for(let n=0;n<count;n++){
  let f=n===0?start[rnd(2)]:choice(ids.filter(k=>!claimed.has(k)));
  let to=shuffle(ids.filter(k=>k!==f&&clr(k)===clr(f)&&!claimed.has(k)&&!start.includes(k)));
  if(f==null||!to.length)return null;
  if(rng()<.55)to.sort((a,b)=>(Math.abs(b%w-f%w)+Math.abs(Math.floor(b/w)-Math.floor(f/w)))-(Math.abs(a%w-f%w)+Math.abs(Math.floor(a/w)-Math.floor(f/w))));
  const g=to[0];claimed.add(f);claimed.add(g);tickets.push([f,g]);
 }
 const fittings={};const mod=(k,add)=>{fittings[k]=Object.assign(fittings[k]||{},add);};
 const primary=tickets.at(-1)[1];
 if(district===2||(district===5&&tier>=4))mod(primary,{gate:(district===2&&tier>3)?2:1});
 if(district===3||(district===5&&tier>=5)){
  const landing=tickets[Math.min(tickets.length-1,1)][1],p=choice(adj(landing)),dx=landing%w-p%w,dy=Math.floor(landing/w)-Math.floor(p/w);mod(landing,{oneWay:dx===1?'E':dx===-1?'W':dy===1?'S':'N'});
 }
 if(district===4||(district===5&&tier>=5))mod(tickets[0][1],{phase:rnd(2)});
 if(district===5){const sw=choice(ids.filter(k=>!start.includes(k)&&!claimed.has(k)));if(sw==null)return null;mod(sw,{switch:'A'});mod(primary,{needs:'A'});}
 if(district===4 && tier>=4 && rng()<.65){const sw=choice(ids.filter(k=>!start.includes(k)&&!claimed.has(k)));if(sw==null)return null;mod(sw,{toggle:'T'});mod(primary,{needs:'T'});}
 const level={w,h,district,anchors:ids.map(k=>({x:k%w,y:Math.floor(k/w),...fittings[k]})),start:start.map(xy),riders:tickets.map(([f,g],j)=>({id:'r'+j,symbol:j,from:xy(f),to:xy(g)}))};
 const proof=solve(level,{maxStates:1600});
 if(!proof.solvable||proof.moves.length===0)return null;
 return {...level,par:proof.moves.length,parType:'optimal',solution:proof.moves,recipe:'courtyards'};
}
function fallback(district,tier,rng){
 const variants=campaignV20.filter(l=>l.district===district&&l.par>=Math.min(6,2+tier)),l=variants[Math.floor(rng()*variants.length)];
 const mx=rng()>.5,my=rng()>.5,ax=rng()>.5;
 const pos=p=>{const x=mx?l.w-1-p[0]:p[0],y=my?l.h-1-p[1]:p[1];return ax?[y,x]:[x,y]};
 const dir={N:[0,-1],S:[0,1],W:[-1,0],E:[1,0]};
 const anchors=l.anchors.map(a=>{const p=pos([a.x,a.y]),b={...a,x:p[0],y:p[1]};if(a.oneWay){const [x,y]=dir[a.oneWay],v=pos([a.x+x,a.y+y]),dx=v[0]-p[0],dy=v[1]-p[1];b.oneWay=dx===1?'E':dx===-1?'W':dy===1?'S':'N'} return b});
 const w=ax?l.h:l.w,h=ax?l.w:l.h;
 // Add one neighboring landing where available; the certified old route stays legal.
 const extras=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!anchors.some(a=>a.x===x&&a.y===y)&&anchors.filter(a=>Math.abs(a.x-x)+Math.abs(a.y-y)===1).length>=2)extras.push({x,y});
 if(extras.length)anchors.push(extras[Math.floor(rng()*extras.length)]);
 const base={w,h,district,anchors,start:l.start.map(pos),riders:l.riders.map(r=>({...r,from:pos(r.from),to:pos(r.to)}))};
 const p=solve(base,{maxStates:1200});
 // A new roof might shorten the route. If we could not price it exactly,
 // discard it; the mirrored original is isomorphic and its known optimum holds.
 if(!p.solvable&&extras.length)anchors.pop();
 return {...base,par:p.solvable?p.moves.length:l.par,parType:'optimal',solution:p.solvable?p.moves:l.solution.map(m=>({...m,pivot:pos(m.pivot),target:pos(m.target)})),recipe:'relief'};
}
export function generateLevel(mode,seed,index=0){
 mode=mode==='daily'?'daily':'endless';index=Number.isSafeInteger(index)?Math.max(0,index):0;
 const space='rs2/'+mode+'/'+String(seed)+'/'+index,rng=stream(space);
 const tier=mode==='daily'?2+Math.floor(rng()*3):Math.min(5,Math.floor(index/3));
 const district=mode==='daily'?Math.min(districts.length-1,1+Math.floor(rng()*(districts.length-1))):Math.min(tier,districts.length-1);
 const visualDistrict=mode==='endless'&&index>=18?(districts.length-1+Math.floor((index-15)/3))%districts.length:district;
 const mechanicDistrict=mode==='endless'&&index>=18&&index%3!==0?2+Math.floor(rng()*4):district;
 const goal=mode==='daily'?7+tier:3+tier*2+Math.min(7,Math.floor(index/9));
 let best=null,delta=Infinity;
 for(let k=0;k<5;k++){const a=fitter(tier,mechanicDistrict,rng);if(!a)continue;const e=Math.abs(a.par-goal);if(e<delta){best=a;delta=e}if(delta<=2)break;}
 if(!best)best=fallback(mechanicDistrict,tier,rng);
 const tags=[['Mail Run','Poštovní spoj'],['Night Parcel','Noční zásilka'],['Bell Service','Zvonková linka'],['Roof Express','Střešní expres'],['First Post','Ranní pošta'],['Late Edition','Večerní vydání']];
 const label=tags[Math.floor(rng()*tags.length)],num=mode==='daily'?String(seed):String(index+1);
 return {...best,district:visualDistrict,id:mode+'-'+seed32(space).toString(36)+'-'+index,title:{en:label[0]+' · '+num,cs:label[1]+' · '+num}};
}
