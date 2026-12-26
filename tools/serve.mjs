// Local-only static server: run from extracted source root; never publishes.
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url)), port=Number(process.env.PORT??4173);
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.mp4':'video/mp4'};
http.createServer(async(req,res)=>{
 try{
   if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);res.end();return}
   const rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/,''), file=path.resolve(root,rel.endsWith('/')||!rel?rel+'index.html':rel);
   if(path.relative(root,file).startsWith('..'))throw Error();
   const b=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]??'application/octet-stream','Cache-Control':'no-store','Content-Length':b.length});res.end(req.method==='HEAD'?undefined:b);
 }catch{res.writeHead(404);res.end('Not found')}
}).listen(port,'127.0.0.1',()=>console.log('Roofstep: http://127.0.0.1:'+port+'/'));
