/* One navigation behaviour for readers, catalogues and the data workspace.
   Native details remain usable without JavaScript. No click on a reading link
   is intercepted. Delegation survives the edition application's re-render. */
(()=>{
 const itemOf=node=>node?.closest?.('.ek-nav-item');
 const disclosure=item=>item?.querySelector('details.ek-nav-group');
 let dismissed=null;
 const closeOthers=except=>document.querySelectorAll('.ek-nav-group[open]').forEach(d=>{if(d!==except){d.open=false;delete d.dataset.hoverOpened;}});
 document.addEventListener('pointerover',event=>{
  if(event.pointerType==='touch')return;
  const item=itemOf(event.target);if(!item||item.contains(event.relatedTarget)||item===dismissed)return;
  const d=disclosure(item);closeOthers(d);if(d&&!d.open){d.open=true;d.dataset.hoverOpened='true';}
 });
 document.addEventListener('pointerout',event=>{
  const item=itemOf(event.target);
  if(item&&!item.contains(event.relatedTarget)&&dismissed===item)dismissed=null;
  // The panel starts below the masthead, while each label is vertically
  // centred. Keep it open through the intervening masthead padding.
  const mast=event.target.closest?.('.ek-mast');
  if(!mast||mast.contains(event.relatedTarget))return;
  mast.querySelectorAll('.ek-nav-group[open]').forEach(d=>{
   if(!itemOf(d).contains(document.activeElement)){d.open=false;delete d.dataset.hoverOpened;}
  });
 });
 document.addEventListener('focusin',event=>{
  const item=itemOf(event.target);if(!item){closeOthers();dismissed=null;return;}
  if(item===dismissed)return;
  const d=disclosure(item);closeOthers(d);if(d&&!event.target.closest('summary')){d.open=true;delete d.dataset.hoverOpened;}
 });
 document.addEventListener('focusout',event=>{
  const item=itemOf(event.target);if(item&&!item.contains(event.relatedTarget)){const d=disclosure(item);if(d)d.open=false;}
 });
 document.addEventListener('keydown',event=>{
  if(event.key!=='Escape')return;
  const item=itemOf(event.target),d=disclosure(item);
  if(d?.open){event.preventDefault();dismissed=item;d.open=false;d.querySelector('summary').focus();}
 });
 document.addEventListener('click',event=>{
  const summary=event.target.closest?.('.ek-nav-group > summary');
  if(summary){
   const d=summary.parentElement,hoverOpened=d.dataset.hoverOpened==='true';
   delete d.dataset.hoverOpened;
   // A pointer click on a disclosure just opened by hover confirms it. A
   // second click, keyboard activation and touch retain native toggling.
   if(event.detail>0&&d.open&&hoverOpened)event.preventDefault();
  }else if(!itemOf(event.target)){closeOthers();dismissed=null;}
 });
 document.addEventListener('toggle',event=>{
  if(event.target.matches?.('.ek-nav-group')&&event.target.open)closeOthers(event.target);
 },true);
 // Preserve inbound links to former rubrics. Resolve only absent targets, so
 // current article anchors and native browser navigation keep their meaning.
 let legacyMap;
 async function restoreFragment(){
  const original=location.href;let fragment;
  try{fragment=decodeURIComponent(location.hash.slice(1));}catch{return;}
  if(!fragment)return;
  const target=document.getElementById(fragment);
  if(target){
   for(let p=target.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
   if(target.tagName==='DETAILS')target.open=true;
   target.scrollIntoView();return;
  }
  try{
   legacyMap??=fetch('/legacy-navigation.json').then(r=>r.ok?r.json():null);
   const map=await legacyMap;if(location.href!==original)return;
   const route=location.pathname.replace(/\/*$/,'/'),next=map?.routes?.[route]?.[fragment];
   if(!next)return;
   const url=new URL(next,location.origin);
   if(url.origin!==location.origin||url.href===original)return;
   url.search=location.search;location.replace(url.href);
  }catch{/* The regular page and its native links remain available. */}
 }
 window.addEventListener('hashchange',restoreFragment);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',restoreFragment,{once:true});
 else restoreFragment();
})();

/* A translated project keeps its stable anchor. Without JS the menu stays open. */
(()=>{
 if(!document.querySelector('.current-catalogue'))return;
 const nav=document.querySelector('.site-header .ek-primary');
 const link=document.querySelector('.site-header [data-language-link]');
 if(link){
  const keepProject=()=>{link.hash=/^#(projects|(topic|project)-[a-z0-9-]+)$/.test(location.hash)?location.hash:'';};
  keepProject();window.addEventListener('hashchange',keepProject);
 }
 if(!nav)return;
 const btn=document.createElement('button');
 btn.className='research-menu-button';btn.type='button';
 nav.id='research-navigation';btn.setAttribute('aria-controls',nav.id);
 const setOpen=open=>{
  nav.classList.toggle('is-open',open);
  btn.setAttribute('aria-expanded',String(open));
  btn.textContent=open?(document.documentElement.lang==='en'?'Close ×':'Fermer ×'):'Menu +';
 };
 setOpen(false);nav.before(btn);
 btn.addEventListener('click',()=>setOpen(btn.getAttribute('aria-expanded')!=='true'));
 nav.addEventListener('keydown',e=>{if(e.key==='Escape'&&!nav.querySelector('details[open]')){setOpen(false);btn.focus();}});
})();

