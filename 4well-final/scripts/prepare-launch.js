'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),value=process.env.SITE_URL;
if(!value||!process.argv.includes('--confirm-ready')){console.error('Set SITE_URL to your verified production HTTPS origin and pass --confirm-ready after reviewing the policies, business details and portfolio.');process.exit(1);}
const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.pathname!=='/'||u.search||u.hash||u.hostname.endsWith('.example')||u.hostname.endsWith('.invalid')||u.hostname==='localhost')throw new Error('Use a genuine HTTPS production origin.');
const base=u.origin,pages=['index.html','privacy.html','terms.html','cookies.html','refunds.html'];
for(const name of pages){const p=path.join(root,name);let h=fs.readFileSync(p,'utf8');const address=base+(name==='index.html'?'/':'/'+name);
 h=h.replace(/<meta name="robots" content="noindex, nofollow">/g,'<meta name="robots" content="index, follow">').replace(/<link rel="canonical"[^>]+>\s*/g,'').replace('</head>','<link rel="canonical" href="'+address+'">\n</head>');
 if(name==='index.html')h=h.replace(/(<meta property="og:image" content=")[^"]+"/,'$1'+base+'/assets/social-preview.png"');
 fs.writeFileSync(p,h);
}
fs.writeFileSync(path.join(root,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.map(name=>'  <url><loc>'+base+(name==='index.html'?'/':'/'+name)+'</loc></url>').join('\n')+'\n</urlset>\n');
fs.writeFileSync(path.join(root,'robots.txt'),'User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+base+'/sitemap.xml\n');
console.log('Canonical links and sitemap generated for '+base);
