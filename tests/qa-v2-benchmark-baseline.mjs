import {oracle} from './qa-v2-oracle.mjs';import fs from 'node:fs';import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';import assert from 'node:assert/strict';
const {campaign}=await import(pathToFileURL(resolve(process.argv[2]||'../roofstep-github','src/levels.mjs')));
const traps=[[36,[[1,1],[0,2],[0,1],[1,1],[1,0]]],[40,[[1,2],[2,1]]]].map(([i,prefix])=>{const r=oracle(campaign[i-1],{prefix});assert.equal(r.solvable,false);assert(r.childrenAtStart>0);return {number:i,path:prefix,...r};});
const all=campaign.map(l=>({id:l.id,par:l.par,independent:oracle(l).moves.length}));
fs.writeFileSync(new URL('../evidence/qa/v1-traps.json',import.meta.url),JSON.stringify({traps,all},null,2));console.log(traps);
