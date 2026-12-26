// Reproducible, dependency-free packer for Roofstep's closed graph of named ES
// modules. Each factory keeps its lexical scope. Supported syntax is checked
// during build. No eval, import map, service worker, fetch or CDN on standalone.
import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
const root=fileURLToPath(new URL('../',import.meta.url));
const build=process.env.ROOFSTEP_BUILD_DIR?path.resolve(process.env.ROOFSTEP_BUILD_DIR):path.join(root,'build');
const read=f=>fs.readFile(path.join(root,f),'utf8');
const specs=Object.freeze({
 poki:'https://game-cdn.poki.com/scripts/v2/poki-sdk.js',
 crazygames:'https://sdk.crazygames.com/crazygames-sdk-v3.js'
});
const textEscape=s=>s.replace(/<\/script/gi,'<\\/script');
const entry='src/app.mjs', graph=new Map(), stack=new Set();
function names(list){
 return list.split(',').map(x=>x.trim()).filter(Boolean).map(x=>{
  if(!/^[A-Za-z_$][\w$]*(?:\s+as\s+[A-Za-z_$][\w$]*)?$/.test(x))throw Error('Unsupported binding '+x);
  const [a,b]=x.split(/\s+as\s+/);return [a,b||a];
 });
}
async function collect(id){
 if(stack.has(id))throw Error('Unexpected circular dependency: '+id);
 if(graph.has(id))return;
 stack.add(id);
 let source=await read(id);
 const dependencies=[],ex=[];
 source=source.replace(/^[\t ]*import\s*\{([^}]*)\}\s*from\s*['"]([^'"]+)['"]\s*;?/gm,(_m,list,url)=>{
   if(!url.startsWith('./')&&!url.startsWith('../'))throw Error('Runtime dependencies must be local: '+url);
   const child=path.posix.normalize(path.posix.join(path.posix.dirname(id),url));
   if(!child.startsWith('src/')||!child.endsWith('.mjs'))throw Error('Invalid dependency '+child);
   dependencies.push(child);return 'const {'+names(list).map(([a,b])=>a===b?a:a+':'+b).join(',')+'} = __load('+JSON.stringify(child)+');\n';
 });
 source=source.replace(/^[\t ]*export\s*\{([^}]*)\}\s*;?/gm,(_m,list)=>{ex.push(...names(list).map(([a,b])=>[b,a]));return ''});
 source=source.replace(/^([\t ]*)export\s+((?:async\s+)?function\s*\*?\s+|const\s+|let\s+|class\s+)([A-Za-z_$][\w$]*)/gm,(_m,p,k,n)=>{ex.push([n,n]);return p+k+n});
 if(/^\s*(?:export|import\s+(?!\())\s/m.test(source))throw Error('Unsupported module syntax in '+id);
 for(const child of dependencies)await collect(child);
 const impl=(id===entry?'async ':'')+'function(__load) {\n'+source+'\nreturn {'+ex.map(([b,a])=>b+':'+a).join(',')+'};\n}';
 graph.set(id,impl);
 stack.delete(id);
}
await collect(entry);
const uncut='(()=>{"use strict";const M={\n'+[...graph].map(([id,f])=>JSON.stringify(id)+':'+f).join(',\n')+'\n}; const cache=Object.create(null); function load(id){return cache[id]??=(M[id](load));} load('+JSON.stringify(entry)+');})();\n';

const mime={'.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.woff2':'font/woff2','.woff':'font/woff','.avif':'image/avif','.ogg':'audio/ogg','.mp3':'audio/mpeg'};
async function uri(url,dir){
 if(/^(?:data:|#)/.test(url))return url;
 if(/^[a-z][a-z\d+.-]*:|^\/\//i.test(url))throw Error('Disallowed external asset '+url);
 const name=path.resolve(url.startsWith('/')?root:dir,url.replace(/^\//,''));
 if(path.relative(root,name).startsWith('..'))throw Error('Asset outside project');
 const ext=path.extname(name).toLowerCase(),m=mime[ext];if(!m)throw Error('Unsupported asset: '+url);
 return 'data:'+m+';base64,'+(await fs.readFile(name)).toString('base64');
}
let css=await read('src/style.css');
const urls=[...css.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g)];
for(const m of urls)css=css.replace(m[0],()=> 'url("'+m[2]+'")'); // normalize property quoting
for(const m of urls){const s=await uri(m[2],path.join(root,'src'));css=css.replace('url("'+m[2]+'")',()=> 'url("'+s+'")')}
let template=await read('index.html');
const styleReg=/<link\b(?=[^>]*\brel=["']stylesheet["'])(?=[^>]*\bhref=["'][^"']*src\/style\.css["'])[^>]*>/i;
const scriptReg=/<script\b(?=[^>]*\btype=["']module["'])(?=[^>]*\bsrc=["'][^"']*src\/app\.mjs["'])[^>]*>\s*<\/script>/i;
if(!styleReg.test(template)||!scriptReg.test(template))throw Error('index.html must reference src/style.css and src/app.mjs');
const configs=[
 {dir:'standalone',target:'standalone',offline:true},{dir:'web',target:'web'},{dir:'itch',target:'itch'},
 {dir:'poki',target:'poki',url:specs.poki},
 {dir:'crazygames-basic',target:'crazygames',stage:'basic',url:specs.crazygames},
 {dir:'crazygames-full',target:'crazygames',stage:'full',url:specs.crazygames},
 {dir:'gamedistribution-test-only',target:'gamedistribution',stage:'TEST-ONLY'}
];
const gdId=process.env.GD_GAME_ID?.trim()||'';
const gdProd=process.argv.includes('--gd-production');
if(gdProd){
 if(!/^[a-f0-9]{32}$/i.test(gdId)||/^([0-9a-f])\1+$/i.test(gdId))throw Error('Missing/invalid assigned GD_GAME_ID: production output not created.');
 configs.push({dir:'gamedistribution',target:'gamedistribution',stage:'production',url:'https://html5.api.gamedistribution.com/main.min.js'})
}
const wanted=process.argv.find(s=>s.startsWith('--only='))?.slice(7)??(process.argv.includes('--crazygames-full')?'crazygames-full':null);
if(wanted&&!configs.some(s=>s.dir===wanted))throw Error('Unknown target '+wanted);
function stripped(target,stage){
 const lines=[],active=[true];
 for(const l of uncut.split('\n')){
  const start=l.match(/^\s*\/\/ <driver:(\w+)>\s*$/);
  if(start){active.push(active.at(-1)&&(start[1]===target||start[1]==='cgfull'&&target==='crazygames'&&stage==='full'));continue}
  if(/^\s*\/\/ <\/driver:\w+>/.test(l)){active.pop();continue}
  if(active.at(-1))lines.push(l)
 }
 if(active.length!==1)throw Error('Unclosed driver block');
 const out=lines.join('\n');new vm.Script(out);return out;
}
const loadSDK=url=>'globalThis.__roofSdkReady=new Promise(done=>{const el=document.createElement("script");el.src='+JSON.stringify(url)+';el.async=true;el.onload=()=>done(true);el.onerror=()=>done(false);document.head.appendChild(el)});';
function sdkScript(c){
 if(c.target!=='gamedistribution')return '"use strict";'+loadSDK(c.url)+'\n';
 const relay='globalThis.__roofGDEarly=[];let gdReady;globalThis.__roofGDReady=new Promise(r=>gdReady=r);const ev=name=>{if(name==="SDK_READY")gdReady(true);if(name==="SDK_ERROR")gdReady(false);if(!globalThis.__roofGDListening)globalThis.__roofGDEarly.push(name);globalThis.dispatchEvent(new CustomEvent("roofstep-gd-event",{detail:name}))};';
 if(c.stage==='TEST-ONLY')return '"use strict";'+relay+'document.documentElement.dataset.testOnly="true";globalThis.gdsdk={preloadAd:async()=>{},showAd:async kind=>{ev("SDK_GAME_PAUSE");await new Promise(r=>setTimeout(r,60));if(kind==="rewarded")ev("SDK_REWARDED_WATCH_COMPLETE");ev("SDK_GAME_START")}};globalThis.__roofSdkReady=Promise.resolve(true);ev("SDK_READY");';
 return '"use strict";'+relay+'globalThis.GD_OPTIONS={gameId:'+JSON.stringify(gdId)+',onEvent:e=>ev(e.name)};'+loadSDK(c.url)+'\n';
}
let report={};if(wanted){try{report=JSON.parse(await fs.readFile(path.join(build,'manifest.json'),'utf8'))}catch{}}
for(const c of configs.filter(c=>!wanted||wanted===c.dir)){
 const dir=path.join(build,c.dir),main=c.offline?'Roofstep.html':'index.html';
 await fs.mkdir(dir,{recursive:true});
 for(const n of ['sdk-init.js','game.js','style.css','index.html','Roofstep.html'])await fs.rm(path.join(dir,n),{force:true});
 const js=stripped(c.target,c.stage),hasSDK=!!c.url||c.target==='gamedistribution';
 let html=template.replace(/<html\b/i,'<html data-portal="'+c.target+'" data-stage="'+(c.stage||'none')+'"');
 html=html.replace(styleReg,()=>c.offline?'<style>'+css.replace(/<\/style/ig,'<\\/style')+'</style>':'<link rel="stylesheet" href="./style.css">');
 html=html.replace(scriptReg,()=>c.offline?'<script>'+textEscape(js)+'</script>':'<script src="./game.js" defer></script>');
 if(!/rel=["'](?:shortcut )?icon["']/i.test(html))html=html.replace(/<\/head>/i,'<link rel="icon" href="data:,"></head>');
 if(!c.offline){
   if(hasSDK){const loader=sdkScript(c);new vm.Script(loader);await fs.writeFile(path.join(dir,'sdk-init.js'),loader);html=html.replace(/<head\b[^>]*>/i,m=>m+'<script src="./sdk-init.js"></script>')}
   await fs.writeFile(path.join(dir,'game.js'),js);await fs.writeFile(path.join(dir,'style.css'),css)
 }
 await fs.writeFile(path.join(dir,main),html);const files=[];
 for(const n of (await fs.readdir(dir)).sort()){
   const buf=await fs.readFile(path.join(dir,n));files.push({name:n,bytes:buf.length,gzipBytes:gzipSync(buf).length,sha256:createHash('sha256').update(buf).digest('hex')})
 }
 report[c.dir]={entry:main,target:c.target,stage:c.stage||null,hasSDK,externalSDK:c.url||null,files};
}
await fs.writeFile(path.join(build,'manifest.json'),JSON.stringify(report,null,2)+'\n');
for(const [t,d] of Object.entries(report))console.log(t+': '+d.files.length+' file(s), '+d.files.reduce((a,f)=>a+f.bytes,0)+' bytes');
