import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,applyMove,legalMoves,stateKey,solve,classifyPosition} from '../src/engine.mjs';
// Exact immutable baseline inputs for two reported v1 traps. These are not
// fetched from v2.campaign: v2 routes are allowed to change order and shape.
function fixture(rows,a,b,tickets,mods={}){
 const w=rows.split('/')[0].length,xy=n=>[n%w,Math.floor(n/w)],anchors=[];
 rows.split('/').forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='#')anchors.push({x,y,...mods[y*w+x]});}));
 return {w,h:rows.split('/').length,anchors,start:[xy(a),xy(b)],riders:tickets.map(([p,q],i)=>({id:'c'+i,from:xy(p),to:xy(q)}))};
}
const v1traps=[
  [36,fixture('.###/##.#/####/##..',10,9,[[9,1],[4,12]],{1:{oneWay:'N'},4:{oneWay:'N'}}),[[1,1],[0,2],[0,1],[1,1],[1,0]]],
  [40,fixture('..###/#####/###../.###.',5,6,[[6,8],[12,2],[17,11],[7,3]],{3:{gate:1},7:{oneWay:'E'},8:{oneWay:'S'}}),[[1,2],[2,1]]],
];
for(const [id,l,path] of v1traps)test('legacy '+id+': a legal continuation does not imply a path to victory',async()=>{
 const initial=createState(l);assert.equal(await classifyPosition(initial),'winning');let s=initial;
 for(const p of path){const m=legalMoves(s).find(m=>m.target.join()===p.join());assert.ok(m);s=applyMove(s,m);}
 assert(legalMoves(s).length>0);if(id===40)assert.equal(legalMoves(s).length,3);
 assert.equal(solve(l,{startState:s}).reason,'unreachable');
 assert.equal(await classifyPosition(s),'dead');
});
test('toggle releases a complementary latch; second activation returns to its former setting',()=>{
 const l=fixture('###/###/###',3,4,[[0,8]],{1:{toggle:'T'},7:{needs:'T'},5:{unless:'T'}});let s=createState(l);
 const take=(p)=>{const m=legalMoves(s).find(m=>m.target.join()===p);assert.ok(m,p);s=applyMove(s,m);};
 assert(!legalMoves(s).some(m=>m.target.join()==='1,2'));take('1,0');
 assert.deepEqual(s.switches,['T']);assert(!legalMoves(s).some(m=>m.target.join()==='2,1'));take('0,1');take('1,0');assert.deepEqual(s.switches,[]);
 assert.equal(stateKey(s),stateKey({...s,moves:1001}));assert.notEqual(stateKey(s),stateKey({...s,switches:['T']}));
});
test('exhausted or cancelled work is unknown and never cached as a negative proof',async()=>{
 const l=fixture('###/###/###',0,1,[[0,8]]);let s=createState(l);
 assert.equal(await classifyPosition(s,{maxStates:1}),'unknown');assert.equal(await classifyPosition(s,{cancel:()=>true}),'unknown');
 assert.equal(await classifyPosition(s),'winning');
});
