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
