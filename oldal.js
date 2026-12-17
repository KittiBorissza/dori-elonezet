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
 let visible=false, frame=0, last=0;
 const reels=all('#sajto .reel').map(el=>{
  const base=el.firstElementChild, speed=Number(el.dataset.speed);
  for(const side of ['before','after']){
   const copy=base.cloneNode(true);
   copy.setAttribute('aria-hidden','true');
   copy.querySelectorAll('a').forEach(a=>a.tabIndex=-1);
   base[side](copy);
  }
  let period=0, fraction=0, pointer=null, dragged=false, until=0;
  function size(){
   const width=base.getBoundingClientRect().width;
   if(!width||width===period)return;
   el.scrollLeft=period?el.scrollLeft*width/period:width;
   period=width;
  }
  size();
  new ResizeObserver(size).observe(base);
  function loop(){
   if(!period)return;
   if(el.scrollLeft<period*.45)el.scrollLeft+=period;
   else if(el.scrollLeft>period*1.55)el.scrollLeft-=period;
  }
  function hold(){until=performance.now()+180}
  el.addEventListener('scroll',()=>{
   if(performance.now()<until)hold();
   if(!pointer)loop();
  },{passive:true});
  el.addEventListener('wheel',e=>{
   if(e.deltaX||e.shiftKey)hold();
  },{passive:true});
  el.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();hold();
   el.scrollLeft+=(e.key==='ArrowRight'?1:-1)*el.clientWidth*.55;
  });
  el.ondragstart=()=>false;
  el.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary)return;
   dragged=false;pointer=e;
  });
  el.addEventListener('pointermove',e=>{
   if(pointer?.pointerId!==e.pointerId||e.pointerType!=='mouse')return;
   const dx=e.clientX-pointer.clientX;
   if(!dragged&&Math.abs(dx)<5)return;
   if(!dragged){el.setPointerCapture(e.pointerId);el.classList.add('dragging')}
   dragged=true;el.scrollLeft-=dx;pointer=e;loop();
  });
  function release(e){
   if(pointer?.pointerId!==e.pointerId)return;
   if(e.type==='pointercancel')hold();
   pointer=null;el.classList.remove('dragging');loop();
  }
  window.addEventListener('pointerup',release);
  window.addEventListener('pointercancel',release);
  el.addEventListener('click',e=>{
   if(dragged&&e.detail){e.preventDefault();e.stopPropagation();dragged=false}
  },true);
  return (time,dt)=>{
   if(pointer||time<until||el.matches(':focus-visible')||el.querySelector(':focus-visible'))return;
   fraction+=speed*dt;
   const px=Math.trunc(fraction);
   if(px){fraction-=px;el.scrollLeft+=px;loop()}
  };
 });
 function step(time){
  frame=0;
  if(!visible||reduced.matches)return;
  const dt=last?Math.min(time-last,80)/1000:0;
  last=time;
  if(!sheet.open)reels.forEach(move=>move(time,dt));
  frame=requestAnimationFrame(step);
 }
 function schedule(){
  cancelAnimationFrame(frame);last=0;
  if(visible&&!reduced.matches)frame=requestAnimationFrame(step);
 }
 const area=$('#sajto');
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;schedule();
 }).observe(area);
 else visible=true;
 schedule();
 reduced.addEventListener('change',schedule);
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
 // Match each grid row to its distance inside the viewport, once per visit.
 const wall=$('#projektek .wall');
 if(wall&&!reduced.matches&&'IntersectionObserver' in window){
  const pending=new Set(wall.querySelectorAll('.row'));
  let frame=0, nearby=false;
  function finish(){
   observer.disconnect();
   window.removeEventListener('scroll',queue);
   window.removeEventListener('resize',queue);
   wall.removeEventListener('focusin',finish);
   reduced.removeEventListener('change',finish);
   for(const el of pending)el.style.removeProperty('--arrival');
   pending.clear();
  }
  function paint(){
   frame=0;
   const height=window.innerHeight;
   const range=Math.min(120,height*.16);
   // offsetTop ignores the animated translation. The wall is the offset parent.
   const edge=height-wall.getBoundingClientRect().top;
   const positions=Array.from(pending,el=>[el,el.offsetTop]);
   for(const [el,top] of positions){
    if(el.hidden || edge - top < -160)continue;
    const t=Math.max(0,Math.min(1,(edge-top)/range));
    if(t===1){
     el.style.removeProperty('--arrival');
     pending.delete(el);
    }else{
     el.style.setProperty('--arrival',String((1-t)**2));
    }
   }
   if(!pending.size)finish();
  }
  function queue(){
   if(nearby&&!frame)frame=requestAnimationFrame(paint);
  }
  const observer=new IntersectionObserver(([entry])=>{
   nearby=entry.isIntersecting;
   if(nearby)queue();
  },{rootMargin:'320px 0px'});
  observer.observe(wall);
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue);
  wall.addEventListener('focusin',finish);
  reduced.addEventListener('change',finish);
  document.querySelector('.finder').addEventListener('toggle',finish,{once:true});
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
   if(new URL(state.from).pathname.endsWith('/portfolio.html')){back.textContent='← Projektválogatás';back.href=state.from}
   back.onclick=e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();history.back();
   };
  }
 }catch{}
}

let noticeTimer;
function notify(message){
 const output=$('#feedback');
 output.textContent=message;
 clearTimeout(noticeTimer);
 noticeTimer=setTimeout(()=>output.textContent='',3000);
}
async function copyText(value,message){
 try{
  await navigator.clipboard.writeText(value);
  notify(message);
 }catch{
  window.prompt('Jelöld ki és másold ki:',value);
 }
}
async function shareLink(url,title){
 if(navigator.share){
  try{await navigator.share({title,url});return}
  catch(err){if(err.name==='AbortError')return}
 }
 await copyText(url,'Link a vágólapon');
}
const qr=$('#qr');
$('#show-qr')?.addEventListener('click',()=>qr.showModal());
$('#qr button').onclick=()=>qr.close();
qr.onclick=e=>{if(e.target===qr)qr.close()};
$('[data-copy]')?.addEventListener('click',e=>copyText(e.currentTarget.dataset.copy,'E-mail-cím a vágólapon'));
all('.share-page').forEach(button=>button.onclick=()=>{
 const link=new URL(location.href);
 if(!document.body.classList.contains('portfolio'))link.search='';
 link.hash='';
 shareLink(link.href,document.title);
});

function collection(){
 const cards=all('.pick');
 const known=new Set(cards.map(n=>n.dataset.key));
 const url=new URL(location.href);
 const ids=(url.searchParams.get('p')||'').split(',').filter(k=>known.has(k));
 const selected=new Set(ids);
 let editing=!selected.size||url.searchParams.has("edit");
 const guide=$('#guide'),help=guide.textContent;
 function link(){
  const target=new URL(location.pathname,location.origin);
  if(selected.size)target.search='?p='+Array.from(selected).join(',');
  return target.href;
 }
 function update(){
  const count=selected.size;
  document.body.classList.toggle('editing',editing);
  for(const item of cards){
   const active=selected.has(item.dataset.key);
   const button=item.querySelector('button');
   item.hidden=!editing&&!active;
   button.hidden=!editing;
   button.textContent=active?'✓':'+';
   button.setAttribute('aria-pressed',String(active));
   item.querySelector('a').tabIndex=editing?-1:0;
  }
  $('#total').textContent=count+(editing?' kijelölve':' projekt');
  $('#preview').hidden=!editing;
  $('#reset-list').hidden=!editing||!count;
  $('#send').hidden=$('#copy-list').hidden=editing;
  $('#total').hidden=!editing;
  $('#preview').textContent=count?'Előnézet →':'Előnézet';
  $('#edit').hidden=editing;
  guide.hidden=!editing;
  for(const id of ['#preview','#send','#copy-list','#reset-list'])$(id).disabled=!count;
  history.replaceState(null,'',link()+(editing&&count?'&edit=1':''));
 }
 if(!ids.length&&url.searchParams.has('p'))guide.textContent='Ez a válogatás nem található. '+help;
 for(const item of cards){
  item.onclick=e=>{
   if(!editing){
    try{sessionStorage.setItem('wall-return',JSON.stringify({from:location.href,to:item.querySelector('a').href}))}catch{}
    return;
   }
   e.preventDefault();
   const key=item.dataset.key;
   if(selected.has(key))selected.delete(key);else selected.add(key);
   update();
  };
 }
 function view(edit){editing=edit;update();window.scrollTo({top:0,behavior:'instant'})}
 $('#preview').onclick=()=>view(false);
 $('#edit').onclick=()=>view(true);
 $('#reset-list').onclick=()=>{selected.clear();update()};
 $('#copy-list').onclick=()=>copyText(link(),'A válogatás linkje a vágólapon');
 $('#send').onclick=()=>shareLink(link(),document.title);

 update();
}
if($('#choices'))collection();

const examples=all('.work-example');
const offers=all('.offer');
offers.forEach((item,index)=>{
 const reveal=()=>{
  const active=offers.findIndex(el=>el.open);
  examples.forEach((example,n)=>example.hidden=n!==(active<0?index:active));
 };
 item.addEventListener('pointerenter',reveal);
 item.addEventListener('focusin',reveal);
 item.addEventListener('toggle',()=>{
  reveal();
  if(item.open && item.getBoundingClientRect().top<64)
   item.scrollIntoView({block:'start',behavior:'instant'});
 });
});
all('[data-bio]').forEach(button=>button.onclick=()=>{
 copyText(document.getElementById(button.dataset.bio).textContent,'Bemutatkozás a vágólapon');
});
