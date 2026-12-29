(()=>{
'use strict';
const all=(sel,from=document)=>Array.from(from.querySelectorAll(sel));
const one=(sel,from=document)=>from.querySelector(sel);
const english=document.documentElement.lang==='en';
const menus=all('.drawer,.ek-nav-item details,.ek-phone');
function closeExcept(el){for(const m of menus) if(m.open&&!m.contains(el))m.open=false;}
document.addEventListener('click',e=>{closeExcept(e.target);if(e.target.closest('.drawer a'))one('.drawer').open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){
 const m=menus.filter(x=>x.open).pop();if(m){m.open=false;one('summary',m).focus()}
}});
const search=one('#chercher');
if(search){
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]/g,' ').replace(/\s+/g,' ').trim();
 const entries=all('.case').map(x=>[x,norm(x.innerText+' '+x.dataset.index)]);
 const run=()=>{
  const text=norm(search.value),list=text.split(' ');let count=0;
  for(const [x,v] of entries){x.hidden=!list.every(k=>v.includes(k));if(!x.hidden)count++}
  one('#resultats').textContent=!text?'':english?(count?String(count)+(count===1?' result':' results'):'No matches. Try another country or topic.'):count===0?'Aucun Focus trouvé. Essaie un autre pays ou sujet.':count+(count>1?' résultats':' résultat');
 };
 search.addEventListener('input',run);window.addEventListener('pageshow',run);
}
function pick(b){
 const group=b.closest('.toggle');
 for(const z of all(':scope > .switch button',group))z.setAttribute('aria-pressed',String(z===b));
 for(const z of all(':scope > [data-pane]',group))z.hidden=z.dataset.pane!==b.dataset.pick;
}
for(const c of all('.switch')){
 const buttons=all('button',c);pick(buttons[0]);
 for(const b of buttons){b.addEventListener('click',()=>pick(b));}
}
const wbuttons=all('[data-world]');
function choose(i){
 for(const b of wbuttons)b.setAttribute('aria-pressed',String(+b.dataset.world===i));
 for(const c of all('.axis'))c.classList.toggle('hl',+c.dataset.row===i);
 for(const c of all('.heat tr>*'))c.classList.toggle('hl',i>=0 && c.cellIndex===i+1);
}
for(const b of wbuttons)b.addEventListener('click',()=>{
 const cur=b.getAttribute('aria-pressed')==='true'?-1:Number(b.dataset.world);choose(cur);
 if(matchMedia('(max-width:730px)').matches&&cur>=0)one('.panels').scrollIntoView({block:'start'});
});
function route(){
 if(!wbuttons.length)return;
 if(location.hash==='#regions')pick(one('[data-pick="regions"]'));
 if(/^#monde-[1-4]$/.test(location.hash))choose(+location.hash.slice(-1)-1);
}
route();addEventListener('hashchange',route);
document.documentElement.classList.add('ready');
const scale=one('.scale');
if(scale){
 const progress=one('.read-progress');
 const update=()=>{
   progress.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/(document.documentElement.scrollHeight-innerHeight||1)))+')'};
 addEventListener('scroll',update,{passive:true});
 const overflow=()=>{
   for (const t of all('.scrolltab')){t.classList.remove('overflow');const scroll=t.scrollWidth>t.clientWidth+1;t.classList.toggle('overflow',scroll);t.previousElementSibling.hidden=!scroll;if(scroll)t.setAttribute('tabindex','0');else t.removeAttribute('tabindex');}
   update();
 };
 addEventListener('resize',overflow);addEventListener('load',overflow);document.fonts.ready.then(overflow);
 function sizing(big){
  scale.setAttribute('aria-pressed',String(big));scale.setAttribute('aria-label',english?(big?'Reset text size':'Enlarge text'):big?'Rétablir la taille du texte':'Agrandir le texte');
  one('span',scale).textContent=big?'−':'+';
  document.documentElement.style.setProperty('--reader-size',big?'1.5rem':'');
  overflow();
 }
 let big=false;try{big=sessionStorage.getItem('vigie-2027-size')==='1'}catch{}
 sizing(big);scale.addEventListener('click',()=>{big=!big;sizing(big);try{sessionStorage.setItem('vigie-2027-size',big?'1':'0')}catch{}});
 const cur=one('.rail [aria-current]'),rail=one('.rail');
 if(cur&&rail.scrollHeight>rail.clientHeight&&cur.offsetTop>rail.clientHeight-70)rail.scrollTop=Math.max(0,cur.offsetTop-rail.clientHeight/2);
}
})();

(()=>{
 const swap=document.querySelector('.swap');
 if (!swap||swap.dataset.exact!=='1') return;
 const base=swap.href;
 const chosen=document.querySelector('.choices');
 const param=new URLSearchParams(location.search);
 const all=(s)=>Array.from(document.querySelectorAll(s));
 const set=(s)=>document.querySelector(s)?.click();
 if(chosen){
   const w=param.get('w');
   if(w && /^[1-4]$/.test(w)) set('[data-world="'+(Number(w)-1)+'"]:not([aria-pressed=true])');
   if(param.get('g')==='r') set('.geography [data-pick=regions]');
   for (const [key,scope] of [['i','monde'],['j','regions']]) {
     if(param.get(key)==='1')set('[data-pane='+scope+'] button[data-pick="1"]');
   }
 }
 const refresh=()=>{
   const dest=new URL(base);
   if(chosen){
    const val=(s)=>document.querySelector(s+'[aria-pressed=true]');
    const world=val('[data-world]');
    if(world)dest.searchParams.set('w',1+Number(world.dataset.world));
    if(val('button[data-pick=regions]'))dest.searchParams.set('g','r');
    for (const [k,v] of [['i','monde'],['j','regions']]){
      if(val('[data-pane='+v+'] button[data-pick="1"]'))dest.searchParams.set(k,'1');
    }
   } else if(location.hash && /^#[\w-]+$/.test(location.hash)){
     dest.hash=location.hash;
   }
   if(document.querySelector('.rapport-force[open]'))dest.searchParams.set('balance','open');
   swap.href=dest.href;
 };
 if(param.get('balance')==='open')for(const el of all('.rapport-force'))el.open=true;
 for(const el of all('.rapport-force'))el.addEventListener('toggle',refresh);
 document.addEventListener('click',refresh);addEventListener('hashchange',refresh);refresh();
})();

(()=>{
 const secondary=document.querySelector('.inline-lang'), primary=document.querySelector('.ek-mast .swap')||document.querySelector('.swap');
 if(secondary&&primary){
  const sync=()=>secondary.href=primary.href;
  new MutationObserver(sync).observe(primary,{attributes:true,attributeFilter:['href']});sync();
 }
 const reveal=()=>{
  const id=location.hash.slice(1);
  if(!id)return;
  const target=document.getElementById(id);
  if(!target)return;
  for(let n=target.parentElement;n;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true;
 };
 reveal();addEventListener('hashchange',reveal);
 const fr=document.documentElement.lang==='fr';
 for(const eq of document.querySelectorAll('.mathset')){eq.tabIndex=0;eq.setAttribute('role','group');eq.setAttribute('aria-label',fr?'Équation':'Equation')}
 document.addEventListener('click',ev=>{
   const note=ev.target.closest('.transcript sup a');
   if(!note || !note.hash || !note.href.startsWith(new URL('.',location.href).href)) return;
   try{sessionStorage.setItem('vg-note',JSON.stringify({name:note.href,from:location.href,top:window.scrollY}));}catch{}
 });
 function back(){
  document.querySelector('.back-note')?.remove();
  let note;
  try{note=JSON.parse(sessionStorage.getItem('vg-note'));}catch{}
  const dest=document.getElementById(location.hash.slice(1));
  if(!dest||!note||note.name!==location.href||!note.from.startsWith(new URL('.',location.href).href))return;
  const a=document.createElement('a');a.textContent=fr?'↩ Retour au texte':'↩ Back to the text';a.className='under back-note';a.href=note.from;
  a.addEventListener('click',ev=>{ if(history.length>1){ev.preventDefault();history.back()} });
  dest.appendChild(a);
 }
 addEventListener('hashchange',back);back();
})();
