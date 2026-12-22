const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const css=fs.readFileSync('style.css','utf8'),app=fs.readFileSync('app.js','utf8'),html=fs.readFileSync('index.html','utf8');
test('main clips overflow without creating a scrolling ancestor; stage is sticky',()=>{
 assert.match(css,/main\{overflow:visible;overflow:clip\}/);
 assert.match(css,/\.hero::before\{[^}]*top:var\(--stage-height[^}]*bottom:0/);
 assert.match(css,/\.stage\{[^}]*position:sticky/);
});
test('hero and journey route use measured matching endpoints and always-visible baseline',()=>{
 assert.match(app,/hero\.offsetHeight\+'px'/);
 assert.match(app,/stage\.offsetHeight\+'px'/);
 const base=html.match(/class="path-base" d="([^"]+)"/)[1],trace=html.match(/id="path-trace" d="([^"]+)"/)[1];
 assert.equal(base,trace);assert.match(base,/^M720 0/);
});
