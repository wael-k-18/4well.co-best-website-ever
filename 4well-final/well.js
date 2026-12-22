(() => {
'use strict';
const canvas=document.getElementById('well'), stage=document.getElementById('stage'), hit=document.getElementById('well-hit'), fallback=document.getElementById('well-fallback');
const interaction=document.getElementById('well-interaction'), explore=document.getElementById('well-explore'), trail=document.getElementById('hero-path-line');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'high-performance',premultipliedAlpha:false});
const fail=()=>{fallback.hidden=false;canvas.hidden=true;if(interaction)interaction.hidden=true;hit.hidden=true};
if(!gl){fail();return}
const V=`
attribute vec3 position;attribute vec3 normal;
uniform mat4 vp;uniform vec3 offset;uniform float angle;
varying vec3 world;varying vec3 norm;varying vec3 original;
void main(){float c=cos(angle),s=sin(angle);mat3 r=mat3(c,0.,-s,0.,1.,0.,s,0.,c);world=r*(position+offset);norm=normalize(r*normal);original=position;gl_Position=vp*vec4(world,1.);}
`;
const F=`
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 world;varying vec3 norm;varying vec3 original;
uniform vec3 eye;uniform vec3 base;uniform float interior;uniform float expansion;
float hash(vec3 p){p=fract(p*.1031+vec3(.14,.24,.51));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){
 // Architectural surfaces are shaded in world space, including a soft floor contact shadow.
 if(interior>1.5){
   vec2 q=vec2(dot(world.xz,vec2(.921061,-.389418)),dot(world.xz,vec2(.389418,.921061)));
   float floorSurface=step(2.5,interior);
   float sideEdge=1.-smoothstep(0.,1.9,5.8-abs(q.x));
   float backEdge=1.-smoothstep(0.,1.5,q.y+4.7);
   float seam=1.-smoothstep(0.,1.3,world.y+.04);
   float glow=exp(-.045*dot(q-vec2(-.65,0.),q-vec2(-.65,0.)));
   vec3 deep=vec3(.165,.022,.033), red=vec3(.43,.087,.112);
   vec3 col=mix(deep,red,glow*.88+.12);
   if(floorSurface>.5){
     float radius=length(q-vec2(.38,-.28));
     float contact=(1.-smoothstep(1.75+expansion*.2,2.95+expansion*.6,radius))*(.67-expansion*.17);
     vec2 castPos=(q-vec2(1.05,-.32))/vec2(1.18,.82);
     float castShadow=(1.-smoothstep(1.15,3.4,length(castPos)))*(.53-expansion*.10);
     col*=1.-max(contact,castShadow);
     col=mix(col,deep,max(backEdge,sideEdge)*.65);
   }else{
     float wallGlow=exp(-.044*(q.x*q.x+(world.y-3.)*(world.y-3.)));
     col=mix(deep,red,wallGlow*.77);
     col=mix(col,deep,max(seam,sideEdge)*.65);
     if(abs(norm.y)>.5)col*=.63;
     if(abs(dot(norm.xz,vec2(.921061,-.389418)))>.5)col*=.90;
   }
   float grain=noise(world*30.)*.014;
   gl_FragColor=vec4(col+grain,1.);return;
 }
 vec3 n=normalize(norm),l=normalize(vec3(-.66,.88,.48)),v=normalize(eye-world);
 float micro=noise(original*31.5),grain=noise(original*7.6),vein=noise(original*3.8);
 float speck=.935+micro*.052+grain*.075+vein*.040;
 float diffuse=max(dot(n,l),0.);float fill=max(dot(n,normalize(vec3(.87,.32,-.55))),0.)*.12;
 float vertical=.80+.20*clamp(original.y/2.2,0.,1.);
 float inside=clamp((1.92-length(original.xz))*3.0,0.,.75);
 float rim=pow(1.-max(dot(n,v),0.),3.);
 vec3 light=vec3(.39,.33,.30)+diffuse*vec3(.65,.64,.60)+fill;
 vec3 col=base*light*speck*vertical*(1.-inside*.50)+rim*vec3(.055,.041,.03);
 if(interior>.5){float ripple=noise(original*18.);col=base*(.55+.18*ripple)+pow(max(dot(reflect(-l,n),v),0.),22.)*.13;}
 gl_FragColor=vec4(pow(max(col,vec3(0.0)),vec3(.80)),1.);
}
`;
function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
let program;
try{program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,V));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,F));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));}
catch(error){console.error(error);fail();return}
gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
const loc={position:gl.getAttribLocation(program,'position'),normal:gl.getAttribLocation(program,'normal')};
['vp','offset','angle','eye','base','interior','expansion'].forEach(k=>loc[k]=gl.getUniformLocation(program,k));
const norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)); const mix=(a,b,t)=>a+(b-a)*t;
function mesh(arr){let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);return{buffer:b,count:arr.length/6}}
function vertex(arr,p,n){arr.push(...p,...n)}
function triangle(arr,a,b,c,n){vertex(arr,a,n);vertex(arr,b,n);vertex(arr,c,n)}
function quad(arr,a,b,c,d,n){triangle(arr,a,b,c,n);triangle(arr,a,c,d,n)}
// Actual beveled curved wedge geometry: eight profile points, eight arc segments,
// individual end caps and staggered mortar joints. Each wedge has its own buffer.
function brick(start,end,inner,outer,bottom,top,seed){
 let arr=[],bevel=.079,segments=24;
 // Rounded fillets replace the original single planar chamfer, preserving all brick dimensions.
 const profile=[],profileNormals=[];
 const corners=[[outer-bevel,bottom+bevel,-Math.PI/2],[outer-bevel,top-bevel,0],[inner+bevel,top-bevel,Math.PI/2],[inner+bevel,bottom+bevel,Math.PI]];
 for(const [r,y,startAngle] of corners){for(let k=0;k<=4;k++){const a=startAngle+k*Math.PI/8;profile.push([r+bevel*Math.cos(a),y+bevel*Math.sin(a)]);profileNormals.push([Math.cos(a),Math.sin(a)]);}}
 const count=profile.length;
 const p=(k,t)=>{let [r,y]=profile[k];const angle=mix(start,end,t),irregular=.004*Math.sin(angle*17.2+seed*2.2+k*.73)*Math.sin(t*Math.PI);return[(r+irregular)*Math.cos(angle),y+irregular*.7,(r+irregular)*Math.sin(angle)]};
 for(let s=0;s<segments;s++){
  const t=s/segments,u=(s+1)/segments,ang=mix(start,end,(t+u)/2);
  for(let k=0;k<count;k++){let j=(k+1)%count,a=p(k,t),b=p(k,u),c=p(j,u),d=p(j,t);
   const pn=(i,frac)=>{const [nr,ny]=profileNormals[i],a=mix(start,end,frac);return[nr*Math.cos(a),ny,nr*Math.sin(a)]};
   vertex(arr,a,pn(k,t));vertex(arr,b,pn(k,u));vertex(arr,c,pn(j,u));vertex(arr,a,pn(k,t));vertex(arr,c,pn(j,u));vertex(arr,d,pn(j,t));
  }
 }
 for(let endSide of [0,1]){
  const ang=endSide?end:start,n=endSide?[-Math.sin(ang),0,Math.cos(ang)]:[Math.sin(ang),0,-Math.cos(ang)];
  for(let k=1;k<count-1;k++)triangle(arr,p(0,endSide),p(k,endSide),p(k+1,endSide),n);
 }
 return mesh(arr);
}
function disk(radius,y){const a=[];for(let i=0;i<64;i++){let t=i*Math.PI/32,u=(i+1)*Math.PI/32;triangle(a,[0,y,0],[radius*Math.cos(t),y,radius*Math.sin(t)],[radius*Math.cos(u),y,radius*Math.sin(u)],[0,1,0]);}return mesh(a)}
const blocks=[], N=12, ringHeight=.54;
for(let row=0;row<4;row++){
 const outer=row===3?2.26:2.14+(row===0?.025:0),inner=row===3?1.46:1.52;
 for(let i=0;i<N;i++){
  let seed=row*N+i,angle=(i+(row%2)*.5)*Math.PI*2/N,half=Math.PI/N-.013;
  let bottom=.04+row*ringHeight,top=bottom+ringHeight-.029;
  // Intrinsic variation is subtle: this is a sculptural object, not a game texture.
  let shade=.93+.045*Math.sin(seed*3.5)+.022*Math.cos(seed*1.7);
  blocks.push({mesh:brick(angle-half,angle+half,inner,outer,bottom,top,seed),angle,row,seed,material:[.974*shade,.896*shade,.783*shade],spread:0,lift:0});
 }
}
const water=disk(1.60,.22);
function roomSurface(coords,n){
 const c=Math.cos(.4),s=Math.sin(.4),r=([x,y,z])=>[c*x+s*z,y,-s*x+c*z];
 const arr=[];quad(arr,...coords.map(r),r(n));return mesh(arr);
}
const room=[
 [roomSurface([[-5.8,-.04,-4.7],[5.8,-.04,-4.7],[5.8,-.04,28],[-5.8,-.04,28]],[0,1,0]),3],
 [roomSurface([[-5.8,-.04,-4.7],[-5.8,9,-4.7],[5.8,9,-4.7],[5.8,-.04,-4.7]],[0,0,1]),2],
 [roomSurface([[-5.8,-.04,-4.7],[-5.8,-.04,28],[-5.8,9,28],[-5.8,9,-4.7]],[1,0,0]),2],
 [roomSurface([[5.8,-.04,-4.7],[5.8,9,-4.7],[5.8,9,28],[5.8,-.04,28]],[-1,0,0]),2],
 [roomSurface([[-5.8,9,-4.7],[-5.8,9,28],[5.8,9,28],[5.8,9,-4.7]],[0,-1,0]),2]
];
function project(p,m){const x=p[0],y=p[1],z=p[2],w=m[3]*x+m[7]*y+m[11]*z+m[15];return[500+500*(m[0]*x+m[4]*y+m[8]*z+m[12])/w,500-500*(m[1]*x+m[5]*y+m[9]*z+m[13])/w]}
function setOpen(open){interaction?.classList.toggle('is-open',open);hit.setAttribute('aria-expanded',String(open));}
function mul(a,b){let o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o}
function perspective(fov,aspect,n,f){let q=1/Math.tan(fov/2),k=1/(n-f);return new Float32Array([q/aspect,0,0,0,0,q,0,0,0,0,(f+n)*k,-1,0,0,2*f*n*k,0])}
function lookAt(eye,target){let z=norm(sub(eye,target)),x=norm(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1])}
function draw(m,offset,angle,base,interior=0){gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);gl.enableVertexAttribArray(loc.position);gl.vertexAttribPointer(loc.position,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(loc.normal);gl.vertexAttribPointer(loc.normal,3,gl.FLOAT,false,24,12);gl.uniform3fv(loc.offset,offset);gl.uniform1f(loc.angle,angle);gl.uniform3fv(loc.base,base);gl.uniform1f(loc.interior,interior);gl.drawArrays(gl.TRIANGLES,0,m.count)}
let width=0,height=0,aspect=1,mouse=[0,0],targetMouse=[0,0],hover=false,pinned=false,amount=0,progress=0,actualProgress=0,visible=true,last=0,raf=0,nearAngle=0;
function resize(){let d=Math.min(Math.max(devicePixelRatio||1,1.75),2.5,Math.sqrt(5000000/Math.max(1,stage.clientWidth*stage.clientHeight)));width=Math.round(stage.clientWidth*d);height=Math.round(stage.clientHeight*d);if(!width||!height)return;canvas.width=width;canvas.height=height;aspect=width/height;gl.viewport(0,0,width,height);request()}
function updateScroll(){progress=reduced?0:clamp(scrollY/Math.max(1,document.querySelector('.hero').offsetHeight-stage.offsetHeight));request()}
function request(){if(!raf&&visible)raf=requestAnimationFrame(render)}
function render(now){
 raf=0;if(!visible||document.hidden)return;if(!width||!height)return;
 const dt=last?Math.min(.05,(now-last)/1000):.016;last=now;const ease=1-Math.exp(-dt*7);
 amount=mix(amount,reduced?(pinned||hover?1:0):(pinned||hover?1:0),reduced?1:ease);
 actualProgress=mix(actualProgress,progress,reduced?1:ease);
 mouse=mouse.map((x,i)=>mix(x,targetMouse[i],reduced?0:ease*.7));
 // Centered composition. Extra camera distance on portrait viewports prevents clipping.
 const mobile=aspect<.85, distance=(mobile?12.6*Math.max(1,.85/aspect):12.0)+actualProgress*2.1;
 const azimuth=.40+mouse[0]*.19, elevation=.49+mouse[1]*.04+actualProgress*.09;
 const target=[0,1.06+actualProgress*.55,0],eye=[Math.sin(azimuth)*distance*Math.cos(elevation),target[1]+distance*Math.sin(elevation),Math.cos(azimuth)*distance*Math.cos(elevation)];
 const vp=mul(perspective(.59,aspect,.1,100),lookAt(eye,target));
 gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniformMatrix4fv(loc.vp,false,vp);gl.uniform3fv(loc.eye,eye);
 gl.uniform1f(loc.expansion,amount);
 for(let i=0;i<room.length;i++){if(i===4&&eye[1]>=8.9)continue;const [surface,mode]=room[i];draw(surface,[0,0,0],0,[0,0,0],mode);}
 draw(water,[0,0,0],0,[.23,.049,.067],1);
 if(trail){const [x,y]=project([Math.sin(azimuth)*2.17,.025,Math.cos(azimuth)*2.17],vp);
 trail.setAttribute('d',`M${x.toFixed(2)} ${(y-8).toFixed(2)} C${(x+16).toFixed(2)} ${(y+(1000-y)*.32).toFixed(2)} 500 925 500 1002`);}
 
 const t=reduced?0:now*.001;const angle=0;
 for(const b of blocks){
  const proximity=.5+.5*Math.cos(b.angle-nearAngle),weight=.65+.35*proximity;
  let spread=amount*(.21+.13*b.row+.22*proximity),lift=amount*(b.row*.19+.13*weight*Math.sin(b.seed*2.1+1.3));
  if(!reduced){lift+=amount*Math.sin(t*1.55+b.seed*.41)*.045;spread+=amount*Math.sin(t*.8+b.seed*.7)*.035;}
  draw(b.mesh,[Math.cos(b.angle)*spread,lift,Math.sin(b.angle)*spread],angle,b.material);
 }
 const shadow=document.getElementById('ground-shadow');shadow.style.opacity=(1-amount*.22-actualProgress*.35).toFixed(2);shadow.style.top=((mobile?69:77)+actualProgress*4)+'%';
 if((!reduced&&amount>.001&&(hover||pinned))||Math.abs(amount-(pinned||hover?1:0))>.001||Math.abs(actualProgress-progress)>.001||(!reduced&&mouse.some((x,i)=>Math.abs(x-targetMouse[i])>.002)))request();
}
stage.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse')return;const r=stage.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2);
 targetMouse=[clamp(x,-1,1),clamp(y,-1,1)];nearAngle=Math.atan2(y,x);
 request();
},{passive:true});
hit.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;setOpen(true);request();}});
hit.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&(!explore||!explore.contains(e.relatedTarget))){hover=false;pinned=false;setOpen(false);request();}});
explore?.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;setOpen(true);request();}});
explore?.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&e.relatedTarget!==hit&&!hit.contains(e.relatedTarget)){hover=false;pinned=false;setOpen(false);request();}});
hit.addEventListener('click',e=>{if(hover||e.detail===0&&pinned){explore?.click();return;}pinned=!pinned;setOpen(pinned);request();});
hit.addEventListener('focus',()=>{if(hit.matches(':focus-visible')){pinned=true;setOpen(true);request();}});
interaction?.addEventListener('focusout',e=>{if(!interaction.contains(e.relatedTarget)){pinned=false;if(!hover)setOpen(false);request();}});
explore?.addEventListener('click',()=>{hover=false;pinned=false;setOpen(false);request();});
stage.addEventListener('pointerleave',()=>{hover=false;pinned=false;setOpen(false);targetMouse=[0,0];request()});
addEventListener('scroll',updateScroll,{passive:true});addEventListener('resize',resize,{passive:true});
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)request();else if(raf){cancelAnimationFrame(raf);raf=0;}},{threshold:0}).observe(stage);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)request()});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(raf)cancelAnimationFrame(raf);fail()});
resize();updateScroll();request();
})();
