const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('config.js','utf8'),context={window:{}};vm.runInNewContext(source,context);
const {portfolio:p,brandDirectory:b}=context.window.FOURWELL;
test('all seven portfolio categories and approved assets are packaged',()=>{
 const html=fs.readFileSync('index.html','utf8');
 for(const [key,count] of Object.entries({design:28,reels:9,influencers:5,personal:3,menus:2,campaigns:1,brands:20})){
   assert.equal(p[key].length,count);assert.ok(html.includes('data-category="'+key+'"'));
 }
 let art=0;for(const key of ['design','personal','menus'])for(const item of p[key]){assert.ok(b[item.brand]);for(const image of item.images){assert.ok(fs.statSync(image).size>0,image);art++;}}assert.equal(art,104);
 for(const id of p.brands)assert.ok(fs.statSync(b[id].logo).size>0);
});
test('pending projects and unsupported claims are absent',()=>{
 for(const id of ['DVlcxgYCIgP','DgAMl-JADbT','DbAuWjJACMJ'])assert.ok(!source.includes(id));
 assert.ok(!p.brands.includes('vybe'));assert.equal(p.campaigns[0].brand,'monk');assert.equal(p.campaigns[0].target,'500+');assert.match(p.campaigns[0].metric,/target, not actual/);
 assert.equal(p.menus.find(x=>x.brand==='vybe').images.length,6);
 for(const key of ['reels','influencers'])for(const item of p[key])assert.match(item.url,/^https:\/\/www.instagram.com\/reel\/[\w-]+\/$/);
});
test('refinements keep Momentum logo only and implement square previews, compact reels, paired menus and hover easing',()=>{
 assert.ok(p.brands.includes('momentum'));
 assert.ok(!p.design.some(x=>x.brand==='momentum'));
 const js=fs.readFileSync('app.js','utf8'),css=fs.readFileSync('style.css','utf8');
 assert.match(css,/\.work \.work-art-image\{aspect-ratio:1\/1\}/);
 assert.match(css,/\.work \.work-logo-mark\.logo-circle\{border-radius:50%\}/);
 assert.match(css,/\.work \.work-menu-grid\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
 assert.match(js,/editorialReels\(entries,category\)/);
 assert.match(js,/r\.hover \? 0\.28 : 1/);
 assert.doesNotMatch(js,/!r\.width\|\|r\.hover/);
 assert.ok(!js.includes('mh-g01'));
});
