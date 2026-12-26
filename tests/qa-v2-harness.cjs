const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),pw=require('playwright');
const root=path.resolve(__dirname,'..'),ev=path.join(root,'evidence/qa');
fs.mkdirSync(ev,{recursive:true});
const varPath=(k,v)=>process.env[k]||(fs.existsSync(v)?v:undefined);
async function launch(name='chromium'){
 const options={headless:true},home='/tmp/roofstep-pw-home';
 if(name==='chromium'){options.executablePath=varPath('QA_CHROME','/tmp/roofstep-browsers/chrome-headless-shell-linux64/chrome-headless-shell');options.args=['--disable-dev-shm-usage','--disable-gpu'];}
 if(name==='webkit'){options.executablePath=varPath('QA_WEBKIT','/tmp/roofstep-pw/webkit-2336/pw_run.sh');options.env={...process.env,WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS:'1'};}
 if(name==='firefox'){fs.mkdirSync(home+'/run',{mode:0o700,recursive:true});fs.mkdirSync(home+'/config',{recursive:true});fs.mkdirSync(home+'/.cache',{recursive:true});options.executablePath=varPath('QA_FIREFOX','/tmp/roofstep-pw/firefox-1538/firefox/firefox');options.env={...process.env,HOME:home,XDG_CACHE_HOME:home+'/.cache',XDG_CONFIG_HOME:home+'/config',XDG_RUNTIME_DIR:home+'/run',MOZ_HEADLESS:'1',MOZ_HEADLESS_WIDTH:'900',MOZ_HEADLESS_HEIGHT:'600',MOZ_WEBRENDER:'0',MOZ_DISABLE_CONTENT_SANDBOX:'1',MOZ_DISABLE_RDD_SANDBOX:'1',MOZ_DISABLE_GMP_SANDBOX:'1',GDK_BACKEND:'x11',LIBGL_ALWAYS_SOFTWARE:'1'};}
 return pw[name].launch(options)
}
async function host(dir=root){
 const requests=[];let server=http.createServer((req,res)=>{const u=new URL(req.url,'http://127.0.0.1'),sub='/qa/nested/game/';requests.push(u.pathname);
 if(u.pathname==='/embed'){res.writeHead(200,{'content-type':'text/html'});return res.end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box}html,body{margin:0;width:100%;height:100%}iframe{width:100%;height:100%;border:0}</style><iframe src="'+sub+'"></iframe>');}
 if(!u.pathname.startsWith(sub)){res.writeHead(404);return res.end()}
 let f=path.resolve(dir,decodeURIComponent(u.pathname.slice(sub.length))||'index.html');if(!f.startsWith(dir+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);return res.end()}
 const typ={'.html':'text/html;charset=utf-8','.css':'text/css;charset=utf-8','.mjs':'text/javascript','.js':'text/javascript','.json':'application/json','.png':'image/png','.svg':'image/svg+xml'};
 res.writeHead(200,{'content-type':typ[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});fs.createReadStream(f).pipe(res);
 });await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;return {url:origin+'/qa/nested/game/',embed:origin+'/embed',origin,requests,close:()=>new Promise(r=>server.close(r))};
}
function track(p,origin,{mock=false}={}){const errors=[],requests=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.route(/^https?:/,r=>{if(new URL(r.request().url()).origin!==origin){requests.push(r.request().url());return r.abort()}return r.continue()});return{errors,requests}}
const state=(p,id)=>p.waitForFunction(id=>document.querySelector('#app')?.dataset.screen===id,id,{timeout:8500,polling:50});
const saved=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('roofstep.dispatch.v3')));
const action=(p,a,v)=>p.locator('[data-action="'+a+'"]'+(v==null?'':'[data-value="'+v+'"]')+':visible').last();
async function tap(p,a,v){const el=action(p,a,v);await el.click({timeout:4500});}
async function move(p,l,step,mobile=false){const {boardGeometry}=await import('../src/render.mjs');const r=await p.locator('#board').boundingBox();const {x,y}=boardGeometry(l,r.width,r.height).xy(step[1],step[2]);if(mobile)await p.touchscreen.tap(r.x+x,r.y+y);else await p.mouse.click(r.x+x,r.y+y);await p.waitForTimeout(100);}
const delay=p=>p.waitForTimeout(190);
module.exports={root,ev,launch,host,track,state,saved,action,tap,move,delay};
