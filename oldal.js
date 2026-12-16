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
 const search=$('input');
 function filter(){
  const tag=$('[data-filter][aria-pressed=true]').dataset.filter;
  all('.row').forEach(el=>el.hidden=!el.dataset.tags.includes(tag)||!fold(el.textContent).includes(fold(search.value.trim())));
  $('#empty').hidden=!!$('.row:not([hidden])')
 }
 all('[data-filter]').forEach(btn=>btn.onclick=()=>{
  all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));filter()
 });
 search.oninput=filter;filter()
}
bind();
