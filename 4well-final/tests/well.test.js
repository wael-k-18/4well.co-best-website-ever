const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
test('well creates independent stone meshes and explodes/reassembles on hover',()=>{
 let buffers=0,draws=[],offset=[0,0,0],callback=null;
 const gl={VERTEX_SHADER:1,FRAGMENT_SHADER:2,COMPILE_STATUS:3,LINK_STATUS:4,DEPTH_TEST:5,ARRAY_BUFFER:6,STATIC_DRAW:7,FLOAT:8,TRIANGLES:9,COLOR_BUFFER_BIT:10,DEPTH_BUFFER_BIT:11,createShader:()=>({}),shaderSource(){},compileShader(){},getShaderParameter:()=>true,createProgram:()=>({}),attachShader(){},linkProgram(){},getProgramParameter:()=>true,useProgram(){},enable(){},getAttribLocation:(_p,k)=>k,getUniformLocation:(_p,k)=>k,createBuffer(){buffers++;return{}},bindBuffer(){},bufferData(_a,data){assert.ok(data.length>0);assert.ok(data.every(Number.isFinite))},enableVertexAttribArray(){},vertexAttribPointer(){},uniform3fv(k,v){if(k==='offset')offset=[...v]},uniform1f(){},uniformMatrix4fv(_k,_transpose,v){assert.ok(v.every(Number.isFinite))},drawArrays(){draws.push(offset)},viewport(){},clear(){},clearColor(){}};
 function el(){return{hidden:false,style:{},callbacks:{},clientWidth:1200,clientHeight:800,offsetHeight:800,addEventListener(k,f){this.callbacks[k]=f},setAttribute(){},getBoundingClientRect(){return{left:0,top:0,width:1200,height:800}}}}
 const ids={well:el(),stage:el(),'well-hit':el(),'well-fallback':el(),'ground-shadow':el()};ids.well.getContext=()=>gl;
 const context={console,Math,Float32Array,document:{hidden:false,getElementById:k=>ids[k],querySelector:()=>({offsetHeight:1120}),addEventListener(){}},window:{},matchMedia:()=>({matches:false}),devicePixelRatio:1,scrollY:0,innerWidth:1200,addEventListener(){},requestAnimationFrame(f){callback=f;return 1},cancelAnimationFrame(){callback=null}};
 vm.createContext(context);vm.runInContext(fs.readFileSync('well.js','utf8'),context);
 assert.equal(buffers,54);function frame(t){draws=[];const next=callback;callback=null;next(t);return draws}
 let base=frame(100);assert.equal(base.length,54);assert.ok(base.every(a=>a.every(x=>Math.abs(x)<.00001)));
 ids['well-hit'].callbacks.pointerenter({pointerType:'mouse'});let spread;for(let i=0;i<50;i++)spread=frame(116+i*16);
 assert.ok(spread.some(a=>Math.hypot(...a)>.4));
 ids['well-hit'].callbacks.pointerleave({pointerType:'mouse'});let end;for(let i=0;i<150&&callback;i++)end=frame(916+i*16);
 assert.ok(end.every(a=>a.every(x=>Math.abs(x)<.01)));
});
