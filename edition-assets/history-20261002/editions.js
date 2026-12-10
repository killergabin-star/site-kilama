import {observeMeasureFigures} from '/observatory-assets/chart-core.mjs';
const en=document.documentElement.lang==='en',t=(fr,eng)=>en?eng:fr,lang=en?'en':'fr',prefix=en?'/en':'';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const main=document.querySelector('#comparison');
const num=n=>new Intl.NumberFormat(en?'en-GB':'fr-FR',{maximumFractionDigits:8}).format(n);
let stop=()=>{};
try {
 const [comparison,room]=await Promise.all(['/edition-assets/history-20261002/comparison.json','/workroom-assets/room.json'].map(async u=>{const r=await fetch(u);if(!r.ok)throw Error('source');return r.json();}));
 const items=comparison.instruments.filter(x=>x.status!=='UNCHANGED');
 function render(focus){
  stop();const q=new URLSearchParams(location.search),item=items.find(x=>x.id===q.get('indicator'))||items[0];
  const names=[...new Set([...item.before.rows,...item.after.rows].map(r=>r.series))];
  const name=names.includes(q.get('series'))?q.get('series'):names[0];
  const old=item.before.rows.filter(r=>r.series===name),fresh=item.after.rows.filter(r=>r.series===name);
  const before=t('Édition précédente','Previous edition'),after=t('Édition du 2 octobre','2 October edition');
  const a=new Map(old.map(r=>[r.date,r.value])),b=new Map(fresh.map(r=>[r.date,r.value]));
  const dates=[...new Set([...a.keys(),...b.keys()])].sort();
  const rounded=d=>item.id==='gpr-index'&&a.has(d)&&b.has(d)&&Math.round(a.get(d)*10)/10===b.get(d);
  const roundingCount=dates.filter(d=>a.has(d)&&b.has(d)&&a.get(d)!==b.get(d)&&rounded(d)).length;
  const otherCount=dates.filter(d=>a.has(d)&&b.has(d)&&a.get(d)!==b.get(d)&&!rounded(d)).length;
  const period=q.get('period')==='all'?'all':'recent';
  const status=d=>!a.has(d)?t('Date ajoutée à l’extrait','Date added to extract'):!b.has(d)?t('Absente du nouvel extrait','Absent from new extract'):a.get(d)!==b.get(d)?(rounded(d)?t('Compatible avec l’arrondi au dixième','Consistent with rounding to one decimal'):t('Valeur différente','Different value')):t('Identique','Unchanged');
  const rationale=item.id==='gpr-index'?t('Treize valeurs diffèrent de l’édition précédente. Les nouvelles valeurs correspondent au fichier public collecté ; les deux millésimes restent accessibles.','Thirteen values differ from the previous edition. The new values match the collected public file; both editions remain accessible.'):
   t('L’historique depuis 2010 complète l’ancien extrait. Toutes les dates et valeurs de juin–juillet déjà présentes sont conservées, sans raccordement artificiel.','History from 2010 extends the earlier extract. All previously available June–July dates and values are preserved, without an artificial splice.');
  const title=item.after.title[en?1:0];
  main.innerHTML=`<div class="edition-controls"><label>${t('Mesure','Measure')}<select id="indicator">${items.map(x=>`<option value="${x.id}" ${x.id===item.id?'selected':''}>${esc(x.after.title[en?1:0])}</option>`).join('')}</select></label><label>${t('Série','Series')}<select id="series">${names.map(n=>`<option ${n===name?'selected':''}>${esc(n)}</option>`).join('')}</select></label>${true?`<label>${t('Période du graphique','Chart period')}<select id="period"><option value="recent" ${period==='recent'?'selected':''}>${t('Depuis 2024','Since 2024')}</option><option value="all" ${period==='all'?'selected':''}>${t('Tout l’historique','Full history')}</option></select></label>`:''}</div>
   <section class="edition-sheet" aria-labelledby="measure-title"><div class="edition-heading"><div><p class="eyebrow">${esc(name)} · ${esc(item.after.unit)}</p><h2 id="measure-title">${esc(title)}</h2></div><a href="${prefix}/previous-edition/data/?indicator=${encodeURIComponent(item.id)}&series=${encodeURIComponent(name)}">${t('Ouvrir l’édition précédente','Open previous edition')} ↗</a></div>
   <div class="edition-legend"><span style="--series:${room.style.series[0]}" class="previous">${before}</span><span style="--series:${room.style.series[1]}">${after}</span></div><div class="measure-plot"></div><p class="edition-reading">${rationale}</p>
   <p class="edition-source">${t('Source déclarée par le producteur','Source declared by the producer')} : <a href="${esc(item.after.url)}">${esc(item.after.source)} ↗</a>. ${t('La présence d’un fichier actualisé ne vaut pas validation de ses chiffres.','An updated file does not establish the validity of its figures.')}</p>
   <div class="edition-downloads"><a href="/edition-assets/history-20261002/previous/${item.id}.csv" download>${t('CSV · édition précédente','CSV · previous edition')}</a><a href="/edition-assets/history-20261002/candidate/${item.id}.csv" download>${t('CSV · édition du 2 octobre','CSV · 2 October edition')}</a><a href="#edition-values">${t('Comparer toutes les valeurs','Compare all values')} ↓</a><a href="/observation-figures/${item.id}/${lang}/publication.pdf">${t('Figure · PDF','Figure · PDF')}</a></div></section>
   <section class="edition-values" id="edition-values"><h2>${t('Les valeurs, date par date','Values, date by date')}</h2><p>${t('Les dates sont celles des sources. Pour le GPR et les écarts souverains, le premier jour désigne le mois, pas une mesure quotidienne.','Dates come from the sources. For GPR and sovereign spreads, the first day denotes the month, not a daily observation.')}</p><div class="edition-table" tabindex="0" role="region" aria-label="${t('Tableau des éditions, défilement horizontal disponible','Edition table, horizontal scrolling available')}"><table><caption>${esc(title)} · ${esc(name)} · ${esc(item.after.unit)}</caption><thead><tr><th scope="col">Date</th><th scope="col">${before}</th><th scope="col">${t('Édition du 2 octobre','2 October edition')}</th><th scope="col">${t('Lecture','Reading')}</th></tr></thead><tbody>${dates.map(d=>`<tr><th scope="row"><time datetime="${d}">${d}</time></th><td>${a.has(d)?num(a.get(d)):'—'}</td><td>${b.has(d)?num(b.get(d)):'—'}</td><td>${status(d)}</td></tr>`).join('')}</tbody></table></div></section>`;
  const rows=[...old.map(r=>({...r,series:before})),...fresh.map(r=>({...r,series:after}))];
  const plotRows=period==='recent'?rows.filter(r=>r.date>='2024-01-01'):rows;
  const plotItem={...item.after,rows:plotRows,note:[rationale,rationale]};
  stop=observeMeasureFigures(main,()=>({item:plotItem,rows:plotRows}),{lang,palette:room.style.series,instance:'editions'});
  for(const id of ['indicator','series','period'])document.getElementById(id)?.addEventListener('change',e=>{const p=new URLSearchParams(location.search);p.set(id,e.target.value);if(id==='indicator')p.delete('series');history.pushState(null,'',location.pathname+'?'+p);render(id);});
  if(document.querySelector('.language'))document.querySelector('.language').href=(en?'':'/en')+'/editions/'+location.search;
  if(focus)document.getElementById(focus)?.focus();
 }
 render();addEventListener('popstate',()=>render());
}catch(e){main.insertAdjacentHTML('afterbegin',`<p role="alert">${t('La comparaison n’est pas disponible.','The comparison is unavailable.')} <a href="${prefix}/observatory/">${t('Revenir aux données','Return to data')}</a></p>`);}
