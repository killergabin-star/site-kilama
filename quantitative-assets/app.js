(() => {
  'use strict';
  const params=new URLSearchParams(location.search),form=document.querySelector('.filters'),language=document.querySelector('[data-language-link]');
  const keepLanguage=()=>{if(language)language.href=language.pathname+location.search+location.hash};
  keepLanguage();
  if(form){
    const fields=['query','kind','theme'],keys=['q','kind','theme'];
    fields.forEach((id,i)=>document.getElementById(id).value=params.get(keys[i])||'');
    const apply=()=>{
      const query=document.getElementById('query').value.trim().toLocaleLowerCase(),kind=document.getElementById('kind').value,theme=document.getElementById('theme').value;
      let count=0;
      document.querySelectorAll('#collection .object,.library main>.collection .object,.chronicle .timeline .object').forEach(e=>{const visible=(!query||(e.dataset.search+' '+e.textContent).toLocaleLowerCase().includes(query))&&(!kind||e.dataset.kind===kind)&&(!theme||e.dataset.theme===theme);e.hidden=!visible;if(visible)count++});
      document.querySelectorAll('.moment').forEach(e=>e.hidden=![...e.querySelectorAll('.object')].some(x=>!x.hidden));
      document.getElementById('results').textContent=document.documentElement.lang==='fr'?(count?(count===1?'Une ressource correspond à ce parcours.':count+' ressources correspondent à ce parcours.'):'Aucune ressource. Modifiez les filtres.'):(count?(count===1?'One resource matches this route.':count+' resources match this route.'):'No resources. Change the filters.');
      const p=new URLSearchParams(location.search);[query,kind,theme].forEach((v,i)=>v?p.set(keys[i],v):p.delete(keys[i]));history.replaceState(null,'',location.pathname+(p.size?'?'+p:'')+location.hash);keepLanguage();
    };
    form.addEventListener('input',apply);form.addEventListener('change',apply);form.addEventListener('submit',e=>e.preventDefault());form.addEventListener('reset',()=>setTimeout(apply,0));apply();
  }
  // The byte-identical source controller resolves JSON relative to source-raw.
})();
