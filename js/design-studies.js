/* Optional local design studies. Default pages and publication content stay intact. */
(()=>{
'use strict';
const query=new URLSearchParams(location.search),level=query.get('design');
if(!['1','2','3'].includes(level))return;
const en=document.documentElement.lang==='en',tr=(fr,eng)=>en?eng:fr,prefix=en?'/en':'';
const root=location.pathname.replace(/^\/en(?=\/)/,'').replace(/^\/+|\/+$/g,'')||'home';
if(!['home','policy','research','data','foresight','teaching'].includes(root))return;
document.body.dataset.studyLevel=level;document.body.dataset.studyPage=root;
const labels={home:tr('Accueil','Home'),policy:'Policy',research:tr('Recherche','Research'),data:tr('Données','Data'),foresight:tr('Prospective','Foresight'),teaching:tr('Enseignement','Teaching')};
const refs={
 home:{name:'MIT Technology Review × The Companio',url:'https://www.pentagram.com/work/mit-technology-review',l2:tr('Une une éditoriale et des chemins de lecture hiérarchisés.','An editorial front page with distinct reading paths.'),l3:tr('Une double page : la promesse, les questions et les dossiers composent le même paysage.','A double-page composition: the promise, questions and dossiers form one landscape.')},
 policy:{name:'MIT Technology Review × The Companio',url:'https://www.pentagram.com/work/graphcore-the-companio',l2:tr('Titre, image, preuves et rubriques forment une grille éditoriale plus affirmée.','Headline, image, evidence and sections form a stronger editorial grid.'),l3:tr('Une composition de revue : grand titre, illustration et chiffres en vis-à-vis, puis les couvertures des éditions française et anglaise.','A publication spread: headline, illustration and numbers side by side, followed by the French and English edition covers.')},
 research:{name:'Complexity Science Hub × MIT Media Lab',url:'https://csh.ac.at/research/',l2:tr('On choisit une question avant de parcourir les références et les méthodes.','Choose a question before following its references and methods.'),l3:tr('Chaque programme devient un territoire visuel et navigable dans une même famille de signes.','Each programme becomes a visual, navigable territory within one family of marks.')},
 data:{name:'Our World in Data × Atlas of Economic Complexity',url:'https://atlas.hks.harvard.edu/explore/treemap',l2:tr('Les questions et les figures communes organisent l’entrée dans les mesures.','Questions and shared figures organise entry into the measures.'),l3:tr('Un observatoire de courbes à l’échelle de lecture réelle, relié aux valeurs et aux sources.','An observatory of curves at readable scale, connected to values and sources.')},
 foresight:{name:'Climate Tech Map × NGFS × En-ROADS',url:'https://climatetechmap.com/',l2:tr('Le choc, ses canaux et les décisions deviennent une carte de lecture.','The shock, its channels and decisions become a reading map.'),l3:tr('Un espace immersif relie la carte des canaux, le choix d’hypothèse et l’observation de contexte.','An immersive space connects the channel map, assumption selection and observed context.')},
 teaching:{name:'CORE Doing Economics × The Companio',url:'https://books.core-econ.org/doing-economics/',l2:tr('Un atelier est choisi par le travail à mener et le résultat attendu.','Choose a workshop through the task and intended output.'),l3:tr('L’enseignement prend la forme d’un manuel de travail : matière, méthode et production dans une double page.','Teaching becomes a working manual: material, method and output in a double-page spread.')}
};
function link(changes,path=location.pathname){const u=new URL(location.href);u.pathname=path;for(const[k,v]of Object.entries(changes))v===null?u.searchParams.delete(k):u.searchParams.set(k,v);u.hash='main-content';return u.pathname+u.search+u.hash;}
function controls(){
 if(document.querySelector('.study-controls'))return;
 const bar=document.createElement('aside');bar.className='study-controls';bar.setAttribute('aria-label',tr('Comparer les transpositions REA','Compare REA design transfers'));
 const head=document.createElement('div');head.className='study-control-line';
 const name=document.createElement('span');name.textContent=tr('Atelier de revue · '+labels[root],'Design review · '+labels[root]);head.append(name);
 const nav=document.createElement('nav');nav.setAttribute('aria-label',tr('Force de la proposition','Strength of the proposal'));
 [['1',tr('Structure','Structure')],['2',tr('Expérience','Experience')],['3',tr('Signature','Signature')]].forEach(([n,t])=>{const a=document.createElement('a');a.href=link({design:n,proposal:null});a.textContent=n+' · '+t;if(n===level)a.setAttribute('aria-current','page');nav.append(a)});head.append(nav);
 const select=document.createElement('select');select.setAttribute('aria-label',tr('Page à comparer','Page to compare'));Object.entries(labels).forEach(([id,label])=>{const o=document.createElement('option');o.value=id;o.textContent=label;o.selected=id===root;select.append(o)});select.onchange=()=>{location.href=prefix+(select.value==='home'?'/':'/'+select.value+'/')+'?design='+level;};head.append(select);bar.append(head);
 const note=document.createElement('details');const summary=document.createElement('summary');summary.textContent=tr('La leçon REA et sa transposition','The REA lesson and its application');note.append(summary);const p=document.createElement('p'),a=document.createElement('a');a.href=refs[root].url;a.target='_blank';a.rel='noopener';a.textContent=refs[root].name;p.append(a,document.createTextNode(' — '+(level==='1'?tr('La mouture actuelle sert de point de comparaison.','The current version is the comparison baseline.'):refs[root]['l'+level])));note.append(p);bar.append(note);document.querySelector('main').before(bar);
 document.querySelectorAll('.site-nav a,.site-header a,.lang-switch a[hreflang]').forEach(a=>{const u=new URL(a.getAttribute('href'),location.href);if(u.origin===location.origin&&(/^(\/en)?\/(research|policy|data|foresight|teaching)\/$/.test(u.pathname)||['/','/en/'].includes(u.pathname))){u.searchParams.set('design',level);a.href=u.pathname+u.search;}});
}
const cleanClone=node=>{const n=node.cloneNode(true);[n,...n.querySelectorAll('[id]')].forEach(x=>x.removeAttribute('id'));return n;};
function reports(parent){const t=document.getElementById('study-reports-template');if(t)parent.append(t.content.cloneNode(true));}
function mark(index){const paths=['M18 30H65V62H110V95H145','M20 28H70V70H140M20 112H70V70','M24 38H136M40 38V120M80 38V120M120 38V120M24 120H136','M25 100L65 60H110V30M65 60V125M110 30H142','M20 80H58L96 30M58 80L96 80M58 80L96 130'];return `<svg class="study-axis-mark" viewBox="0 0 165 155" aria-hidden="true" focusable="false"><path d="M20 10V145M60 10V145M100 10V145M140 10V145M8 30H155M8 70H155M8 110H155" fill="none" stroke="currentColor" stroke-width=".5" opacity=".2"/><path d="${paths[index%paths.length]}" fill="none" stroke="currentColor" stroke-width="9" stroke-linejoin="miter"/></svg>`;}
function browser(items,kind){
 const wrap=document.createElement('section');wrap.className='study-browser study-browser--'+kind;wrap.id='study-browser';
 const nav=document.createElement('nav');nav.className='study-browser-nav';nav.setAttribute('aria-label',kind==='research'?tr('Choisir une question','Choose a question'):tr('Choisir un atelier','Choose a workshop'));
 const panel=document.createElement('section');panel.className='study-browser-panel';panel.setAttribute('aria-live','polite');panel.setAttribute('aria-label',kind==='research'?tr('Question sélectionnée','Selected question'):tr('Atelier sélectionné','Selected workshop'));
 const key=kind==='research'?'research-topic':'workshop';let current=Math.max(0,Math.min(items.length-1,Number(query.get(key))||0));
 function show(n,save){current=n;wrap.dataset.selected=n;panel.replaceChildren();const art=document.createElement('div');art.className='study-mark';art.innerHTML=mark(n);panel.append(art);const content=document.createElement('div');content.className='study-browser-content';content.append(cleanClone(items[n]));panel.append(content);[...nav.querySelectorAll('button')].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));if(save){const u=new URL(location.href);u.searchParams.set(key,n);history.replaceState(null,'',u.pathname+u.search+u.hash);}}
 items.forEach((item,n)=>{const b=document.createElement('button');b.type='button';b.textContent=item.querySelector('h3')?.textContent||item.querySelector('.s-kicker')?.textContent||'';b.onclick=()=>show(n,true);nav.append(b);});wrap.append(nav,panel);show(current,false);return wrap;
}
function carryLevel(){document.querySelectorAll('main a[href]').forEach(a=>{const u=new URL(a.getAttribute('href'),location.href);if(u.origin===location.origin&&(/^(\/en)?\/(research|policy|data|foresight|teaching)\/$/.test(u.pathname)||['/','/en/'].includes(u.pathname))){u.searchParams.set('design',level);a.setAttribute('href',u.pathname+u.search+u.hash);}});}
function transform(){
 controls();carryLevel();if(level==='1'||document.body.dataset.room)return;
 const main=document.querySelector('main');if(main.dataset.studyApplied)return;main.dataset.studyApplied=level;
 if(root==='home'){
   const hero=main.querySelector('.hero-editorial--home'),paths=main.querySelector('.home-reader-paths'),dossiers=main.querySelector('#dossiers');if(!hero||!paths||!dossiers)return;
   if(level==='2')hero.append(paths);else{const spread=document.createElement('section');spread.className='study-home-spread';main.insertBefore(spread,hero);spread.append(hero,dossiers);spread.after(paths);reports(main.querySelector('.publication-hub'));}
 }else if(root==='policy'){
   const spread=main.querySelector('.editorial-spread'),evidence=main.querySelector('.editorial-evidence');if(level==='3'&&spread&&evidence)spread.append(evidence);reports(main);
 }else if(root==='research'||root==='teaching'){
   const items=[...main.querySelectorAll(root==='research'?'.s-questions>article':'.s-tools>article')];if(!items.length)return;const view=browser(items,root);const intro=main.querySelector('.s-intro');if(level==='3'){const spread=document.createElement('section');spread.className='study-section-spread';intro.before(spread);spread.append(intro,view);}else intro.after(view);
 }
}
transform();window.addEventListener('workroom:rendered',transform);
})();
