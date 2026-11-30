import http from 'node:http';
import {readFile, stat} from 'node:fs/promises';
import {join, resolve, extname, sep} from 'node:path';
const root=resolve(import.meta.dirname, '..',process.argv.includes('--dist')?'dist':'');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.json':'application/json'};
http.createServer(async(req,res)=>{
 let path; try{path=decodeURI(new URL(req.url,'http://localhost').pathname)}catch{res.writeHead(400).end();return}
 const file=resolve(root, '.'+path); if(file!==root&&!file.startsWith(root+sep)){res.writeHead(403).end();return}
 try {const fp=(await stat(file)).isDirectory()?join(file,'index.html'):file;
 const data=await readFile(fp);res.writeHead(200,{'Content-Type':types[extname(fp)]||'application/octet-stream','Cache-Control':'no-store'}).end(data);
 }catch{try{const data=await readFile(join(root,'index.html'));res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(data)}catch{res.writeHead(404).end('Not found')}}
}).listen(4173,()=>console.log('Daymark TEST on http://localhost:4173'));
