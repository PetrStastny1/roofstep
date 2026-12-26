import {solve} from "./engine.mjs";
/** Roofstep route atlas. Coordinates: x right, y down. No network or mutable RNG. */
export const districts=[
 ['Lamplight Row','Lampářská ulice','Learn the walking bridge, one brass pin at a time.','Ovládněte kráčející most čep po čepu.'],
 ['Copper Market','Měděné tržiště','Two seats, crowded stalls and intersecting routes.','Dvě místa, rušné stánky a křížící se trasy.'],
 ['Foundry Locks','Slévárenská zdymadla','First deliveries lift the foundry shutters.','První doručení otevřou slévárenské žaluzie.'],
 ['Windward Docks','Návětrné doky','Follow the wind vanes into one-way berths.','Přistávejte v jednosměrných docích po šipce.'],
 ['Clockglass Arcade','Hodinová pasáž','Clockwork roofs admit the bridge on alternate beats.','Hodinové střechy přijmou most jen v každém druhém taktu.'],
 ['Aurora Works','Továrna polární záře','Turn the switches and bring the night shift home.','Sepněte spínače a dopravte noční směnu domů.']
].map(([en,cs,a,b],id)=>({id,name:{en,cs},description:{en:a,cs:b}}));
const unpack=(data,i)=>{
 let [en,cs,shape,start,tickets,mods={},par,path]=data;
 const rows=shape.split('/'),w=rows[0].length,h=rows.length,anchors=[];
 const xy=k=>{const n=parseInt(k,36);return[n%w,Math.floor(n/w)]};
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(rows[y][x]==='#')anchors.push({x,y,...(mods[(y*w+x).toString(36)]||{})});
 const ends=[...start].map(xy), solution=[...path].map(c=>{const target=xy(c);const end=((target[0]+target[1]-ends[0][0]-ends[0][1])%2===0)?0:1;const move={end,pivot:[...ends[1-end]],target};ends[end]=target;return move;});
 return {solution,parType:'optimal',id:'route-'+String(i+1).padStart(2,'0'),district:Math.floor(i/10),title:{en,cs},w,h,anchors,start:[...start].map(xy),riders:tickets.split(',').map((t,j)=>({id:'r'+j,symbol:j,from:xy(t[0]),to:xy(t[1])})),par};
};
// title EN, title CS, roof map, pins, tickets, roof fittings, optimal par, optimal target sequence.
const routes=[
 ["First Light","První světlo",".#/##","23","21",{},1,"1"],
 ["Elbow Room","Za roh",".##/##.","43","42",{},2,"12"],
 ["The Lantern Keeper","Strážce luceren","###/.##","52","20",{},3,"140"],
 ["Rooftop Waltz","Valčík na střeše","##./###/.#.","30","35",{},3,"145"],
 ["Two for Tea","Čaj pro dva","###/###","52","20,51",{},3,"140"],
 ["Back to the Eaves","Zpátky k okapu",".##/###/##.","21","13,57",{},4,"4573"],
 ["Bellflower Court","Zvonkový dvůr","###/##./.##","78","80,13",{},5,"43130"],
 ["Candlewick Lane","Knotová ulička",".##./####/..##","45","4b,57",{},5,"16ab7"],
 ["The Long Way Home","Oklikou domů","###./.###/..##","21","20,1b",{},6,"5056ab"],
 ["Last Lamplighter","Poslední lampář",".##./####/.###/..##","21","2f,46",{},7,"549a6bf"],
 ["First Market Day","První trh",".##/###/###","76","71,68",{},5,"34158"],
 ["The Spice Run","Pro koření","####/.###/..##","ba","b1,20",{},6,"672150"],
 ["Counterweight","Protizávaží","..##/####/##..","67","72,34",{},6,"362594"],
 ["Bolt Exchange","Burza šroubů","###./####/.##.","04","02,75",{},7,"59a6725"],
 ["Silversmith’s Shift","Směna stříbrníka","###./##../.###/.##.","59","50,9b",{},7,"4059aeb"],
 ["Two Brass Fares","Dvě mosazné jízdenky",".###/##.#/####","84","49,2a",{},7,"512549a"],
 ["Return Ticket","Zpáteční jízdenka","##../####/.###/.##.","95","4e,61,0a",{},8,"614059ae"],
 ["Queue at the Kiosk","Fronta u stánku",".###/###./.###","32","31,9b,64",{},8,"615496ab"],
 ["Market Square","Tržní náměstí","####/#..#/####/.##.","9d","9e,da,4b",{},9,"e9849deab"],
 ["Copper Rush","Měděná horečka",".###/####/##.#/.###","d9","27,eb,93",{},10,"e98562376b"],
 ["The First Shutter","První žaluzie","###/.##/###","45","40,57",{"7":{"gate":1}},5,"10457"],
 ["Night Foreman","Noční mistr",".###/####/..##","45","52,a7",{"7":{"gate":1}},6,"16a527"],
 ["Iron Receipt","Železná stvrzenka","###./.###/.##.","76","70,5a",{"a":{"gate":1}},7,"251056a"],
 ["Coal Hatch","Uhelný poklop","##../####/.###/..##","54","1b,46",{"6":{"gate":1}},7,"149aeb6"],
 ["Boiler Bell","Kotelní zvon",".##./####/##.#/..##","48","87,49",{"9":{"gate":1}},8,"51627259"],
 ["Casting Call","Odlévárna","###../.####/..###","de","e0,82",{"2":{"gate":1}},8,"87c61062"],
 ["Split Furnace","Dělená pec","##.##/#####/.###.","78","71,60,3b",{"b":{"gate":1}},9,"37c615b50"],
 ["Kiln Crossing","Přejezd u pece","..##/.###/####/###.","37","7d,28,a5",{"5":{"gate":1}},9,"627a9da58"],
 ["Two Stamps","Dvě razítka","####/.###/###./.##.","a6","a8,61,75",{"5":{"gate":2}},10,"72167a9d85"],
 ["Closing Shift","Konec směny","###../#####/.####/..##.","cd","db,51,h7,ci",{"i":{"gate":1}},10,"7bhicb6517"],
 ["Read the Vane","Čti směrovku","###./####/.#..","76","20,75",{"0":{"oneWay":"N"}},5,"25140"],
 ["Dockmaster","Správce doků",".###/.###/##..","15","57,19",{"7":{"oneWay":"S"}},6,"696237"],
 ["Wind Sock","Větrný rukáv",".##./###./.###/..##","fb","f2,5a",{"2":{"oneWay":"E"}},7,"a65a512"],
 ["Starboard Berth","Pravé kotviště","####/####/##..","67","91,58",{"1":{"oneWay":"E"}},8,"25948501"],
 ["Tugboat Signal","Signál remorkéru","##../####/..##/.###","54","4e,57",{"e":{"oneWay":"W"}},8,"16a7abfe"],
 ["The Single Slip","Jediná skluzavka",".###/##.#/####/##..","a9","91,4c",{"1":{"oneWay":"N"},"4":{"oneWay":"N"}},9,"5849c9451"],
 ["Beacon Courier","Posel od majáku","..##./#####/.###.","89","8c,57,db",{"c":{"oneWay":"E"}},9,"d726b5bc7"],
 ["Crosswinds","Boční vítr",".###./#####/#####","16","6c,3b,82",{"2":{"gate":1},"8":{"oneWay":"N"},"c":{"oneWay":"S"}},10,"7cd893726b"],
 ["Spindrift","Mořská tříšť","#####/.##.#/..###","61","6c,13,02",{"2":{"gate":1},"c":{"oneWay":"S"}},9,"7c6106273"],
 ["Last Ferry","Poslední přívoz","..###/#####/###../.###.","56","68,c2,hb,73",{"3":{"gate":1},"7":{"oneWay":"E"},"8":{"oneWay":"S"}},11,"baghbc67238"],
 ["Tick, Tock","Tik, tak",".###/####/##..","45","96,41",{"6":{"phase":0}},5,"94126"],
 ["Minute Hand","Minutová ručka",".###/####/####","37","75,6b",{"5":{"phase":1}},6,"6b6215"],
 ["Tea at Half Past","Čaj o půl","###./.###/####","12","27,9b",{"7":{"phase":0}},7,"6596ab7"],
 ["Double Exposure","Dvojitá expozice",".##./####/###./.##.","54","e6,5a",{"6":{"phase":1},"a":{"phase":0}},8,"89dea956"],
 ["The Watchmaker","Hodinář","..###/####./.###.","cb","c2,b5",{"2":{"phase":1}},8,"65bc7832"],
 ["Pendulum Alley","Kyvadlová ulička","##.../#####/.#.##/.###.","9e","e8,h7",{"7":{"oneWay":"W"},"8":{"phase":0}},9,"dihde98d7"],
 ["Glass Meridian","Skleněný poledník",".###./#####/..###","d8","ce,71,62",{"2":{"phase":0},"e":{"phase":1}},10,"7c6127389e"],
 ["Borrowed Minute","Půjčená minuta","..##/####/####/.##.","32","2d,3e,94",{"4":{"phase":1},"d":{"phase":0}},10,"6598de9a54"],
 ["Chiming Roofs","Zvonící střechy",".###./##.##/.####/..##.","61","6e,1h,39",{"9":{"gate":1},"e":{"phase":0}},11,"5bchide8939"],
 ["Midnight Service","Půlnoční spoj",".####/#####/.##.#/..###","hc","b7,39,6e,h5",{"5":{"phase":0},"7":{"phase":1},"9":{"oneWay":"S"}},12,"b65bc783498e"],
 ["The Spark Key","Jiskrový klíč","####/.###/##..","01","63,02",{"2":{"needs":"A"},"9":{"switch":"A"}},6,"569623"],
 ["Switchyard","Seřadiště",".###/####/.###","ab","b1,75",{"3":{"switch":"A"},"5":{"needs":"A"}},7,"7623651"],
 ["Green Current","Zelený proud","..##/####/.###/.##.","32","34,25",{"5":{"needs":"A"},"d":{"switch":"A"}},8,"67a9da54"],
 ["Valve Music","Hudba ventilů","##.##/#####/..###","94","c0,9d",{"3":{"switch":"A"},"d":{"oneWay":"E","needs":"A"}},9,"387cd7610"],
 ["Lantern Circuit","Světelný okruh",".###./###../.####/..###","ih","hj,i2",{"2":{"gate":1,"needs":"A"},"b":{"switch":"A"}},9,"djdc76b72"],
 ["The Relay","Relé",".####/.#.##/####./.##..","gh","g4,93",{"3":{"needs":"A"},"4":{"phase":1},"a":{"switch":"A"}},10,"bagchd8934"],
 ["Northern Lights","Polární záře","...##/.####/####./.###.","bc","3h,d9,b7",{"7":{"gate":1,"needs":"A"},"h":{"phase":0},"g":{"switch":"A"}},11,"hgcd8937dch"],
 ["The Quiet Machine","Tichý stroj",".###./#####/###../.###.","hc","h1,6a,cg",{"1":{"phase":0},"9":{"switch":"A"},"a":{"oneWay":"S"},"g":{"needs":"A"}},14,"b7839372165abg"],
 ["All Hands","Všichni na palubu",".###./##.##/#####/.###.","16","6a,1d,2e,39",{"8":{"switch":"B","needs":"A"},"9":{"needs":"B"},"a":{"phase":1},"i":{"switch":"A"}},16,"5abghcdie893289e"],
 ["Dawn Dispatch","Rozvoz za úsvitu","..###/#####/##.##/.###.","49","b5,4i,g6,82",{"2":{"gate":1,"needs":"B"},"5":{"phase":0},"7":{"switch":"A"},"i":{"oneWay":"S"},"h":{"switch":"B","needs":"A"}},19,"837deihde8726baga65"]
];
export const campaign=routes.map(unpack);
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
 const level={w,h,district,anchors:ids.map(k=>({x:k%w,y:Math.floor(k/w),...fittings[k]})),start:start.map(xy),riders:tickets.map(([f,g],j)=>({id:'r'+j,symbol:j,from:xy(f),to:xy(g)}))};
 const proof=solve(level,{maxStates:1600});
 if(!proof.solvable||proof.moves.length===0)return null;
 return {...level,par:proof.moves.length,parType:'optimal',solution:proof.moves,recipe:'courtyards'};
}
function fallback(district,tier,rng){
 const variants=campaign.slice(10*district,10*district+10).filter(l=>l.par>=Math.min(6,2+tier)),l=variants[Math.floor(rng()*variants.length)];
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
 const space='rs1/'+mode+'/'+String(seed)+'/'+index,rng=stream(space);
 const tier=mode==='daily'?2+Math.floor(rng()*3):Math.min(5,Math.floor(index/3));
 const district=mode==='daily'?Math.min(5,1+Math.floor(rng()*5)):Math.min(tier,5);
 const visualDistrict=mode==='endless'&&index>=18?(5+Math.floor((index-15)/3))%6:district;
 const mechanicDistrict=mode==='endless'&&index>=18&&index%3!==0?2+Math.floor(rng()*4):district;
 const goal=mode==='daily'?6+tier:3+tier*2+Math.min(3,Math.floor(index/18));
 let best=null,delta=Infinity;
 for(let k=0;k<8;k++){const a=fitter(tier,mechanicDistrict,rng);if(!a)continue;const e=Math.abs(a.par-goal);if(e<delta){best=a;delta=e}if(delta<=2)break;}
 if(!best)best=fallback(mechanicDistrict,tier,rng);
 const tags=[['Mail Run','Poštovní spoj'],['Night Parcel','Noční zásilka'],['Bell Service','Zvonková linka'],['Roof Express','Střešní expres'],['First Post','Ranní pošta'],['Late Edition','Večerní vydání']];
 const label=tags[Math.floor(rng()*tags.length)],num=mode==='daily'?String(seed):String(index+1);
 return {...best,district:visualDistrict,id:mode+'-'+seed32(space).toString(36)+'-'+index,title:{en:label[0]+' · '+num,cs:label[1]+' · '+num}};
}
