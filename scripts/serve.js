'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),port=Number(process.env.PORT||8080);
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.jpeg':'image/jpeg','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.xml':'application/xml','.txt':'text/plain','.mp4':'video/mp4','.m4a':'audio/mp4'};
http.createServer((req,res)=>{
 try{
  const requestPath=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(requestPath.startsWith('/api/')){res.writeHead(503,{'Content-Type':'application/json'});return res.end(JSON.stringify({error:'Email delivery is disabled in local preview.'}));}
  let file=path.resolve(root,'.'+(requestPath==='/'?'/index.html':requestPath));
  const relative=path.relative(root,file);
  if(relative.startsWith('..')||path.isAbsolute(relative)||relative.split(path.sep).some(x=>x.startsWith('.'))||!(/^(assets[\\/]|(?:index|404|privacy|terms|cookies|refunds)\.html$|(?:style|legal)\.css$|(?:well|app|config)\.js$|(?:robots\.txt|sitemap\.xml)$)/.test(relative))){res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'});return fs.createReadStream(path.join(root,'404.html')).pipe(res);}
  let status=200;if(!fs.existsSync(file)||!fs.statSync(file).isFile()){file=path.join(root,'404.html');status=404;}
  res.writeHead(status,{'Content-Type':types[path.extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff'});fs.createReadStream(file).pipe(res);
 }catch{res.writeHead(400);res.end('Bad request')}
}).listen(port,'127.0.0.1',()=>console.log('Fourwell preview: http://localhost:'+port));
