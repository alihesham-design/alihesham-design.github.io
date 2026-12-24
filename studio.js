(()=>{
const menu=document.querySelector('#directory'),button=document.querySelector('.index-toggle');
button.onclick=()=>{menu.showModal();button.setAttribute('aria-expanded','true')};
menu.onclick=e=>{if(e.target.closest('button,a')||e.target===menu)menu.close()};
menu.onclose=()=>button.setAttribute('aria-expanded','false');
const prints=document.querySelector('.print-stack');
const cards=[...prints.children],indicator=document.querySelector('.print-controls output');
let page=0;
function turn(direction){
 page=(page+direction+cards.length)%cards.length;
 cards.forEach((card,i)=>{
  const distance=(i-page+cards.length)%cards.length;
  card.dataset.layer=distance===cards.length-1?7:Math.min(distance,2);
  card.inert=i!==page;
 });
 indicator.querySelector('small').textContent='0'+(page+1)+' / 08';
 indicator.lastChild.textContent=' '+cards[page].getAttribute('aria-label');
}
document.querySelectorAll('.print-controls button').forEach((el,i)=>el.onclick=()=>turn(i?1:-1));
document.querySelector('.folio').addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();
   const focusCard=prints.contains(e.target);
   turn(e.key==='ArrowLeft'?-1:1);
   if(focusCard)cards[page].focus({preventScroll:true});
 }
});
let start;
prints.addEventListener('touchstart',e=>start=e.touches.length===1?e.touches[0]:null,{passive:true});
prints.addEventListener('touchend',e=>{
 if(!start)return;
 const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
 if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*2)turn(dx<0?1:-1);
 start=null;
},{passive:true});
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
})();
