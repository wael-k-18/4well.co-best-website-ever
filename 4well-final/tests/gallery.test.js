const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8'),js=fs.readFileSync('well.js','utf8'),css=fs.readFileSync('style.css','utf8'),app=fs.readFileSync('app.js','utf8');
test('four pillars and functional Explore destination',()=>{
 for(const pillar of ['Strategy','Content','Branding','Growth'])assert.match(html,new RegExp('class="pillar-out[^"]*"[^>]*>.*?'+pillar));
 assert.match(html,/href="#about" class="well-explore"/);assert.match(html,/id="about"/);
});
test('expected room geometry and projected path are present',()=>{
 assert.match(js,/const room=\[/);assert.match(js,/function project\(/);assert.match(js,/500 925 500 1002/);
 assert.match(app,/hero\.offsetHeight\+'px'/);
});
test('service details only use click or keyboard native disclosures',()=>{
 assert.equal((html.match(/<details class="service-more">/g)||[]).length,4);
 assert.equal((html.match(/>Learn more <span/g)||[]).length,4);
 assert.doesNotMatch(html,/data-service="[^"]*" class="text-link" data-cursor="Connect"/);
});
test('background-filtered logo, spacing and public email',()=>{
 assert.match(css,/filter:url\(#logo-ink\)/);assert.match(html,/class="logo-name">fourwell\.co/);
 assert.match(css,/letter-spacing:normal;font-kerning:normal/);assert.match(html,/href="mailto:fourwell\.co@gmail\.com"/);
 assert.match(fs.readFileSync('config.js','utf8'),/deliveryEnabled: false/);
});
