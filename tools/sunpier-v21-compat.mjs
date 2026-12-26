// Fixed cross-version corpus, independent of how the campaign is presented.
// --relief bypasses normal fitter in an isolated source module, exercising the
// actual unmodified relief function & its RNG deterministically despite rare
// natural fallback on these samples (production never receives a debug flag).
import {generateLevel} from '../src/levels.mjs';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
const sample=()=>[
 ...Array.from({length:365},(_,i)=>['daily',new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10),0]),
 ...Array.from({length:320},(_,i)=>['endless','compat-shift-'+Math.floor(i/40),i%40]),
 ...Array.from({length:32},(_,i)=>['endless','compat-long-'+i,80+i])
];
const forced=process.argv.includes('--relief');
let generate=generateLevel;
if(forced){
 const url=new URL('../src/levels.mjs',import.meta.url),original=await readFile(url,'utf-8'),pattern='for(let k=0;k<5;k++)';
 if(!original.includes(pattern))throw Error('Relief test harness must be updated for generator revision');
 const override=original.replace(pattern,'for(let k=0;k<0;k++)').replace(/from\s+["'](\.[^"']+)["']/g,(_,s)=>'from "'+new URL(s,url).href+'"');
 generate=(await import('data:text/javascript;base64,'+Buffer.from(override).toString('base64'))).generateLevel;
}
const entries=sample().map(args=>[args,generate(...args)]);
const sha=createHash('sha256').update(JSON.stringify(entries)).digest('hex');
console.log(JSON.stringify({samples:entries.length,sha,forcedRelief:forced,recipes:entries.reduce((a,[_,l])=>(a[l.recipe]=(a[l.recipe]||0)+1,a),{})},null,2));
