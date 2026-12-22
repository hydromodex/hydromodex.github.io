const data=JSON.parse(document.querySelector('#site-data').textContent);
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const ease='cubic-bezier(.22,1,.36,1)';
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const menu=$('.menu-toggle'),nav=$('#main-nav');
const closeMenu=()=>{menu.setAttribute('aria-expanded','false');nav.classList.remove('open')};
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open)});
nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
let imageVersion=new WeakMap();
function swapImage(el,file,alt){const ticket=(imageVersion.get(el)||0)+1;imageVersion.set(el,ticket);const src=''+file;const next=new Image();next.onload=()=>{if(imageVersion.get(el)!==ticket)return;el.getAnimations().forEach(a=>a.cancel());el.src=src;el.alt=alt;if(!reduced.matches)el.animate([{opacity:.25,transform:'translateY(7px) scale(.99)'},{opacity:1,transform:'none'}],{duration:650,easing:ease})};next.src=src;}
function soften(el){if(reduced.matches)return;el.getAnimations().forEach(a=>a.cancel());el.animate([{opacity:.45,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:550,easing:ease})}
const storyFiles=['story-detail-v2.webp','story-node-v2.webp','story-system-v2.webp'];
const storyAlts=['Гнутый стальной швеллер — деталь каркаса','Стальная стойка с поперечными усилениями — узел каркаса','Стальной резервуар с внешним силовым каркасом'];
const steps=$$('[data-step]');let stage=-1;
function setStage(i){if(i===stage)return;stage=i;const track=$('.story-track');track.style.transform='translate3d(0,'+(-100*i)+'%,0)';track.dataset.current=String(i);$$('.story-slide').forEach((el,j)=>el.setAttribute('aria-hidden',String(i!==j)));$$('[data-stage]').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));steps.forEach((s,j)=>s.classList.toggle('active',i===j));$('[data-story-description]').textContent=steps[i].querySelector('p').textContent;}
let storyManualUntil=0;
$$('[data-stage]').forEach(b=>b.addEventListener('click',()=>{storyManualUntil=Date.now()+1800;setStage(+b.dataset.stage)}));
setStage(0);
let raf=false;const progress=$('.scroll-progress');
function scrollUpdate(){raf=false;const max=document.documentElement.scrollHeight-innerHeight;progress.style.transform='scaleX('+(max?scrollY/max:0)+')';if(innerWidth>600&&Date.now()>storyManualUntil){const r=$('.engineering-story').getBoundingClientRect();if(r.top<innerHeight*.6&&r.bottom>innerHeight*.35){let best=0,distance=Infinity;steps.forEach((s,i)=>{const d=Math.abs(s.getBoundingClientRect().top-innerHeight*.34);if(d<distance){distance=d;best=i}});setStage(best)}}}
addEventListener('scroll',()=>{if(!raf){raf=true;requestAnimationFrame(scrollUpdate)}},{passive:true});addEventListener('resize',scrollUpdate);scrollUpdate();
const buttons=$$('[data-service]'),panel=$('#service-panel'),controls=$('.inspection-controls');
// Invisible intrinsic-size copies keep the next section fixed across all service texts.
const visibleDescription=$('.service-copy-stack > .service-description');
for(const serviceData of data.services){const copy=visibleDescription.cloneNode(true);copy.classList.add('service-sizer');copy.removeAttribute('aria-live');copy.setAttribute('aria-hidden','true');copy.inert=true;copy.querySelector('[data-service-title]').textContent=serviceData.title;copy.querySelector('[data-service-text]').textContent=serviceData.text;copy.querySelector('[data-service-items]').replaceChildren(...serviceData.items.map(text=>{const li=document.createElement('li');li.textContent=text;return li}));copy.querySelectorAll('*').forEach(el=>{for(const attr of [...el.attributes])if(attr.name.startsWith('data-')||attr.name==='id')el.removeAttribute(attr.name)});visibleDescription.parentElement.append(copy);}
let service=-1,frame=0;
const photoRatios={'module-hero-v2.webp':1672/941,'documentation-v2.webp':1672/941,'water-design-v2.webp':1086/1448,'inspection-interior-v2.webp':1086/1448,'inspection-module-v2.webp':1448/1086,'inspection-basins-v2.webp':1448/1086};
const photoStage=$('.service-image-stage');
let currentPhoto=$('.service-visual'),currentFile='module-hero-v2.webp',requestedFile=currentFile,photoTicket=0,photoTransition=Promise.resolve();
currentPhoto.style.setProperty('--image-ratio',photoRatios[currentFile]);
function fitServiceLayers(){const height=photoStage.clientHeight,width=photoStage.clientWidth;for(const figure of photoStage.children){const ratio=parseFloat(figure.style.getPropertyValue('--image-ratio'))||16/9;figure.style.width=Math.min(width,height*ratio)+'px';}}
const photoSizeObserver=new ResizeObserver(fitServiceLayers);photoSizeObserver.observe(photoStage);fitServiceLayers();
const decodedPhotos=new Map();
function preparePhoto(file){if(!decodedPhotos.has(file)){const img=new Image();img.decoding='async';img.src=''+file;decodedPhotos.set(file,img.decode().then(()=>img).catch(err=>{decodedPhotos.delete(file);throw err}));}return decodedPhotos.get(file);}
async function renderServicePhoto(file,alt){
 if(file===requestedFile)return;
 requestedFile=file;const ticket=++photoTicket;panel.setAttribute('aria-busy','true');
 try{
  const ready=await preparePhoto(file);await photoTransition;if(ticket!==photoTicket)return;
  if(file===currentFile){panel.removeAttribute('aria-busy');return;}
  const old=currentPhoto,next=document.createElement('figure');next.className='service-visual';next.style.setProperty('--image-ratio',photoRatios[file]||ready.naturalWidth/ready.naturalHeight);
  const wrap=document.createElement('div');wrap.className='service-image-wrap';const img=ready.cloneNode();img.alt=alt;img.width=ready.naturalWidth;img.height=ready.naturalHeight;img.setAttribute('data-service-image','');wrap.append(img);next.append(wrap);
  old.setAttribute('aria-hidden','true');old.querySelector('img').removeAttribute('data-service-image');photoStage.append(next);fitServiceLayers();currentPhoto=next;currentFile=file;
  photoTransition=(async()=>{if(!reduced.matches){const a=next.animate([{opacity:0},{opacity:1}],{duration:380,easing:'ease-in-out',fill:'both'});const b=old.animate([{opacity:1},{opacity:0}],{duration:380,easing:'ease-in-out',fill:'both'});await Promise.all([a.finished,b.finished]);a.cancel();b.cancel();}old.remove();})();
  await photoTransition;if(ticket===photoTicket)panel.removeAttribute('aria-busy');
 }catch(err){if(ticket===photoTicket){requestedFile=currentFile;panel.removeAttribute('aria-busy');}}
}
const preloadObserver=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){new Set(data.services.flatMap(s=>s.images||[s.image])).forEach(f=>preparePhoto(f).catch(()=>{}));preloadObserver.disconnect();}},{rootMargin:'800px'});preloadObserver.observe(panel);

function setInspection(i){const d=data.services[3];frame=(i+d.images.length)%d.images.length;renderServicePhoto(d.images[frame],d.alts[frame]);$$('[data-inspection]').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===frame)));$('[data-gallery-status]').textContent='Кадр '+(frame+1)+' из '+d.images.length;}
function setService(i){if(i===service)return;service=i;const d=data.services[i];buttons.forEach((b,j)=>{b.setAttribute('aria-selected',String(j===i));b.tabIndex=j===i?0:-1});panel.setAttribute('aria-labelledby',buttons[i].id);panel.dataset.kind=d.id;$('[data-service-title]').textContent=d.title;$('[data-service-text]').textContent=d.text;const ul=$('[data-service-items]');ul.replaceChildren(...d.items.map(t=>{const li=document.createElement('li');li.textContent=t;return li}));controls.hidden=i!==3;if(i===3)setInspection(0);else renderServicePhoto(d.image,d.title);}
buttons.forEach((b,i)=>{b.addEventListener('click',()=>setService(i));b.addEventListener('keydown',e=>{let j;if(e.key==='ArrowRight'||e.key==='ArrowDown')j=(i+1)%buttons.length;if(e.key==='ArrowLeft'||e.key==='ArrowUp')j=(i+buttons.length-1)%buttons.length;if(e.key==='Home')j=0;if(e.key==='End')j=buttons.length-1;if(j!==undefined){e.preventDefault();buttons[j].focus();setService(j)}})});
setService(0);
$('.gallery-prev').addEventListener('click',()=>setInspection(frame-1));$('.gallery-next').addEventListener('click',()=>setInspection(frame+1));
$$('[data-inspection]').forEach(b=>b.addEventListener('click',()=>setInspection(+b.dataset.inspection)));
let start=null;$('.service-image-stage').addEventListener('pointerdown',e=>{if(service===3&&!e.target.closest('button'))start={x:e.clientX,y:e.clientY}});$('.service-image-stage').addEventListener('pointerup',e=>{if(!start||service!==3)return;const x=e.clientX-start.x,y=e.clientY-start.y;start=null;if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y)*1.5)setInspection(frame+(x<0?1:-1))});$('.service-image-stage').addEventListener('pointercancel',()=>start=null);
const dialog=$('#detail-dialog');let lastFocus=null;
$$('[data-solution]').forEach(b=>b.addEventListener('click',()=>{const d=data.solutions[+b.dataset.solution];lastFocus=b;swapImage($('[data-dialog-image]'),d.image,d.title);$('#dialog-title').textContent=d.title;$('[data-dialog-text]').textContent=d.text;$('[data-dialog-points]').replaceChildren(...d.points.map(t=>{const li=document.createElement('li');li.textContent=t;return li}));dialog.showModal();document.body.style.overflow='hidden';soften(dialog)}));
$('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{document.body.style.overflow='';lastFocus?.focus({preventScroll:true})});
dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()});
$('[data-dialog-contact]').addEventListener('click',e=>{e.preventDefault();dialog.close();$('#contacts').scrollIntoView({behavior:reduced.matches?'instant':'smooth'});history.replaceState(null,'',location.pathname+location.search)});
const sections=$$('main section[id]');const observe=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting)nav.querySelectorAll('a').forEach(a=>a.classList.toggle('active',a.hash==='#'+e.target.id))})},{rootMargin:'-15% 0px -60% 0px'});sections.forEach(s=>observe.observe(s));

// Внутренняя навигация прокручивает страницу, не добавляя якоря в адрес.
function cleanPageAddress(){if(location.hash)history.replaceState(null,'',location.pathname+location.search);}
document.addEventListener('click',e=>{const link=e.target.closest('a[href^="#"]');if(!link||e.defaultPrevented)return;const target=document.getElementById(link.hash.slice(1));if(!target)return;e.preventDefault();target.scrollIntoView({behavior:reduced.matches?'instant':'smooth'});if(link.classList.contains('skip-link')){target.setAttribute('tabindex','-1');target.focus({preventScroll:true});}cleanPageAddress();});
addEventListener('hashchange',cleanPageAddress);
cleanPageAddress();

// Measure every mobile story paragraph once per width so changing the stage cannot move the sections below.
function sizeStoryParagraph(){const copy=$('[data-story-description]');if(!copy.offsetWidth)return;const measure=copy.cloneNode();measure.removeAttribute('data-story-description');measure.setAttribute('aria-hidden','true');measure.inert=true;Object.assign(measure.style,{position:'absolute',visibility:'hidden',left:'0',top:'0',width:copy.clientWidth+'px',height:'auto',minHeight:'0',margin:'0'});copy.parentElement.append(measure);let height=0;for(const step of steps){measure.textContent=step.querySelector('p').textContent;height=Math.max(height,measure.getBoundingClientRect().height)}measure.remove();copy.style.minHeight=Math.ceil(height)+'px';}
document.fonts.ready.then(sizeStoryParagraph);let storySizeFrame;addEventListener('resize',()=>{cancelAnimationFrame(storySizeFrame);storySizeFrame=requestAnimationFrame(sizeStoryParagraph)});sizeStoryParagraph();
