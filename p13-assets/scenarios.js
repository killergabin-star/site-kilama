(() => {
 'use strict';
 const data=JSON.parse(document.getElementById('scenario-proposals').textContent),lang=document.documentElement.lang;
 const params=new URLSearchParams(location.search);
 let dossier=Object.hasOwn(data,params.get('dossier'))?params.get('dossier'):'ormuz';
 let situation=params.get('situation'),channel=params.get('channel');
 const text=(id,value)=>{document.getElementById(id).textContent=value;};
 function preserve(){
  const url=new URL(location.href);url.searchParams.set('dossier',dossier);url.searchParams.set('situation',situation);url.searchParams.set('channel',channel);history.replaceState(null,'',url);
  for(const a of document.querySelectorAll('.lang-switch a[hreflang]')){const target=new URL(a.getAttribute('href'),document.baseURI);target.search=url.search;a.href=target.href;}
 }
 function button(label,kind,id,pressed){
  const b=document.createElement('button');b.type='button';b.dataset[kind]=id;b.setAttribute('aria-pressed',String(pressed));b.textContent=label;return b;
 }
 function render(){
  const d=data[dossier];let s=d.situations.find(v=>v.id===situation)||d.situations[1];let c=d.channels.find(v=>v.id===channel)||d.channels[0];situation=s.id;channel=c.id;
  text('dossier-question',d.question[lang]);text('assumption',s.assumption[lang]);text('revision',s.revision[lang]);text('channel-question',c.question[lang]);text('watch',c.watch[lang]);
  for(const b of document.querySelectorAll('[data-dossier]'))b.setAttribute('aria-pressed',String(b.dataset.dossier===dossier));
  const situations=document.getElementById('situation-choices');situations.replaceChildren();
  for(const v of d.situations){let b=button(v.label[lang],'situation',v.id,v.id===situation);b.addEventListener('click',()=>{situation=v.id;render();document.querySelector('[data-situation="'+situation+'"]').focus();});situations.append(b);}
  const paths=document.getElementById('path-choices');paths.replaceChildren();
  for(const v of d.channels){let b=button('','channel',v.id,v.id===channel);b.className='path-row';for(const [name,value] of [['path-node',v.node[lang]],['path-arrow','→'],['path-outcome',(v.by_situation?.[situation]||v.outcome)[lang]]]){let span=document.createElement('span');span.className=name;span.textContent=value;if(name==='path-arrow')span.setAttribute('aria-hidden','true');b.append(span);}b.addEventListener('click',()=>{channel=v.id;render();document.querySelector('[data-channel="'+channel+'"]').focus();});paths.append(b);}
  const a=document.getElementById('dossier-source');a.href=d.source;a.textContent=d.source_title[lang]+' →';preserve();
 }
 for(const b of document.querySelectorAll('[data-dossier]'))b.addEventListener('click',()=>{dossier=b.dataset.dossier;situation=null;channel=null;render();});
 render();
})();
