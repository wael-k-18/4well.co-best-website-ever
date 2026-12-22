(() => {
'use strict';
const opening=document.querySelector('.well-intro');
opening?.addEventListener('animationend',e=>{if(e.animationName==='intro-exit')opening.remove();});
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
 const wellHit=$('well-hit');
 function updateWellCursor(){
  cursor.classList.toggle('is-active',wellHit.getAttribute('aria-expanded')==='true');
  label.textContent=wellHit.dataset.cursor;
 }
 new MutationObserver(()=>{if(wellHit.matches(':hover'))updateWellCursor();}).observe(wellHit,{attributes:true,attributeFilter:['aria-expanded']});
 function move(e){if(e.pointerType!=='mouse')return;tx=e.clientX;ty=e.clientY;if(!seen){seen=true;x=tx;y=ty}
 const target=e.target.closest('a,button,summary,.portfolio-card,.choices label');
 const isInput=e.target.closest('input:not([type=checkbox]),textarea,select');
 cursor.classList.toggle('is-hidden',Boolean(isInput));cursor.classList.add('is-visible');
 cursor.classList.toggle('is-active',Boolean(target&&!isInput));
 label.textContent=target?.dataset.cursor|| (target?.matches('summary')?'More +':target?.classList.contains('portfolio-card')?'View':'Open');
 if(target===wellHit)updateWellCursor();
 if(!raf)raf=requestAnimationFrame(follow);
 }
 document.addEventListener('pointermove',move,{passive:true});document.documentElement.addEventListener('pointerleave',()=>cursor.classList.remove('is-visible'));
 addEventListener('pointerdown',()=>cursor.classList.add('is-down'));addEventListener('pointerup',()=>cursor.classList.remove('is-down'));
 addEventListener('blur',()=>cursor.classList.remove('is-visible','is-down'));
}
// Disclosure: pointer hover reveals, keyboard and touch retain native details/summary interaction.
document.querySelectorAll('.pillar').forEach(p=>{let timer=0;p.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse'||!fine)return;clearTimeout(timer);timer=setTimeout(()=>{p.open=true},120)});p.addEventListener('pointerleave',e=>{if(e.pointerType!=='mouse'||!fine)return;clearTimeout(timer);timer=setTimeout(()=>{if(!p.contains(document.activeElement))p.open=false},150)});});
// Optional audio, no media requests or autoplay before a real user gesture.
let audio,playing=false,userMuted=false,started=false,busy=false;
async function sound(on){
 if(busy)return;
 busy=true;
 try{
  if(!audio){
   audio=new Audio('assets/fourwell.m4a');
   audio.loop=true;
   audio.volume=.35;
   audio.muted=document.hidden;
  }
  if(on)await audio.play();
  else audio.pause();
  playing=on;started=true;
  $('sound').setAttribute('aria-pressed',String(on));
  $('sound-label').textContent=on?'Sound on':'Sound off';
 }catch(error){
  $('sound-label').textContent='Retry sound';
 }finally{busy=false;}
}
$('sound').addEventListener('click',()=>{userMuted=playing;void sound(!playing)});
document.addEventListener('click',e=>{if(!started&&!userMuted&&!e.target.closest('#sound'))void sound(true)});
document.addEventListener('keydown',e=>{if(!started&&!userMuted&&(e.key==='Enter'||e.key===' ')&&!e.target.closest('input,textarea,#sound'))void sound(true)});
document.addEventListener('visibilitychange',()=>{if(audio)audio.muted=document.hidden;});
// Portfolio: grouped client projects, original artwork and external reel links.
const tabs=[...document.querySelectorAll('.work-tabs button')],tabBack=$('tab-back'),tabGroup=tabBack.parentElement,portfolio=$('portfolio-content'),dialog=$('project-dialog'),directory=config.brandDirectory||{};
const categories={design:'Graphic design',reels:'Reels',influencers:'Influencer collaborations',personal:'Personal branding',menus:'Menu design',campaigns:'Campaigns',brands:'Brands'};
let activeCategory='design',paused=reduced,rows=[],selectedProject=null,dialogIndex=0,dialogTrigger=null,bodyOverflow='',lastFrame=0;
const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;};
const safeAsset=src=>typeof src==='string'&&/^assets\/[a-zA-Z0-9_./-]+$/.test(src)&&!src.includes('..');
const safeLink=url=>typeof url==='string'&&/^https:\/\/www\.instagram\.com\/[a-zA-Z0-9_./-]+$/.test(url);
function artwork(src,alt,lazy=true){const img=el('img');img.src=src;img.alt=alt;img.loading=lazy?'lazy':'eager';img.decoding='async';return img;}
function instagram(url,text,cls='text-link'){if(!safeLink(url))return null;const a=el('a',cls,text);a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.dataset.cursor='Open';return a;}
function button(text,label,cls){const b=el('button',cls,text);b.type='button';b.setAttribute('aria-label',label);return b;}
// Crop out screenshot borders and Instagram rings without changing the original logo artwork.
const logoCrop={
 upper:[215,201,15,7,188],yummy:[218,205,15,6,188],kala:[223,202,20,8,188],
 monk:[242,217,30,15,190],liora:[240,207,28,13,188],perfection:[226,228,20,21,188],
 momentum:[222,222,18,14,188],paradyes:[230,222,20,14,190],olde:[220,222,15,17,188],
 shubhangi:[215,235,11,21,188],jio:[196,192,19,21,162],hotstar:[317,308,18,17,276,'rounded']
};
const logoBg={dot:'#ffffff',redbull:'#f2f2f2',garnier:'#ffffff',foxtale:'#e55c26',philips:'#ffffff',neuro:'#00c1e0',mars:'linear-gradient(#fff7f6,#feeeef)',vicious:'#ffffe7'};
function logoMark(id,alt){
 const brand=directory[id],crop=logoCrop[id],mark=el('span','work-logo-mark'),img=artwork(brand.logo,alt);
 if(crop){const [w,h,x,y,d,shape]=crop;mark.classList.add(shape==='rounded'?'logo-rounded':'logo-circle');img.style.width=(w/d*100)+'%';img.style.height=(h/d*100)+'%';img.style.left=(-x/d*100)+'%';img.style.top=(-y/d*100)+'%';}
 else{mark.classList.add('logo-square');mark.style.background=logoBg[id]||'transparent';}
 mark.append(img);return mark;
}
function brandHeader(id){const brand=directory[id]||{},header=el('div','work-brand-header');if(safeAsset(brand.logo))header.append(logoMark(id,''));header.append(el('h3','work-brand-name',brand.title||id));const link=instagram(brand.profile,'Instagram ↗');if(link)header.append(link);return header;}
function group(id){const article=el('article','work-brand');article.append(brandHeader(id));portfolio.append(article);return article;}
function grouped(entries){const result=new Map();entries.forEach(item=>{if(!result.has(item.brand))result.set(item.brand,[]);result.get(item.brand).push(item)});return result;}
function renderDialog(){
 const item=selectedProject;if(!item)return;
 $('project-title').textContent=item.title;$('project-description').textContent=item.description||'';
 $('project-media').replaceChildren(artwork(item.images[dialogIndex],item.title+' — page '+(dialogIndex+1),false));
 $('project-pagination').hidden=item.images.length<2;
 $('project-count').textContent=(dialogIndex+1)+' / '+item.images.length;
 $('project-prev').disabled=dialogIndex===0;$('project-next').disabled=dialogIndex===item.images.length-1;
 const link=instagram(item.url,'View original post on Instagram ↗');$('project-source').replaceChildren(...(link?[link]:[]));
}
function changePage(step){if(!selectedProject)return;dialogIndex=Math.max(0,Math.min(selectedProject.images.length-1,dialogIndex+step));renderDialog();}
function showProject(item,trigger){selectedProject=item;dialogIndex=0;dialogTrigger=trigger;renderDialog();bodyOverflow=document.body.style.overflow;dialog.showModal();document.body.style.overflow='hidden';$('dialog-close').focus();}
$('dialog-close').addEventListener('click',()=>dialog.close());
$('project-prev').addEventListener('click',()=>changePage(-1));$('project-next').addEventListener('click',()=>changePage(1));
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();changePage(e.key==='ArrowLeft'?-1:1);}});
dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});
let touchStart=null;$('project-media').addEventListener('touchstart',e=>{touchStart=e.changedTouches[0].clientX;},{passive:true});$('project-media').addEventListener('touchend',e=>{if(touchStart===null)return;const dx=e.changedTouches[0].clientX-touchStart;if(Math.abs(dx)>45)changePage(dx<0?1:-1);touchStart=null;},{passive:true});
dialog.addEventListener('close',()=>{$('project-media').replaceChildren();document.body.style.overflow=bodyOverflow;selectedProject=null;if(dialogTrigger?.isConnected)dialogTrigger.focus({preventScroll:true});});
function projectCard(item){
 const b=button('','View '+item.title,'portfolio-card work-art-card');b.dataset.cursor='View';
 const image=el('div','work-art-image');image.append(artwork(item.images[0],item.title));if(item.images.length>1)image.append(el('span','work-page-badge',item.images.length+' pages'));
 const title=el('span','card-title');title.append(el('span','',item.title),el('span','','↗'));b.append(image,title);
 b.addEventListener('click',()=>showProject(item,b));return b;
}
function logoCard(id){const brand=directory[id],card=el('div','work-logo-card');card.title=brand.title;card.append(logoMark(id,brand.title));return card;}
function reelCard(item){const a=instagram(item.url,'','work-reel-card');if(!a)return null;a.dataset.cursor='Watch';const icon=el('span','work-film-icon','▷');icon.setAttribute('aria-hidden','true');const info=el('div','work-reel-info');info.append(el('h4','',item.title),el('span','', 'Watch Reel on Instagram ↗'));a.append(icon,info);return a;}
function reelGrid(parent,items){const grid=el('div','work-reel-grid');items.forEach(item=>{const a=reelCard(item);if(a)grid.append(a);});parent.append(grid);}
function editorialReels(entries,category){
 const section=el('div','work-reel-editorial');
 for(const [id,items] of grouped(entries)){
  const row=el('article','work-editorial-row'),brand=directory[id],identity=el('div','work-editorial-identity');
  if(safeAsset(brand?.logo))identity.append(logoMark(id,''));
  const info=el('div','work-editorial-info');info.append(el('h3','',brand?.title||id),el('p','',items.length+' '+(category==='influencers'?'collaboration'+(items.length===1?'':'s'):'reel'+(items.length===1?'':'s'))));identity.append(info);
  const list=el('div','work-editorial-links');
  items.forEach((item,i)=>{const label=category==='influencers'?'Collaboration':'Reel',a=instagram(item.url,'','work-editorial-link');if(!a)return;a.dataset.cursor='Watch';a.setAttribute('aria-label','Watch '+brand.title+' '+label+' '+(i+1)+' on Instagram');const icon=el('span','work-editorial-play','▷');icon.setAttribute('aria-hidden','true');a.append(icon,el('span','work-editorial-number',String(i+1).padStart(2,'0')));list.append(a);});
  row.append(identity,list);section.append(row);
 }
 portfolio.append(section);
}
function menuProjects(entries){
 const grid=el('div','work-menu-grid');
 for(const item of entries){const article=el('article','work-menu-project');article.append(brandHeader(item.brand),projectCard(item));grid.append(article);}
 portfolio.append(grid);
}
function carousel(parent,items,make,kind='art',direction=1){
 const wrap=el('div','work-row-wrap'),viewport=el('div','work-row'),track=el('div','work-row-track');viewport.tabIndex=0;viewport.setAttribute('aria-label',kind==='logo'?'Brand logos':'Project gallery');
 items.forEach(item=>track.append(make(item)));viewport.append(track);wrap.append(viewport);parent.append(wrap);
 const state={viewport,track,items,make,kind,direction,width:0,carry:0,speed:1,hover:false,focus:false,hold:0,drag:null};rows.push(state);
 if(items.length>1){
  const controls=el('div','work-row-controls'),prev=button('←','Previous '+(kind==='logo'?'logos':'project'),'work-row-arrow'),next=button('→','Next '+(kind==='logo'?'logos':'project'),'work-row-arrow');controls.append(prev,next);wrap.append(controls);
  const move=step=>{state.hold=performance.now()+1500;viewport.scrollBy({left:step*Math.min(viewport.clientWidth*.8,track.firstElementChild.offsetWidth+16),behavior:reduced?'auto':'smooth'});};
  prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
  viewport.addEventListener('keydown',e=>{if(e.target===viewport&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1);}});
  viewport.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')state.hover=!!e.target.closest('.work-art-image,.work-logo-card');});viewport.addEventListener('pointerleave',()=>{state.hover=false;state.drag=null;});
  viewport.addEventListener('focusin',e=>{state.focus=e.target.matches(':focus-visible');});viewport.addEventListener('focusout',e=>{if(!viewport.contains(e.relatedTarget))state.focus=false;});
  viewport.addEventListener('pointerdown',e=>{state.hold=performance.now()+2500;if(e.pointerType==='mouse')state.drag={x:e.clientX,left:viewport.scrollLeft,moved:false};});
  viewport.addEventListener('pointermove',e=>{if(!state.drag)return;const dx=e.clientX-state.drag.x;if(Math.abs(dx)>6){state.drag.moved=true;viewport.scrollLeft=state.drag.left-dx;}});
  viewport.addEventListener('pointerup',()=>{if(state.drag?.moved){const stop=e=>{e.preventDefault();e.stopImmediatePropagation();};viewport.addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>viewport.removeEventListener('click',stop,true),100);}state.drag=null;state.hold=performance.now()+1800;});
  viewport.addEventListener('pointercancel',()=>state.drag=null);
 }
 return state;
}
function prepareRow(r){
 if(r.items.length<2||reduced)return;
 const {track,viewport,items}=r;while(track.children.length>items.length)track.lastElementChild.remove();
 const first=track.firstElementChild;const originalsWidth=(track.children[1].offsetLeft-first.offsetLeft)*items.length;
 // Repeat complete sets until the wrap point can be reached even on wide desktops.
 let copies=Math.max(2,Math.ceil(viewport.clientWidth/Math.max(1,originalsWidth))+2);
 for(let i=1;i<copies;i++)items.forEach(item=>{const clone=r.make(item);clone.setAttribute('aria-hidden','true');clone.tabIndex=-1;clone.dataset.clone='true';track.append(clone);});
 r.width=track.children[items.length].offsetLeft-first.offsetLeft;
 if(r.direction<0)viewport.scrollLeft=r.width;
}
function renderCampaign(item){
 const parent=group(item.brand),box=el('div','work-campaign');const details=el('div','work-campaign-copy');details.append(el('p','eyebrow',item.date),el('h4','',item.title),el('p','',item.description),el('div','work-campaign-number',item.target),el('p','work-campaign-metric',item.metric));box.append(details);reelGrid(box,item.reels);parent.append(box);
}
function choose(category){
 activeCategory=category;rows=[];portfolio.replaceChildren();tabs.forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.category===category)));highlight(tabs.find(t=>t.dataset.category===category),tabBack,tabGroup,tabs);
 const entries=config.portfolio?.[category]||[];$('portfolio-label').textContent=categories[category];$('portfolio-empty').hidden=entries.length>0;
 $('slider-pause').hidden=!['design','personal','brands'].includes(category)||reduced;
 if(category==='brands'){
  const logos=entries.filter(id=>safeAsset(directory[id]?.logo)),half=Math.ceil(logos.length/2);
  const panel=el('div','work-logo-panel');portfolio.append(panel);[logos.slice(0,half),logos.slice(half)].forEach((list,i)=>{if(list.length)carousel(panel,list,logoCard,'logo',i?-1:1);});
 }else if(category==='campaigns'){entries.forEach(renderCampaign);}
 else if(category==='reels'||category==='influencers'){editorialReels(entries,category);}
 else if(category==='menus'){menuProjects(entries.filter(item=>item.images?.length&&item.images.every(safeAsset)));}
 else {for(const [id,items] of grouped(entries.filter(item=>item.images?.length&&item.images.every(safeAsset))))carousel(group(id),items,projectCard);}
 requestAnimationFrame(()=>{if(activeCategory===category)rows.forEach(prepareRow);});
}
tabs.forEach(t=>t.addEventListener('click',()=>choose(t.dataset.category)));
$('slider-pause').addEventListener('click',()=>{paused=!paused;$('slider-pause').textContent=paused?'Play':'Pause';$('slider-pause').setAttribute('aria-pressed',String(paused));$('slider-pause').setAttribute('aria-label',paused?'Resume portfolio carousels':'Pause portfolio carousels');});
choose('design');let resizeTimer;addEventListener('resize',()=>{highlight(tabs.find(t=>t.dataset.category===activeCategory),tabBack,tabGroup,tabs);clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>rows.forEach(prepareRow),180);},{passive:true});
if(!reduced){function auto(now){const dt=Math.min(40,now-lastFrame||0);lastFrame=now;if(!paused&&!dialog.open&&!document.hidden){for(const r of rows){if(!r.width||r.focus||r.drag||now<r.hold)continue;const v=r.viewport,rect=v.getBoundingClientRect();if(rect.bottom<0||rect.top>innerHeight)continue;
 if(r.direction>0&&v.scrollLeft>=r.width)v.scrollLeft-=r.width;
 if(r.direction<0&&v.scrollLeft<=0)v.scrollLeft+=r.width;
 r.speed+=( (r.hover ? 0.28 : 1)-r.speed)*(1-Math.exp(-dt/240));
 r.carry+=dt*(r.kind==='logo'?.042:.036)*r.speed;if(r.carry>=1){const step=Math.floor(r.carry);r.carry-=step;v.scrollLeft+=step*r.direction;}
 // Preserve fractional pixels between native scroll steps, especially at hover speed.
 r.track.style.transform='translateX('+(-r.carry*r.direction)+'px)';
 }}requestAnimationFrame(auto);}requestAnimationFrame(auto);}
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
