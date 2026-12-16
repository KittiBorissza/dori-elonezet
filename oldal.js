const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const menu=$('#menu'), toggle=$('#toggle'), dialog=$('dialog');
function showMenu(open){
 menu.hidden=!open;
 toggle.setAttribute('aria-expanded',String(open));
 toggle.textContent=open?'Bezárás −':'Menü +';
}
toggle.onclick=()=>showMenu(menu.hidden);
document.addEventListener('click',e=>{if(e.target!==toggle)showMenu(false)});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!menu.hidden){showMenu(false);toggle.focus()}
 if(dialog.open&&['ArrowRight','ArrowLeft'].includes(e.key))move(e.key==='ArrowRight'?1:-1)
});
function header(){
 const hero=$('.hero');
 document.body.classList.toggle('scrolled',!hero||scrollY>hero.offsetHeight-44)
}
window.addEventListener('scroll',header,{passive:true});
function fit(){
 const h=$('.hero h1');
 if(!h)return;
 h.style.transform="none";const r=document.createRange();r.selectNodeContents(h);
 h.style.transform='scaleX('+((h.parentElement.clientWidth-innerWidth*(innerWidth <= 760 ? .10 : .08))/r.getBoundingClientRect().width)+')';
}
document.fonts.ready.then(fit);
window.addEventListener('resize',()=>{fit();header()});
let current=0,pics=[];
function move(n){
 current=(current+n+pics.length)%pics.length;
 const target=$('dialog img');
 target.src=pics[current].src;target.alt=pics[current].alt;
 $('dialog span').textContent=(current+1)+' / '+pics.length;
}
$('#close').onclick=()=>dialog.close();
$('#prev').onclick=()=>move(-1);
$('#next').onclick=()=>move(1);
function bind(){
 pics=all('.zoom img');
 all('.zoom').forEach((el,i)=>el.onclick=()=>{current=i;move(0);dialog.showModal()});
 fit();header();
 const portrait=$('.portrait');
 if(!portrait)return;
 portrait.onclick=()=>portrait.setAttribute('aria-pressed',String(portrait.getAttribute('aria-pressed')!=='true'));
 const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ');
 const search=$('.filters input'), clear=$('#clear'), hits=$('#hits');
 const rows=all('.row'), buttons=all('[data-filter]');
 function filter(){
  const tag=buttons.find(btn=>btn.getAttribute('aria-pressed')==='true').dataset.filter;
  const query=fold(search.value.trim());
  let count=0;
  for(const row of rows){
   row.hidden=!row.dataset.tags.includes(tag)||!fold(row.textContent).includes(query);
   if(!row.hidden)count++;
  }
  hits.textContent=String(count);
  $('#empty').hidden=count>0;
  clear.disabled=!tag&&!search.value;
 }
 function select(btn){
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
  filter();
 }
 buttons.forEach(btn=>btn.onclick=()=>select(btn));
 clear.onclick=()=>{
  search.value='';
  select(buttons[0]);
  buttons[0].focus({preventScroll:true});
 };
 search.oninput=filter;
 window.addEventListener('pageshow',filter);
 filter();
}
bind();

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const ribbon=$('.ribbon');
if(ribbon){
 const ticker=$('.ticker'), pause=ribbon.querySelector('button');
 function playback(paused){
  ticker.style.animationPlayState=paused?'paused':'running';
  pause.classList.toggle('play',paused);
  pause.setAttribute('aria-label',paused?'Mozgás indítása':'Mozgás szüneteltetése');
 }
 pause.hidden=false;
 playback(reduced.matches);
 reduced.addEventListener('change',()=>playback(reduced.matches));
 pause.onclick=()=>playback(ticker.style.animationPlayState==='running');

 const sheet=document.createElement('dialog');
 sheet.className='sheet';
 sheet.setAttribute('aria-labelledby','publication headline');
 sheet.innerHTML='<button aria-label="Bezárás">×</button><strong id="publication"></strong><p id="headline"></p><a target="_blank" rel="noopener"></a>';
 document.body.append(sheet);
 sheet.querySelector('button').onclick=()=>sheet.close();
 sheet.onclick=e=>{
  const r=sheet.getBoundingClientRect();
  if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)sheet.close();
 };
 const ordinary=e=>!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&e.button===0;
 all('.press').forEach(item=>{
  item.setAttribute('aria-haspopup','dialog');
  item.onclick=e=>{
   if(!ordinary(e)||!sheet.showModal)return;
   e.preventDefault();
   $('#publication').textContent=item.querySelector('span').textContent;
   $('#headline').textContent=item.querySelector('.headline').textContent;
   const link=sheet.querySelector('a');
   link.href=item.href;
   link.textContent=(/youtube|facebook/.test(item.hostname)?'Videó':'Cikk')+' megnyitása ↗';
   sheet.showModal();
  };
 });
 if(!reduced.matches&&'IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
   let n=0;
   for(const {target,isIntersecting} of entries){
    if(!isIntersecting)continue;
    observer.unobserve(target);
    target.style.setProperty('--delay',Math.min(n++,5)*45+'ms');
    target.classList.add('reveal');
   }
  });
  all('.wall a').forEach(item=>observer.observe(item));
 }
 all('.row').forEach(item=>item.addEventListener('click',e=>{
  if(!ordinary(e))return;
  all('.row img').forEach(img=>img.style.viewTransitionName='');
  if(!reduced.matches)item.querySelector('img').style.viewTransitionName='cover';
  try{sessionStorage.setItem('wall-return',JSON.stringify({from:location.href,to:item.href}))}catch{}
 }));
}
const back=$('.back');
if(back){
 try{
  const state=JSON.parse(sessionStorage.getItem('wall-return'));
  if(state?.to===location.href&&state.from.split('#')[0]===document.referrer.split('#')[0]&&history.length>1){
   back.onclick=e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();history.back();
   };
  }
 }catch{}
}
