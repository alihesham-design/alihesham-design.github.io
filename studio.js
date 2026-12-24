(()=>{
const menu=document.querySelector('#directory'),button=document.querySelector('.index-toggle');
button.onclick=()=>{menu.showModal();button.setAttribute('aria-expanded','true')};
menu.onclick=e=>{if(e.target.closest('button,a')||e.target===menu)menu.close()};
menu.onclose=()=>button.setAttribute('aria-expanded','false');
const portrait=document.querySelector('.identity-portrait'),motion=matchMedia('(prefers-reduced-motion:no-preference)');
portrait.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||!motion.matches)return;
 const r=portrait.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
 portrait.style.transform='perspective(950px) rotateX('+(-y*11)+'deg) rotateY('+x*14+'deg) rotate(-1deg)';
});
portrait.onpointerleave=()=>portrait.style.transform='';
const io=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting){target.classList.add('studio-enter');io.unobserve(target)}}));
document.querySelectorAll('.visual-header,.poster-study-heading,.motion-group h4,.poster-study-grid figcaption,.profile-footer h2').forEach(el=>io.observe(el));
})();
(()=>{
 const shell=document.getElementById('single-estate'),track=document.getElementById('estate-track');
 const panels=[...track.children],names=[...shell.querySelectorAll('.estate-names button')];
 const toggle=shell.querySelector('.all-frames'),count=shell.querySelector('output');
 const mobile=matchMedia('(max-width:700px)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
 let active=-1;
 function indicate(i){
   active=i;
   count.textContent=i<0?'01–03':'0'+(i+1)+' / 03';
   toggle.setAttribute('aria-pressed',i<0);
   names.forEach((el,n)=>{
     el.setAttribute('aria-pressed',n===i);
     panels[n].setAttribute('aria-current',n===i);
   });
 }
 function show(i,animate=true){
   shell.classList.toggle('focused',i>=0);
   indicate(i);
   const x=i<0?0:panels[i].offsetLeft-track.offsetLeft+(panels[i].offsetWidth-track.clientWidth)/2;
   track.scrollTo({left:x,behavior:animate&&!reduce.matches?'smooth':'instant'});
 }
 function move(step){show(active<0?(step>0?0:2):(active+step+3)%3)}
 toggle.onclick=()=>show(active<0?0:-1);
 names.forEach((el,i)=>el.onclick=()=>show(i));
 shell.querySelectorAll('.estate-nav button').forEach((el,i)=>el.onclick=()=>move(i?1:-1));
 shell.addEventListener('keydown',e=>{
   if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
   e.preventDefault();move(e.key==='ArrowRight'?1:-1);
 });
 track.addEventListener('scrollend',()=>{
   if(active<0)return;
   indicate(Math.round(2*track.scrollLeft/(track.scrollWidth-track.clientWidth)));
 });
 mobile.addEventListener('change',()=>show(mobile.matches?0:-1,false));
 show(mobile.matches?0:-1,false);
 const portrait=document.querySelector('.identity-portrait');
 portrait.addEventListener('pointermove',e=>{
   if(reduce.matches)return;
   const box=portrait.getBoundingClientRect();
   portrait.style.setProperty('--cut',100*(e.clientX-box.left)/box.width+'%');
 });
})();
