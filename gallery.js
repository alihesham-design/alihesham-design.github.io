const lightbox = document.querySelector("#lightbox");
const fullImage = lightbox.querySelector("#full-image");
const caption = lightbox.querySelector("#image-caption");
const nextArtwork = lightbox.querySelector('[data-gallery-direction="1"]');
const previousArtwork = lightbox.querySelector('[data-gallery-direction="-1"]');
let artworkIndex = 0;
let artworks = [];

function showArtwork(index) {
  const link = artworks[index];
  if (!link) return;
  artworkIndex = index;
  fullImage.src = link.href;
  caption.textContent = fullImage.alt = link.querySelector("img").alt;
  previousArtwork.disabled = index === 0;
  nextArtwork.disabled = index === artworks.length - 1;
}

document.addEventListener("click", (event) => {
  const link = event.target.closest("a[data-gallery]");
  if (!link || !lightbox.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const section = link.closest(".capsule-track, [data-visual-project]") || link.closest("section");
  artworks = [...section.querySelectorAll("a[data-gallery]")].filter(item => !item.closest("[hidden]"));
  showArtwork(artworks.indexOf(link));
  lightbox.showModal();
});
previousArtwork.addEventListener("click", () => showArtwork(artworkIndex - 1));
nextArtwork.addEventListener("click", () => showArtwork(artworkIndex + 1));
lightbox.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") showArtwork(artworkIndex - 1);
  if (event.key === "ArrowRight") showArtwork(artworkIndex + 1);
});

const screen = document.querySelector("#screen");
const zoneControls = document.querySelectorAll(".zone-switch button");
for (const item of zoneControls) {
  item.addEventListener("click", () => {
    screen.dataset.zone = item.dataset.zone;
    zoneControls.forEach(control => control.setAttribute("aria-pressed", String(control === item)));
  });
}

const progress = document.querySelector(".scroll-progress");
let pending = false;
function updateProgress() {
  const distance = document.documentElement.scrollHeight - innerHeight;
  progress.style.setProperty("--progress", distance > 0 ? scrollY / distance : 0);
  pending = false;
}
addEventListener("scroll", () => {
  if (!pending) {
    pending = true;
    requestAnimationFrame(updateProgress);
  }
}, { passive: true });
addEventListener("resize", updateProgress);

const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
function enableMotion() { return !motionPreference.matches; }


if ("IntersectionObserver" in window) {
  const reveal = new IntersectionObserver((items) => {
    for (const item of items) {
      if (!item.isIntersecting) continue;
      item.target.classList.add("motion-reveal");
      reveal.unobserve(item.target);
    }
  }, {threshold:.19});
  const artwork = document.querySelectorAll(".work-title,.poster-title,.editorial,.product-case,.billboard-case,.capsule-feature,.visual-project");
  artwork.forEach((item,index) => {
    item.style.setProperty("--reveal-order",index%3);
    reveal.observe(item);
  });
}


updateProgress();


const capsules = document.querySelector(".capsule-feature");
const slidesTrack = capsules.querySelector(".capsule-track");
const slides = [...capsules.querySelectorAll(".capsule-slide")];
const capsuleControls = capsules.querySelector(".capsule-controls");
const capsuleButtons = [...capsuleControls.querySelectorAll("button")];
let selectedCapsule = 0;
let capsuleFrame = 0;

function showCapsule(index) {
  selectedCapsule = index;
  capsules.style.setProperty("--capsule-color", slides[index].dataset.color);
  slides.forEach((slide, i) => {
    const active = index === i;
    slide.dataset.active = String(active);
    capsuleButtons[i].setAttribute("aria-current", active ? "true" : "false");
  });
}

function moveCapsule(index) {
  const target = slides[index];
  const viewport = slidesTrack.getBoundingClientRect();
  const bounds = target.getBoundingClientRect();
  const left = slidesTrack.scrollLeft + bounds.left - viewport.left + (bounds.width - viewport.width) / 2;
  slidesTrack.scrollTo({left, behavior: enableMotion() ? "smooth" : "instant"});
}
capsuleButtons.forEach((button, index) => button.addEventListener("click", () => moveCapsule(index)));

function getCurrentCapsule() {
  const viewport = slidesTrack.getBoundingClientRect();
  const center = (viewport.left + viewport.right) / 2;
  let closest = 0;
  let distance = Infinity;
  slides.forEach((slide, index) => {
    const bounds = slide.getBoundingClientRect();
    const offset = Math.abs((bounds.left + bounds.right) / 2 - center);
    if (offset < distance) {
      distance = offset;
      closest = index;
    }
  });
  return closest;
}
slidesTrack.addEventListener("scroll", () => {
  if (capsuleFrame) return;
  capsuleFrame = requestAnimationFrame(() => {
    const closest = getCurrentCapsule();
    if (closest !== selectedCapsule) showCapsule(closest);
    capsuleFrame = 0;
  });
}, {passive:true});

slidesTrack.addEventListener("keydown", (event) => {
  const go = {ArrowRight:selectedCapsule + 1,ArrowLeft:selectedCapsule - 1,Home:0,End:slides.length-1}[event.key];
  if (go === undefined) return;
  event.preventDefault();
  moveCapsule(Math.max(0,Math.min(slides.length-1,go)));
});
showCapsule(0);
capsuleControls.hidden = false;


let capsuleDrag;
let draggedCapsule = false;

slidesTrack.addEventListener("dragstart", (event) => event.preventDefault());
slidesTrack.addEventListener("pointerdown", (event) => {
  if (event.pointerType !== "mouse" || event.button !== 0) return;
  draggedCapsule = false;
  capsuleDrag = { id: event.pointerId, origin: event.clientX, start: slidesTrack.scrollLeft };
});
slidesTrack.addEventListener("pointermove", (event) => {
  if (!capsuleDrag || event.pointerId !== capsuleDrag.id) return;
  if (!(event.buttons & 1)) {
    endCapsuleDrag(event);
    return;
  }
  const distance = event.clientX - capsuleDrag.origin;
  if (!draggedCapsule && Math.abs(distance) < 7) return;
  if (!draggedCapsule) {
    draggedCapsule = true;
    slidesTrack.dataset.dragging = "true";
    slidesTrack.setPointerCapture(event.pointerId);
  }
  slidesTrack.scrollLeft = capsuleDrag.start - distance;
});
function endCapsuleDrag(event) {
  if (!capsuleDrag || event.pointerId !== capsuleDrag.id) return;
  capsuleDrag = undefined;
  if (draggedCapsule) {
    const closest = getCurrentCapsule();
    delete slidesTrack.dataset.dragging;
    moveCapsule(closest);
  }
}
slidesTrack.addEventListener("pointerup", endCapsuleDrag);
slidesTrack.addEventListener("pointercancel", endCapsuleDrag);
slidesTrack.addEventListener("lostpointercapture", endCapsuleDrag);
slidesTrack.addEventListener("click", (event) => {
  if (!draggedCapsule || event.detail === 0) return;
  event.preventDefault();
  event.stopPropagation();
  draggedCapsule = false;
}, {capture:true});



for (const button of document.querySelectorAll(".video-play")) {
  const player=button.parentElement.querySelector("video");
  player.addEventListener("play",()=>{button.hidden=true;});
  player.addEventListener("pause",()=>{button.hidden=false;});
  player.addEventListener("ended",()=>{button.hidden=false;});
  button.addEventListener("click",async()=>{
    try {
      await player.play();
    } catch {
      player.controls=true;
      button.hidden=true;
    }
  });
}


(() => {
 const fine=matchMedia('(pointer:fine)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const portrait=document.querySelector('.identity-portrait');
 const field=document.createElement('canvas');field.className='portrait-field';field.setAttribute('aria-hidden','true');portrait.prepend(field);
 const ctx=field.getContext('2d');
 const cursor=document.createElement('div');cursor.className='studio-cursor';cursor.setAttribute('aria-hidden','true');cursor.innerHTML='<svg viewBox="0 0 24 28"><path d="M3 2 5 23 10 16 20 14Z" fill="#f6f0e7" stroke="#171816" stroke-width="1.2"/><path class="cursor-fold" d="M3 2 10 16 20 14Z" fill="#c2ff6b" stroke="#171816" stroke-width=".8"/></svg>';document.body.append(cursor);
 let pointer=null,w=0,h=0,frame=0;
 function paint(){frame=0;if(!ctx)return;ctx.clearRect(0,0,w,h);const t=performance.now();for(let y=12;y<h;y+=16){for(let x=12;x<w;x+=16){let dx=0,dy=0,a=.18;if(pointer&&!reduce.matches){const vx=x-pointer.x,vy=y-pointer.y,d=Math.hypot(vx,vy),f=Math.max(0,1-d/130);dx=vx*f*.35;dy=vy*f*.35;a+=f*.45;}ctx.fillStyle=`rgba(194,255,107,${a})`;ctx.beginPath();ctx.arc(x+dx,y+dy,1.1,0,Math.PI*2);ctx.fill();}}}
 function schedule(){if(!frame)frame=requestAnimationFrame(paint);}
 function resize(){const r=field.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);w=r.width;h=r.height;field.width=w*d;field.height=h*d;ctx?.setTransform(d,0,0,d,0,0);schedule();}
 function reset(){cursor.classList.remove('is-visible');document.documentElement.classList.remove('studio-pointer');pointer=null;schedule();}
 document.addEventListener('pointermove',e=>{if(!fine.matches||reduce.matches||e.pointerType!=='mouse'||document.querySelector('dialog[open]')){reset();return;}cursor.classList.add('is-visible');document.documentElement.classList.add('studio-pointer');cursor.style.transform=`translate(${e.clientX-3}px,${e.clientY-2}px)`;cursor.classList.toggle('is-link',!!e.target.closest('a,button'));const r=field.getBoundingClientRect();pointer={x:e.clientX-r.left,y:e.clientY-r.top};schedule();},{passive:true});
 document.addEventListener('pointerout',e=>{if(!e.relatedTarget)reset();});document.addEventListener('click',()=>{if(document.querySelector('dialog[open]'))reset();});addEventListener('blur',reset);reduce.addEventListener('change',reset);fine.addEventListener('change',reset);new ResizeObserver(resize).observe(portrait);resize();
})();
// Section-specific generative textures, painted only while their section is visible.
(() => {
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const hosts=[...document.querySelectorAll('.visual-project,.work-title,.poster-title,#biography,.profile-footer')].filter(host=>!host.matches('[data-project="coffee-social"],#campaign-motion'));
 const states=hosts.map((host,i)=>{host.classList.add('visual-field-host');const c=document.createElement('canvas');c.className='section-field';c.setAttribute('aria-hidden','true');host.prepend(c);return {host,c,ctx:c.getContext('2d'),type:host.id==='sahel-menu'?4:i%4,active:false,x:.5,y:.5,w:0,h:0};});
 function draw(s){if(!s.ctx||!s.w)return;const {ctx,w,h,type}=s;ctx.clearRect(0,0,w,h);const dark=s.host.closest('#coffee,#posters,footer');ctx.strokeStyle=dark?'rgba(194,255,107,.16)':'rgba(42,51,163,.14)';ctx.fillStyle=ctx.strokeStyle;ctx.lineWidth=1;
 const px=reduced.matches?.5:s.x,py=reduced.matches?.5:s.y;
 if(type===0){for(let k=0;k<16;k++){ctx.beginPath();for(let x=0;x<=w;x+=9){const y=h*.55+Math.sin(x/w*7+px*3+k*.13)*(25+py*30)+k*7; x?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();}}
 if(type===1){for(let y=10;y<h;y+=26)for(let x=12;x<w;x+=26){const d=Math.hypot(x-w*px,y-h*py);const size=2+Math.max(0,1-d/220)*8;ctx.save();ctx.translate(x,y);ctx.rotate((px+py)*.6);ctx.strokeRect(-size/2,-size/2,size,size);ctx.restore();}}
 if(type===2){
  // Offset paper folds: angular silhouettes, shallow depth, no concentric rings.
  const cx=w*.76,cy=h*.45,scale=Math.min(w*.28,270)/270;
  ctx.save();ctx.translate(cx+(px-.5)*18,cy+(py-.5)*12);ctx.scale(scale,scale);
  const colors=dark?['#c2ff6b','#ffce0a','#fbf2df']:['#2b33a3','#b82719','#b6a897'];
  for(let k=0;k<3;k++){
    ctx.save();ctx.translate((k-1)*47,(k-1)*26);ctx.rotate(-.22+k*.16+(px-.5)*.08);
    ctx.globalAlpha=.22;ctx.fillStyle=colors[k];ctx.beginPath();ctx.moveTo(-120,-40);ctx.lineTo(58,-70);ctx.lineTo(128,-7);ctx.lineTo(-48,32);ctx.closePath();ctx.fill();
    ctx.globalAlpha=.11;ctx.beginPath();ctx.moveTo(-48,32);ctx.lineTo(128,-7);ctx.lineTo(62,63);ctx.lineTo(-112,100);ctx.closePath();ctx.fill();
    ctx.globalAlpha=.5;ctx.strokeStyle=colors[k];ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(-120,-40);ctx.lineTo(58,-70);ctx.lineTo(128,-7);ctx.lineTo(-48,32);ctx.stroke();
    ctx.globalAlpha=.3;for(let j=0;j<7;j++){ctx.beginPath();ctx.moveTo(-90+j*20,-27-j*3.5);ctx.lineTo(-47+j*20,15-j*4);ctx.stroke();}
    ctx.restore();
  }
  ctx.restore();
 }

 if(type===4){const cx=w*.5,cy=h*.52;for(let k=0;k<5;k++){ctx.save();ctx.translate(cx+(k-2)*18+(px-.5)*(k+1)*5,cy+(py-.5)*12);ctx.rotate((k-2)*.16+(px-.5)*.15);ctx.fillStyle=['#ffce0a','#d5c5aa','#ff9f00','#c6c8c9','#ffb000'][k];ctx.globalAlpha=.35;ctx.fillRect(-42,-67,84,134);ctx.strokeStyle='#fbf2df';ctx.strokeRect(-42,-67,84,134);ctx.globalAlpha=.6;for(let j=0;j<7;j++){ctx.fillStyle='#211d1b';ctx.fillRect(-29,-42+j*14,27+(j%3)*9,2);}ctx.restore();}}
 if(type===3){for(let k=0;k<29;k++){const x=(k*137.5)%w,y=(k*73.2)%h;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+8+(px-.5)*24,y+(py-.5)*26);ctx.stroke();ctx.fillRect(x-1,y-1,2,2);}}
 }
 const resize=new ResizeObserver(entries=>{for(const e of entries){const s=states.find(s=>s.host===e.target);s.w=s.c.getBoundingClientRect().width;s.h=s.type===4?210:Math.min(280,e.contentRect.height);const d=Math.min(devicePixelRatio||1,1.5);s.c.width=s.w*d;s.c.height=s.h*d;s.ctx?.setTransform(d,0,0,d,0,0);draw(s);}});states.forEach(s=>resize.observe(s.host));
 const observer=new IntersectionObserver(entries=>{for(const e of entries){const s=states.find(s=>s.host===e.target);s.active=e.isIntersecting;if(s.active)draw(s);}});states.forEach(s=>observer.observe(s.host));
 let scheduled=false,last=0;
 document.addEventListener('pointermove',e=>{if(reduced.matches||e.pointerType!=='mouse'||document.querySelector('dialog[open]'))return;for(const s of states){if(s.active){const r=s.host.getBoundingClientRect();s.x=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));s.y=Math.max(0,Math.min(1,(e.clientY-r.top)/280));}}if(!scheduled&&performance.now()-last>32){scheduled=true;requestAnimationFrame(()=>{last=performance.now();scheduled=false;states.filter(s=>s.active).forEach(draw);});}},{passive:true});
 reduced.addEventListener('change',()=>states.forEach(draw));
})();


// Replay on entry, reload, history restoration, and return to the browser tab.
(() => {
 const number=document.querySelector('[data-follower-count]');if(!number)return;
 let frame=0,inView=false,lastStart=-Infinity;
 const visible=()=>{const r=number.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;};
 function finish(){cancelAnimationFrame(frame);frame=0;number.textContent='22.1K';}
 function start(){if(document.hidden||!visible()||performance.now()-lastStart<250)return;cancelAnimationFrame(frame);lastStart=performance.now();const began=lastStart;number.textContent='0.0K';
 function tick(now){if(document.hidden){finish();return;}const p=Math.min(1,(now-began)/2400);number.textContent=(22.1*(p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2)).toFixed(1)+'K';if(p<1)frame=requestAnimationFrame(tick);else finish();}frame=requestAnimationFrame(tick);}
 number.setAttribute('aria-label','22.1 thousand followers');
 if('IntersectionObserver' in window){new IntersectionObserver(entries=>{const entering=entries[0].isIntersecting;if(entering&&!inView)start();if(!entering)finish();inView=entering;},{threshold:0}).observe(number);}else addEventListener('scroll',()=>{const next=visible();if(next&&!inView)start();inView=next;},{passive:true});
 addEventListener('pageshow',start);addEventListener('focus',start);addEventListener('hashchange',()=>requestAnimationFrame(start));
 document.addEventListener('visibilitychange',()=>document.hidden?finish():start());
 requestAnimationFrame(start);
})();

// v25: scrollspy for mast + coffee navigation
(() => {
  const links=[...document.querySelectorAll('.mast nav a[href^="#"],.coffee-navigation a[href^="#"]')];
  const map=new Map();
  for (const a of links){const el=document.getElementById(a.getAttribute('href').slice(1));if(!el)continue;if(!map.has(el))map.set(el,[]);map.get(el).push(a);}
  if(!map.size||!('IntersectionObserver' in window))return;
  const obs=new IntersectionObserver(entries=>{for(const en of entries){const as=map.get(en.target);as.forEach(a=>a.setAttribute('aria-current',en.isIntersecting?'true':'false'));}},{rootMargin:'-30% 0px -60% 0px'});
  map.forEach((as,el)=>obs.observe(el));
})();

// v25: copy email button
(() => {
  const btn=document.querySelector('.copy-email');if(!btn)return;
  btn.setAttribute('aria-live','polite');
  const reset=()=>{setTimeout(()=>{btn.textContent='Copy email';},1800);};
  btn.addEventListener('click',async()=>{
    const email=btn.dataset.email;let ok=true;
    try{await navigator.clipboard.writeText(email);}catch{
      try{const t=document.createElement('textarea');t.value=email;t.setAttribute('readonly','');t.style.position='absolute';t.style.left='-9999px';document.body.append(t);t.select();ok=document.execCommand('copy');t.remove();}catch{ok=false;}
    }
    btn.textContent=ok?'Copied ✓':'Press Ctrl+C';reset();
  });
})();
