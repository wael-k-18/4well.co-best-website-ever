'use strict';
const fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'..'),dist=path.join(root,'dist');
fs.rmSync(dist,{recursive:true,force:true});fs.mkdirSync(dist);
for(const name of ['index.html','404.html','privacy.html','terms.html','cookies.html','refunds.html','style.css','legal.css','config.js','well.js','app.js','robots.txt','sitemap.xml','customHttp.yml'])fs.copyFileSync(path.join(root,name),path.join(dist,name));
fs.cpSync(path.join(root,'assets'),path.join(dist,'assets'),{recursive:true});
console.log('Static production assets copied to dist/. Server API stays in api/.');
