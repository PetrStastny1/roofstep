/** Independent short-path oracle: integer cell ids, cardinal dot product, bit masks.
 * Does not call or import the game engine. A state cap is an ERROR, not a dead end. */
export function oracle(level,options={}){
 const ix=p=>p[0]+level.w*p[1], w=level.w, h=level.h, map=new Map(level.anchors.map(a=>[ix([a.x,a.y]),a])), tickets=level.riders.map(r=>[ix(r.from),ix(r.to)]);
 const switches=[...new Set(level.anchors.flatMap(a=>[a.switch,a.toggle,a.needs,a.unless]).filter(Boolean))], bit=k=>k?1<<switches.indexOf(k):0, phase=level.anchors.some(a=>a.phase!=null);
 const service=(ab,rs)=>{rs=rs.map((v,i)=>v>=0&&v<2&&ab[v]===tickets[i][1]?2:v);let cap=2-rs.filter(r=>r===0||r===1).length;for(let i=0;i<rs.length&&cap;i++) if(rs[i]===-1&&ab.includes(tickets[i][0])){rs[i]=ab.indexOf(tickets[i][0]); cap--}return rs};
 const dirs=[[0,1,'S'],[1,0,'E'],[0,-1,'N'],[-1,0,'W']];
 function next(n){
  let {a,r,mask,turn}=n,out=[];if(r.every(v=>v===2))return out;
  for(let e=0;e<2;e++){let i=a[1-e],j=a[e];let x=i%w,y=Math.floor(i/w),jx=j%w,jy=Math.floor(j/w);
   for(const [dx,dy,dir] of dirs){if((jx-x)*dx+(jy-y)*dy||x+dx<0||x+dx>=w||y+dy<0||y+dy>=h)continue;
    const k=ix([x+dx,y+dy]),c=map.get(k);if(!c||(c.oneWay&&c.oneWay!==dir)||(c.gate!=null&&c.gate>r.filter(v=>v===2).length)||(c.phase!=null&&c.phase!==turn%2)||(c.needs&&!(mask&bit(c.needs)))||(c.unless&&(mask&bit(c.unless))))continue;
    const a2=[...a];a2[e]=k;out.push({a:a2,r:service(a2,r),mask:(mask|bit(c.switch))^bit(c.toggle),turn:turn+1,m:[e,x+dx,y+dy]});
   }
  }return out
 }
 const hash=n=>[...n.a,...n.r,n.mask,phase?n.turn%2:0].join(':');
 let a=level.start.map(ix),start={a,r:service(a,tickets.map(()=>-1)),mask:0,turn:0};
 for(const target of options.prefix||[]){const chosen=next(start).find(n=>n.m[1]===target[0]&&n.m[2]===target[1]);if(!chosen)throw Error('illegal prefix '+target);start=chosen;}
 const nodes=[start],parents=[-1],seen=new Set([hash(start)]),childrenAtStart=next(start).length,via=[null];
 for(let i=0;i<nodes.length;i++){
  const n=nodes[i];nodes[i]=null;
  if(n.r.every(v=>v===2)){let moves=[];for(let j=i;parents[j]>=0;j=parents[j])moves.push(via[j]);return {solvable:true,moves:moves.reverse(),visited:seen.size,childrenAtStart};}
  for(const z of next(n)){const k=hash(z);if(seen.has(k))continue;seen.add(k);nodes.push(z);via.push(z.m);parents.push(i);}
  if(seen.size>(options.maxStates||500000))throw Error('Oracle budget exhausted: '+level.id);
 }
 return {solvable:false,visited:seen.size,moves:null,childrenAtStart};
}
