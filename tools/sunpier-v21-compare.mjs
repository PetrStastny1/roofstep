// Reproducible same-seed comparison using the frozen 2.0 atlas vs the actual
// production 2.1 campaign. No remote service or browser is needed.
import fs from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {campaign} from '../src/levels.mjs';
const root=new URL('../',import.meta.url),file=p=>new URL(p,root),source=file('src/levels.mjs');
const original=await fs.readFile(source,'utf8');
if(!original.includes('import {sunpierRevisions} from "./sunpier-v21.mjs";'))throw Error('Historical overlay harness needs update');
const frozen=original.replace('import {sunpierRevisions} from "./sunpier-v21.mjs";','const sunpierRevisions=[];')
 .replace(/from\s+["'](\.[^"']+)["']/g,(_,s)=>'from "'+new URL(s,source).href+'"');
const old=(await import('data:text/javascript;base64,'+Buffer.from(frozen).toString('base64'))).campaign;
const write=(p,v)=>fs.writeFile(file('evidence/'+p),JSON.stringify(v,null,2)+'\n');
await fs.mkdir(file('evidence/'),{recursive:true});
await write('levels-sunpier-v20.json',old.slice(0,18));
const run=(args,log)=>fs.writeFile(file('evidence/'+log),execFileSync(process.execPath,['tools/difficulty.mjs',...args],{cwd:fileURLToPath(root),encoding:'utf8'}));
await run(['--file=evidence/levels-sunpier-v20.json','--end=18','--out=evidence/difficulty-v21-before-sunpier.json'],'difficulty-v21-before-sunpier.log');
await run(['--end=18','--out=evidence/difficulty-v21-after-sunpier.json'],'difficulty-v21-after-sunpier.log');
await run(['--out=evidence/difficulty-v21.json'],'difficulty-v21.log');
const read=async n=>JSON.parse(await fs.readFile(file('evidence/'+n)));
const b=await read('difficulty-v21-before-sunpier.json'),a=await read('difficulty-v21.json'),before=b.levels,after=a.levels.slice(0,18);
const summarize=ls=>({levels:ls.length,par:ls.reduce((s,l)=>s+l.par,0)/ls.length,states:ls.reduce((s,l)=>s+l.graph.reachable,0),dead:ls.reduce((s,l)=>s+l.graph.dead,0),distinctGeometry:new Set(ls.map(l=>l.content.geometricFingerprint)).size,meaningfulForward:ls.reduce((s,l)=>s+l.graph.meaningfulForwardOnOptimal,0)/ls.length,bots:Object.fromEntries(Object.keys(ls[0].simulation).map(k=>[k,Object.fromEntries(['win40','win2x4','threeStar','meanMovesOnWin'].map(p=>[p,ls.filter(l=>l.simulation[k][p]!=null).reduce((s,l)=>s+l.simulation[k][p],0)/ls.filter(l=>l.simulation[k][p]!=null).length]))]))});
const groups={allCampaign:summarize(a.levels),nonTutorialCampaign:summarize(a.levels.slice(3)),sunpierBefore:summarize(before),sunpierAfter:summarize(after),sunpierAfterTutorial:summarize(after.slice(3)),sunpierAfterInflection:summarize(after.slice(6)),sunpierBeforeInflection:summarize(before.slice(6)),sunpierAfterRest:summarize(after.slice(10))};
await write('sunpier-v21-summary.json',groups);
await write('levels-solutions.json',campaign.map(l=>({id:l.id,number:l.number,world:l.district+1,title:l.title,designProblem:l.brief,focus:l.focus,revisedIn21:!!l.revisedIn21,optimal:l.par,targets:l.solution.map(m=>m.target)})));
const bots=['A_uniform','B_nonreturn','C_greedy','D_fourPly','E_optimal'];
const head=['level','id','title','revised','par 2.0','par 2.1','reachable 2.0','reachable 2.1','meaningful forward forks 2.0','meaningful forward forks 2.1',...bots.flatMap(k=>['win40','win2x4','threeStar'].flatMap(m=>[k+' '+m+' before',k+' '+m+' after']))];
const rows=before.map((l,i)=>[l.number,l.id,l.title.en,!!campaign[i].revisedIn21,l.par,after[i].par,l.graph.reachable,after[i].graph.reachable,l.graph.meaningfulForwardOnOptimal,after[i].graph.meaningfulForwardOnOptimal,...bots.flatMap(k=>['win40','win2x4','threeStar'].flatMap(m=>[l.simulation[k][m],after[i].simulation[k][m]]))]);
const csv=r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',');
await fs.writeFile(file('evidence/sunpier-v21-balance.csv'),[head,...rows].map(csv).join('\n')+'\n');
console.log(JSON.stringify(groups,null,2));
