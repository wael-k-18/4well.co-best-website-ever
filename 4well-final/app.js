(() => {
'use strict';
const $=id=>document.getElementById(id), config=window.FOURWELL||{}, reduced=matchMedia('(prefers-reduced-motion: reduce)').matches, fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
// Header navigation and hover background: the active colour follows the pointer, not one CTA.
const header=$('site-header'),nav=$('navigation'),navItems=[...nav.querySelectorAll('a')],back=$('nav-back');
function highlight(item,indicator,container,items,cls){
 const p=container.getBoundingClientRect(),r=item.getBoundingClientRect();
 indicator.style.transform='translate('+(r.left-p.left)+'px,'+(r.top-p.top)+'px)';
 indicator.style.width=r.width+'px';indicator.style.height=r.height+'px';indicator.style.opacity='1';
 if(cls)items.forEach(a=>a.classList.toggle(cls,a===item));
}
function clearNav(){back.style.opacity='0';navItems.forEach(a=>a.classList.remove('nav-hover'))}
navItems.forEach(a=>{a.addEventListener('mouseenter',()=>highlight(a,back,nav,navItems,'nav-hover'));a.addEventListener('focus',()=>highlight(a,back,nav,navItems,'nav-hover'));a.addEventListener('blur',clearNav);a.addEventListener('click',()=>{nav.classList.remove('open');$('menu-toggle').setAttribute('aria-expanded','false');$('menu-toggle').querySelector('span').textContent='+'})});
nav.addEventListener('mouseleave',clearNav);
$('menu-toggle').addEventListener('click',()=>{const open=nav.classList.toggle('open');$('menu-toggle').setAttribute('aria-expanded',String(open));$('menu-toggle').querySelector('span').textContent=open?'−':'+'});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');$('menu-toggle').setAttribute('aria-expanded','false');$('menu-toggle').querySelector('span').textContent='+';$('menu-toggle').focus()}});
const trace=$('path-trace');let traceLength=0;
try{traceLength=trace.getTotalLength();trace.style.strokeDasharray=traceLength;trace.style.strokeDashoffset=traceLength;}catch{}
let scrollRaf=0;
function syncPath(){const hero=document.querySelector('.hero');const stage=$('stage');document.querySelector('.journey-line').style.top=hero.offsetHeight+'px';hero.style.setProperty('--stage-height',stage.offsetHeight+'px');}
syncPath();addEventListener('resize',syncPath,{passive:true});if('ResizeObserver' in window){new ResizeObserver(syncPath).observe(document.querySelector('.hero'));}
function scrollVisual(){scrollRaf=0;header.classList.toggle('scrolled',scrollY>50);const denom=Math.max(1,document.documentElement.scrollHeight-innerHeight);if(traceLength)trace.style.strokeDashoffset=traceLength*(1-clamp((scrollY+innerHeight*.35)/denom));}
addEventListener('scroll',()=>{if(!scrollRaf)scrollRaf=requestAnimationFrame(scrollVisual)},{passive:true});scrollVisual();
if(!reduced&&'IntersectionObserver' in window){document.documentElement.classList.add('motion-ready');const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));}
// Cursor: one spring-smoothed interaction shape, with native text cursor preserved.
if(fine&&!reduced){
 document.documentElement.classList.add('cursor-enabled');const cursor=$('cursor'), label=$('cursor-text');let x=0,y=0,tx=0,ty=0,raf=0,seen=false;
 function follow(){raf=0;x+=(tx-x)*.24;y+=(ty-y)*.24;cursor.style.transform='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0) translate(-50%,-50%)';if(Math.abs(tx-x)+Math.abs(ty-y)>.08)raf=requestAnimationFrame(follow)}
 function move(e){if(e.pointerType!=='mouse')return;tx=e.clientX;ty=e.clientY;if(!seen){seen=true;x=tx;y=ty}
 const target=e.target.closest('a,button,summary,.portfolio-card,.choices label');
 const isInput=e.target.closest('input:not([type=checkbox]),textarea,select');
 cursor.classList.toggle('is-hidden',Boolean(isInput));cursor.classList.add('is-visible');
 cursor.classList.toggle('is-active',Boolean(target&&!isInput));
 label.textContent=target?.dataset.cursor|| (target?.matches('summary')?'More +':target?.classList.contains('portfolio-card')?'View':'Open');
 if(!raf)raf=requestAnimationFrame(follow);
 }
 document.addEventListener('pointermove',move,{passive:true});document.documentElement.addEventListener('pointerleave',()=>cursor.classList.remove('is-visible'));
 addEventListener('pointerdown',()=>cursor.classList.add('is-down'));addEventListener('pointerup',()=>cursor.classList.remove('is-down'));
 addEventListener('blur',()=>cursor.classList.remove('is-visible','is-down'));
}
// Disclosure: pointer hover reveals, keyboard and touch retain native details/summary interaction.
document.querySelectorAll('.pillar').forEach(p=>{let timer=0;p.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse'||!fine)return;clearTimeout(timer);timer=setTimeout(()=>{p.open=true},120)});p.addEventListener('pointerleave',e=>{if(e.pointerType!=='mouse'||!fine)return;clearTimeout(timer);timer=setTimeout(()=>{if(!p.contains(document.activeElement))p.open=false},150)});});
// Optional audio, no media requests or autoplay before a real user gesture.
let audio,master,playing=false,userMuted=false,started=false,busy=false;
function makeAudio(){
 const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)throw Error('Audio unavailable');
 audio=new Ctx();master=audio.createGain();master.gain.value=0;master.connect(audio.destination);
 const buffer=audio.createBuffer(1,Math.floor(audio.sampleRate*4),audio.sampleRate),data=buffer.getChannelData(0);let v=0;
 for(let i=0;i<data.length;i++){v=(v+(Math.random()*2-1)*.04)*.975;data[i]=v;}
 const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();source.buffer=buffer;source.loop=true;filter.type='lowpass';filter.frequency.value=420;gain.gain.value=.12;source.connect(filter);filter.connect(gain);gain.connect(master);source.start();
 [55,82.41,110].forEach((frequency,i)=>{const osc=audio.createOscillator(),g=audio.createGain();osc.frequency.value=frequency;osc.type='sine';g.gain.value=.008/(i+1);osc.connect(g);g.connect(master);osc.start();});
}
async function sound(on){if(busy)return;busy=true;
 try{if(!audio){makeAudio();}await audio.resume();playing=on;started=true;master.gain.setTargetAtTime(on?.65:0,audio.currentTime,.4);$('sound').setAttribute('aria-pressed',String(on));$('sound-label').textContent=on?'Sound on':'Sound off';}
 catch(error){$('sound-label').textContent='Sound unavailable';$('sound').disabled=true;}finally{busy=false;}
}
$('sound').addEventListener('click',()=>{userMuted=playing;void sound(!playing)});
document.addEventListener('click',e=>{if(!started&&!userMuted&&!e.target.closest('#sound'))void sound(true)});
document.addEventListener('keydown',e=>{if(!started&&!userMuted&&(e.key==='Enter'||e.key===' ')&&!e.target.closest('input,textarea,#sound'))void sound(true)});
document.addEventListener('visibilitychange',()=>{if(audio&&master)master.gain.setTargetAtTime(document.hidden||!playing?0:.65,audio.currentTime,.3)});
// Portfolio configuration. Only actual local assets are loaded; no fake clients.
const tabs=[...document.querySelectorAll('.work-tabs button')],tabBack=$('tab-back'),tabGroup=tabBack.parentElement,viewport=$('portfolio-viewport'),track=$('portfolio-track'),dialog=$('project-dialog');
const categoryLabels={design:'Graphic design',reels:'Reels',brands:'Brands'};
let activeCategory='design',paused=false,carouselActive=false,drag=null,lastScroll=0,dialogTrigger=null,loopWidth=0,autoCarry=0;
const safeAsset=src=>typeof src==='string'&&/^assets\/[a-zA-Z0-9_./%() -]+$/.test(src)&&!src.includes('..');
function mediaFor(item,category,preview=false){
 if(category==='reels'&&safeAsset(item.src)){
   if(preview&&safeAsset(item.poster)){let i=document.createElement('img');i.src=item.poster;i.alt=item.alt||item.title;i.loading='lazy';return i;}
   let v=document.createElement('video');v.src=item.src;v.preload='metadata';v.playsInline=true;v.muted=preview;v.loop=preview;v.controls=!preview;v.setAttribute('aria-label',item.alt||item.title);return v;
 }
 let i=document.createElement('img');i.src=item.src;i.alt=item.alt||item.title;i.loading='lazy';i.decoding='async';return i;
}
function showProject(item,category,trigger){
 dialogTrigger=trigger;const from=trigger.getBoundingClientRect();$('project-title').textContent=item.title;$('project-description').textContent=item.description||'';$('project-media').replaceChildren(mediaFor(item,category));
 dialog.showModal();document.body.style.overflow='hidden';const to=dialog.getBoundingClientRect();
 if(!reduced&&dialog.animate&&to.width&&to.height)dialog.animate([{transformOrigin:'top left',transform:'translate('+(from.left-to.left)+'px,'+(from.top-to.top)+'px) scale('+from.width/to.width+','+from.height/to.height+')',opacity:.7},{transform:'none',opacity:1}],{duration:350,easing:'cubic-bezier(.2,.8,.2,1)'});
 $('dialog-close').focus();
}
$('dialog-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
dialog.addEventListener('close',()=>{$('project-media').replaceChildren();document.body.style.overflow='';dialogTrigger?.focus()});
function makeCard(item,category){
 const b=document.createElement('button');b.type='button';b.className='portfolio-card';b.dataset.kind=category;b.dataset.cursor=category==='reels'?'Play':'View';
 b.append(mediaFor(item,category,true));const title=document.createElement('span');title.className='card-title';const name=document.createElement('span');name.textContent=item.title;const arrow=document.createElement('span');arrow.textContent='↗';title.append(name,arrow);b.append(title);
 if(item.description){const d=document.createElement('span');d.className='card-desc';d.textContent=item.description.slice(0,180);b.append(d);}
 b.addEventListener('click',()=>showProject(item,category,b));const v=b.querySelector('video');if(v&&!reduced){b.addEventListener('pointerenter',()=>v.play().catch(()=>{}));b.addEventListener('pointerleave',()=>v.pause());}
 return b;
}
function choose(category){
 activeCategory=category;track.replaceChildren();const entries=(config.portfolio?.[category]||[]).filter(item=>item&&typeof item.title==='string'&&safeAsset(item.src));
 tabs.forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.category===category)));const current=tabs.find(t=>t.dataset.category===category);highlight(current,tabBack,tabGroup,tabs);
 $('portfolio-label').textContent=categoryLabels[category];$('portfolio-empty').hidden=entries.length>0;viewport.hidden=entries.length===0;$('portfolio-controls').hidden=entries.length===0;
 entries.forEach(item=>track.append(makeCard(item,category)));viewport.scrollLeft=0;loopWidth=0;autoCarry=0;carouselActive=false;
 requestAnimationFrame(()=>{
  if(activeCategory!==category||entries.length<2||viewport.hidden||track.scrollWidth<=viewport.clientWidth+2)return;
  const first=track.firstElementChild;
  entries.forEach(item=>{const clone=makeCard(item,category);clone.setAttribute('aria-hidden','true');clone.tabIndex=-1;track.append(clone);});
  const copy=track.children[entries.length];loopWidth=copy.offsetLeft-first.offsetLeft;carouselActive=loopWidth>0;
 });
}
tabs.forEach(t=>t.addEventListener('click',()=>choose(t.dataset.category)));choose('design');addEventListener('resize',()=>highlight(tabs.find(t=>t.dataset.category===activeCategory),tabBack,tabGroup,tabs));
$('slider-prev').addEventListener('click',()=>viewport.scrollBy({left:-Math.min(viewport.clientWidth*.8,340),behavior:reduced?'auto':'smooth'}));
$('slider-next').addEventListener('click',()=>viewport.scrollBy({left:Math.min(viewport.clientWidth*.8,340),behavior:reduced?'auto':'smooth'}));
$('slider-pause').addEventListener('click',()=>{paused=!paused;$('slider-pause').setAttribute('aria-pressed',String(paused));$('slider-pause').textContent=paused?'Play':'Pause';$('slider-pause').setAttribute('aria-label',paused?'Resume carousel':'Pause carousel')});
let hoveringPortfolio=false,focusPortfolio=false;viewport.addEventListener('pointerenter',()=>hoveringPortfolio=true);viewport.addEventListener('pointerleave',()=>hoveringPortfolio=false);viewport.addEventListener('focusin',()=>focusPortfolio=true);viewport.addEventListener('focusout',e=>{if(!viewport.contains(e.relatedTarget))focusPortfolio=false});
viewport.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){drag={x:e.clientX,left:viewport.scrollLeft,moved:false};}});
viewport.addEventListener('pointermove',e=>{if(!drag)return;const delta=e.clientX-drag.x;if(Math.abs(delta)>6){drag.moved=true;viewport.scrollLeft=drag.left-delta;}});
function endDrag(){if(drag?.moved){let stop=e=>{e.stopImmediatePropagation();e.preventDefault();viewport.removeEventListener('click',stop,true)};viewport.addEventListener('click',stop,true);setTimeout(()=>viewport.removeEventListener('click',stop,true),80)}drag=null;}
addEventListener('pointerup',endDrag);addEventListener('pointercancel',endDrag);
if(!reduced){
 const auto=now=>{const dt=Math.min(40,now-lastScroll||0);lastScroll=now;
 if(carouselActive&&!paused&&!hoveringPortfolio&&!focusPortfolio&&!dialog.open&&!drag&&!document.hidden&&!viewport.hidden&&viewport.getBoundingClientRect().bottom>0&&viewport.getBoundingClientRect().top<innerHeight){if(loopWidth&&viewport.scrollLeft>=loopWidth)viewport.scrollLeft-=loopWidth;autoCarry+=dt*.028;if(autoCarry>=1){const step=Math.floor(autoCarry);autoCarry-=step;viewport.scrollLeft+=step;}}
 requestAnimationFrame(auto);};requestAnimationFrame(auto);
}
// Contact: no data leaves the device unless the owner enables a tested server endpoint.
const form=$('contact-form'),submit=$('submit'),status=$('form-status'),draft=$('draft'),email=(config.email||'').trim(),delivery=config.deliveryEnabled===true&&location.protocol==='https:';
if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){$('email-link').href='mailto:'+email;$('email-text').textContent=email;$('email-link').hidden=false;}
if(delivery){submit.firstChild.textContent='Send enquiry ';$('form-note').textContent='We will use your details to respond to your enquiry.';}
const serviceInputs=[...form.querySelectorAll('input[name="service"]')];const formStart=Date.now();
document.querySelectorAll('[data-service]').forEach(a=>a.addEventListener('click',()=>{let input=serviceInputs.find(i=>i.value===a.dataset.service);if(input)input.checked=true;$('service-error').hidden=true}));
serviceInputs.forEach(c=>c.addEventListener('change',()=>$('service-error').hidden=true));
function showStatus(message){status.textContent=message;status.hidden=false}
form.addEventListener('submit',async e=>{
 e.preventDefault();status.hidden=true;draft.hidden=true;
 if(!form.reportValidity())return;const values=new FormData(form),services=values.getAll('service');
 if(!services.length){$('service-error').hidden=false;serviceInputs[0].focus();return}
 if(values.get('website')){showStatus('Unable to prepare this enquiry. Please contact us directly.');return}
 const payload={name:values.get('name').trim(),company:values.get('company').trim(),email:values.get('email').trim(),phone:values.get('phone').trim(),services,message:values.get('message').trim(),consent:values.get('consent')==='on',website:'',elapsed:Date.now()-formStart};
 if(!payload.name||!payload.message){showStatus('Please enter your name and project details.');return}
 if(delivery){submit.disabled=true;submit.firstChild.textContent='Sending… ';try{
   const response=await fetch('/api/enquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});const result=await response.json();if(!response.ok||!result.ok)throw Error(result.error||'Unable to send enquiry.');showStatus('Your enquiry has been sent. Thank you for contacting Fourwell.');form.reset();
  }catch(error){showStatus('Your enquiry was not sent. '+(error.message||'Please try again or contact us directly.'));}finally{submit.disabled=false;submit.firstChild.textContent='Send enquiry ';}return;
 }
 $('draft-text').value=['Hello Fourwell,','I would like to discuss a project.','','Name: '+payload.name,'Company: '+(payload.company||'Not supplied'),'Email: '+payload.email,'Phone: '+(payload.phone||'Not supplied'),'Services: '+payload.services.join(', '),'','Project details:',payload.message].join('\n');
 const draftLink=$('send-email-draft');draftLink.href='mailto:'+email+'?subject='+encodeURIComponent('Fourwell project enquiry')+'&body='+encodeURIComponent($('draft-text').value);draftLink.hidden=!email;
 draft.hidden=false;showStatus('Your draft is ready. Nothing has been sent. Open your email draft to send it to Fourwell.');draft.scrollIntoView({behavior:reduced?'auto':'smooth',block:'nearest'});
});
$('copy').addEventListener('click',async()=>{const field=$('draft-text');let copied=false;try{await navigator.clipboard.writeText(field.value);copied=true}catch{}if(!copied){field.focus();field.select();try{copied=document.execCommand('copy')}catch{}}$('copy').textContent=copied?'Copied ✓':'Select and copy the enquiry above';});
$('year').textContent=new Date().getFullYear();
})();
