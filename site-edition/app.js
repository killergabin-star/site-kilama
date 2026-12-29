const [C,R,B,E]=await Promise.all([fetch('/site-edition/content.json',{cache:'no-cache'}).then(r=>r.json()),fetch('/workroom-assets/room.json',{cache:'no-cache'}).then(r=>r.json()),fetch('/site-edition/business.json',{cache:'no-cache'}).then(r=>r.json()),fetch('/site-edition/edition.json',{cache:'no-cache'}).then(r=>r.json())]);
const app=document.querySelector('#app');
let q=new URLSearchParams(location.search);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const en=()=>location.pathname.startsWith('/en/');
const t=(fr,eng)=>en()?eng:fr;
const tx=x=>Array.isArray(x)?x[en()?1:0]:typeof x==='object'?(x[en()?'en':'fr']||''):x;
const lang=()=>en()?'en':'fr';
const pages=['home','research','policy','data','panorama','figures','foresight','teaching','reports'];
const page=()=>{let p=location.pathname.replace(/^\/en\//,'/').split('/')[1];return E.native_results_review&&/\/ateliers\/resultats\/?$/.test(location.pathname)?'producerreview':/\/policy\/dossiers\/normes-expertise\/?$/.test(location.pathname)?'norms':pages.includes(p)?p:'home';};
const path=(p,params={})=>`${en()?'/en':''}/${p==='home'?'':p+'/'}${Object.keys(params).length?'?'+new URLSearchParams(params):''}`;
function u(changes={}){let p=new URLSearchParams(q);for(let[k,v]of Object.entries(changes))v===null?p.delete(k):p.set(k,v);return location.pathname+(p.size?'?'+p:'');}
const image=(name,alt,cls='')=>`<img src="/site-edition/assets/${name}" alt="${esc(alt)}" class="${cls}">`;
const a=(href,label,cls='')=>`<a href="${href}" class="${cls}">${label} <span aria-hidden="true">↗</span></a>`;
const articleHref=x=>en()&&x.enhref?x.enhref:x.href;
const badge=()=>'<span class="lang-badge">FR</span>';
const number=x=>x.toLocaleString(en()?'en-GB':'fr-FR',{maximumFractionDigits:2});
const mById=id=>R.instruments.find(x=>x.id===id)||R.instruments[0];
function last(m){let date=m.rows.map(x=>x.date).sort().at(-1);return m.rows.filter(x=>x.date===date);}
function safeBody(html){let d=new DOMParser().parseFromString(html,'text/html');d.querySelectorAll('script,style,iframe,form,input,button').forEach(x=>x.remove());d.querySelectorAll('*').forEach(el=>{for(let attr of [...el.attributes])if(!['href','lang','scope','class'].includes(attr.name))el.removeAttribute(attr.name);if(el.hasAttribute('href')&&!/^(https?:|mailto:|\/|#)/.test(el.getAttribute('href')))el.removeAttribute('href');});return d.body.innerHTML;}
function mast(){let p=page();return `<a class="skip" href="#main">${t('Aller au contenu','Skip to content')}</a><header class="mast ek-mast"><a class="wordmark ek-wordmark" href="${path('home')}">Eric Kilama<span>${t('Économie · Géopolitique · Prospective','Economics · Geopolitics · Foresight')}</span></a><nav class="ek-primary" aria-label="${t('Navigation principale','Main navigation')}">${E.navigation.entries.map(x=>{const href=(en()?'/en':'')+x.href;return `<div class="ek-nav-item"><a href="${href}" ${(p===x.id||(p==='norms'&&x.id==='policy')||(['panorama','figures'].includes(p)&&x.id==='data'))?'aria-current="page"':''}>${esc(tx(x.label))}</a><details class="ek-nav-group"><summary aria-label="${esc(t('Rubriques : ','Sections: ')+tx(x.label))}"></summary><div class="ek-nav-panel"><div class="ek-nav-intro"><a href="${href}">${esc(tx(x.label))} ↗</a><p>${esc(tx(x.description))}</p></div><div class="ek-nav-links">${x.links.map(y=>`<a href="${(en()?'/en':'')+y.href}">${esc(tx(y.label))}</a>`).join('')}</div></div></details></div>`;}).join('')}</nav><a class="language" href="${(en()?'':'/en')+location.pathname.replace(/^\/en/,'')+location.search+(page()==='data'?esc(location.hash):'')}" lang="${en()?'fr':'en'}">${en()?'FR':'EN'}</a></header>`;}

function retainedDiscovery(current){return (C.retained?.surfaces||[]).filter(e=>e.current===current).map(e=>`<p class="retained-presentation-link"><a href="${esc(e.route)}" hreflang="fr">${esc(en()?e.label_en+' · French archive':e.label)}</a></p>`).join('');}
function retainedProgramme(){return C.retained?.programme?`<details class="retained-programme"><summary>${t('Les axes de formation professionnelle','Professional programme · French version')}</summary><div lang="fr">${C.retained.programme.html}</div></details>`:'';}
function foot(){return `<footer class="foot ek-foot"><a class="wordmark ek-wordmark" href="${path('home')}">Eric Kilama</a><nav aria-label="${t('Lectures et informations','Further reading and information')}"><a href="${en()?'/en':''}/about/">${t('À propos','About')}</a><a href="${en()?'/en':''}/policy/catalogue/">${t('Toutes les analyses','All analyses')}</a><a href="${en()?'/en':''}/library/">${t('Bibliothèque de données','Data library')}</a><a href="${en()?'/en':''}/index.xml">RSS</a><a href="mailto:kilamaericgabin@yahoo.fr">Contact</a><a href="/trust/">${t('Authenticité','Authenticity · FR')}</a>${retainedDiscovery(page()==='home'?'/':page()==='about'?'/about/':'')}</nav><p>© ${new Date().getFullYear()} Eric Gabin Kilama${E.preview?' · '+t('Préversion locale','Local preview'):''}</p></footer>`;}
function table(m,rows=m.rows){return `<div class="table-scroll"><table><caption>${esc(tx(m.title))} · ${esc(m.unit)}</caption><thead><tr><th>${t('Date','Date')}</th><th>${t('Série','Series')}</th><th>${t('Valeur','Value')} (${esc(m.unit)})</th></tr></thead><tbody>${rows.map(r=>`<tr><th scope="row">${esc(r.date)}</th><td>${esc(r.series)}</td><td data-value="${r.value}">${number(r.value)}</td></tr>`).join('')}</tbody></table></div>`;}
function figure(id,{compact=false,heading=true}={}){let m=mById(id),available=C.policy.available_figures[lang()].includes(id);return `<figure class="evidence ${compact?'compact':''}"><figcaption><span>${m.state==='archive'?t('Archive datée','Dated archive'):t('Série observée · édition conservée','Observed series · retained edition')}</span>${heading?`<h3>${esc(tx(m.title))}</h3>`:''}</figcaption>${available?`<a href="/observation-figures/${id}/${lang()}/publication-vector.svg" target="_blank" aria-label="${t('Agrandir la figure','Enlarge the figure')}"><img src="/observation-figures/${id}/${lang()}/publication-vector.svg" alt="${esc(tx(m.title)+'. '+tx(m.note))}" width="576" height="360"></a>`:table(m)}<footer>${a(m.url,esc(m.source))}<a href="/workroom-assets/${id}.csv" download>CSV ↓</a>${available?`<a href="/observation-figures/${id}/${lang()}/publication.pdf">PDF ↓</a>`:''}</footer><p class="evidence-note">${esc(tx(m.note))}</p></figure>`;}
function featuredArticles(){const id=C.policy.featured[lang()].primary;return [...C.policy.articles].sort((a,b)=>Number(b.id===id)-Number(a.id===id));}
function depthFeature(){const selected=C.policy.featured[lang()];if(selected.depth_article){const x=C.policy.articles.find(x=>x.id===selected.depth_article);return {href:articleHref(x),title:tx(x.title),deck:tx(x.dek),shelf_dek:x.shelf_dek&&tx(x.shelf_dek),kind:t('Note d’analyse','Policy analysis'),language:lang(),visual:publicationImage(x),family:'policy'};}return C.reports[lang()].find(r=>r.href===selected.depth_report);}
function book(r=C.reports[lang()][0]){return r?`<figure class="book ${r.family==='policy'?'depth-article':'report-real-cover'}"><a href="${r.href}" hreflang="${r.language}">${r.visual}</a><figcaption>${esc(r.kind)} · ${r.language.toUpperCase()}</figcaption></figure>`:'';}
function depthCard(){const r=depthFeature();return `<p class="eyebrow">${t('Prendre du recul','Take the longer view')}</p><h2>${esc(r.title)}</h2>${book(r)}${a(r.family==='policy'?r.href:path('reports'),r.family==='policy'?t('Lire l’analyse','Read the analysis'):t('Lire les rapports','Read the reports'),'arrow')}`;}
function reportShelf(){const r=depthFeature();return r?`<section class="report-shelf"><div><p class="eyebrow">${r.family==='policy'?t('Policy / Approfondir','Policy / In depth'):t('Les rapports de fond','Long-form reports')}</p><h2>${t('Prendre le temps<br>de l’analyse.','Make room<br>for deeper analysis.')}</h2>${r.family==='policy'?'':`<p>${t('Des analyses au long cours, leurs documents et leurs sources.','Long-form analysis, source documents and references.')}</p>`}${a(r.family==='policy'?r.href:path('reports'),r.family==='policy'?t('Lire l’analyse','Read the analysis'):t('Explorer les rapports','Explore the reports'),'arrow')}${r.family==='policy'?a(path('reports'),t('Les rapports de fond','Browse reports · French editions'),'depth-archive-link'):''}</div>${book(r)}<div class="report-chapters"><h3>${a(r.href,esc(r.title))}</h3><p>${esc(r.deck)}</p><p>${r.date?esc(r.date)+' · ':''}${r.language.toUpperCase()}</p></div></section>`:'';}
const themes=[['entreprises','Entreprises et chaînes de valeur','Firms and value chains'],['normes-expertise','Normes et expertise','Standards and expertise'],['puissance','Commerce et rapports de force','Trade and power relations'],['financement','Finance internationale et développement','International finance and development'],['energie','Énergie et ressources','Energy and resources']];
function editionStrip(items){
 return `<div class="edition-strip">${items.map(x=>`<article><a class="strip-link" href="${articleHref(x)}"><span class="strip-art">${publicationImage(x)}</span><span class="eyebrow">${esc(tx(x.kicker))}</span><h3>${esc(tx(x.title))}</h3></a></article>`).join('')}</div>`;
}
// Elliptic line engraving. This ornament carries no data.
function shockPrint(){
 const points=Array.from({length:92},(_,i)=>{
   const t=i/91;
   const n=x=>Math.round(x*100)/100;
   return '<ellipse cx="'+n(353+62*t)+'" cy="'+n(186+36*t)+'" rx="'+n(181+157*t)+'" ry="'+n(107+49*t)+'" transform="rotate('+n(-49+195*t)+' 372 220)"/>';
 }).join('');
 return '<div class="shock-print" aria-hidden="true"><svg viewBox="0 0 720 420" focusable="false" xmlns="http://www.w3.org/2000/svg"><circle cx="386" cy="207" r="146" fill="#ff5c2e"/><g fill="none" stroke="#fff9e9" stroke-width="1.15">'+points+'</g></svg></div>';
}
function bindShockPrint(){
 const plate=document.querySelector('.shock-print');
 if(!plate || plate.dataset.ready)return;
 plate.dataset.ready='true';
 const reduce=matchMedia('(prefers-reduced-motion: reduce), (hover: none), (max-width: 760px)');
 const curves=Array.from(plate.querySelectorAll('ellipse'));
 const sun=plate.querySelector('circle');
 let u=0,v=0,du=0,dv=0,id=0;
 function impress(){
   u+=(du-u)*.13;v+=(dv-v)*.13;
   const stop=Math.abs(du-u)+Math.abs(dv-v)<.002;
   if(stop){u=du;v=dv}
   for(let i=0;i<curves.length;i++){
     const t=i/(curves.length-1);
     const theta=-49+195*t+u*(34*t-11)+v*16*Math.sin(5.5*t);
     const sx=u*77*(t-.5),sy=v*46*(t-.5);
     curves[i].setAttribute('transform','translate('+sx.toFixed(2)+' '+sy.toFixed(2)+') rotate('+theta.toFixed(2)+' 372 220)');
   }
   sun.setAttribute('transform','translate('+(u*18).toFixed(2)+' '+(v*14).toFixed(2)+')');
   id=stop?0:requestAnimationFrame(impress);
 }
 function aim(a,b){
   du=a;dv=b;
   if(!id)id=requestAnimationFrame(impress);
 }
 plate.addEventListener('pointermove',ev=>{
   if(reduce.matches||ev.pointerType==='touch')return;
   const rect=plate.getBoundingClientRect();
   aim(2*(ev.clientX-rect.left)/rect.width-1,2*(ev.clientY-rect.top)/rect.height-1);
 },{passive:true});
 plate.addEventListener('pointerleave',()=>{if(u||v||id)aim(0,0)});
}

// Keep the site's remit and the shortcut to its reading paths first.
function siteApproach() {
 return `<section class="site-intro" aria-labelledby="site-remit">
   <div class="shock-copy">
   <p class="site-approach-name">${t('Notre approche','Our approach')}</p>
   <h1 id="site-remit">${t('Comprendre les chocs <br>et les recompositions <br><em>de l’économie mondiale</em>','Understanding shocks <br>and structural shifts <br><em>in the global economy</em>')}</h1>
   <div class="site-approach">
     <p class="site-approach-body">${t('Des rapports de puissance aux transformations productives et financières : analyser les interdépendances et leurs conséquences pour les États et les entreprises.','From power relations to shifts in production and finance: examining interdependencies and their consequences for states and firms.')}</p>
     <a class="site-approach-jump" href="#explore">${t('Explorer les travaux','Explore the work')}<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 2v19m-7-7 7 7 7-7"/></svg></a>
   </div>
   </div>
   ${shockPrint()}
 </section>`;
}
// The dossier is featured only while this particular story leads the edition.
function outlookOpening(lead) {
 const root = '/perspectives-2027/';
 const landing = root + t('', 'global-outlook-2027.html');
 const art = publicationImage(lead,{placement:'frontpage',eager:true}).replace(/sizes="[^"]+"/, 'sizes="(max-width: 760px) 39vw, (max-width: 1100px) 45vw, 388px"');
 const title = t('Perspectives <br>mondiales','Global <br>Outlook');
 const arrow = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 12h19m-7-7 7 7-7 7"/></svg>';
 const volumes = [
   ['boussole','compass','Boussole','Compass','La reprise redessine les rapports de force','The Recovery Shifts the Balance of Power'],
   ['rapport','analytical-report','Rapport analytique','Analytical Report','Un rebond concentré, une diffusion incertaine','A Narrow Rebound That May Not Spread'],
   ['focus','in-focus','Focus','In Focus','La reprise vue du terrain','The Recovery on the Ground'],
   ['prospective','foresight','Prospective','Foresight','Le monde est à prendre','A World Up for Grabs']
 ];
 return `<section class="op27" aria-labelledby="outlook-title">
 <div class="op27-inner">
   <div class="op27-imprint"><span class="op27-mark">Vigie<span aria-hidden="true"><i></i><b></b></span></span><span class="op27-meta">${t('Dossier spécial','Special report')} <i></i> ${t('Décembre 2026','December 2026')}</span></div>
   <h2 id="outlook-title"><a href="${landing}">${title} <em>2027</em></a></h2>
   <p class="op27-deck">${esc(tx(lead.opening_teaser||lead.dek))}</p>
   <div class="op27-links"><a class="op27-read" href="${landing}">${t('Lire le dossier','Full edition')}${arrow}</a><a class="op27-article" href="${articleHref(lead)}#article-text">${t('Lire l’article','Read the article')}</a></div>
   <a class="op27-art" href="${landing}" tabindex="-1" aria-label="${esc(tx(lead.kicker))}">${art}</a>
 </div>
 <div class="op27-edition">
   <h3>${t('Les quatre volumes','The four volumes')}</h3>
   <nav class="op27-volumes" aria-label="${esc(tx(lead.kicker))}">
   ${volumes.map(([fr,eng,lfr,len,tfr,ten],i)=>`<a href="${root}${t(fr,eng)}.html">
     <img src="${root}img/mini/${t('fr','en')}-0${i+1}.webp" width="216" height="306" alt="" decoding="async">
     <span class="op27-type"><b>0${i+1}</b>${t(lfr,len)}</span>
     <span class="op27-title">${t(tfr,ten)}</span>
     ${arrow}
     <span class="op27-preview" aria-hidden="true"><img src="${root}img/mini/${t('fr','en')}-0${i+1}.webp" width="216" height="306" alt=""></span></a>`).join('')}
   </nav>
   <div class="op27-index"><a href="${root}${t('graphiques','charts')}.html"><svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45"><path d="M2.5 2v15H18M5 12l5-6 3.5 3L18 3"/></svg>${t('Les graphiques','Charts')}</a>
    <a href="${root}${t('comparaison','compare')}.html"><svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45"><path d="M2 4h6v12H2zM12 4h6v12h-6z"/></svg>${t('Comparer les scénarios','Compare scenarios')}</a></div>
 </div></section>`;
}

function home(){let lead=featuredArticles()[0];
 const outlook=lead.id==='perspectives-mondiales-2027';
 const opening=outlook ? siteApproach()+outlookOpening(lead) : `<section class="home-opening"><div class="home-promise"><p class="eyebrow">${t('Économie internationale · Géopolitique · Prospective','International economics · Geopolitics · Foresight')}</p><h1>${t('Comprendre les chocs et les recompositions de l’économie mondiale','Understanding shocks and structural shifts in the global economy')}</h1><p>${t('Des rapports de puissance aux transformations productives et financières : analyser les interdépendances et leurs conséquences pour les États et les entreprises.','From power relations to shifts in production and finance: examining interdependencies and their consequences for states and firms.')}</p></div><article class="home-feature"><a href="${articleHref(lead)}" aria-label="${esc(tx(lead.title))}">${publicationImage(lead,{placement:'frontpage',eager:true})}</a><div><p class="eyebrow">Policy / ${t('À lire','Selected reading')}</p><h2>${a(articleHref(lead),esc(tx(lead.title)))}</h2><p>${esc(tx(lead.opening_teaser||lead.dek))}</p>${en()&&!lead.enhref?badge():''}</div></article></section>`;
 return `<main id="main">${opening}${readingEntrances()}<section class="edition-edit section-pad"><header class="section-head"><h2>${t("À lire aussi","More to read")}</h2>${a(path("policy"),t("Toutes les analyses","All analyses"))}</header>${editionStrip(featuredArticles().slice(1,4))}</section><section class="home-crossing"><div><p class="eyebrow">${t('Recherche / Finance du développement','Research / Development finance')}</p><h2>${t('L’aide suit-elle<br>le pétrole ?','Does aid follow<br>oil?')}</h2><p>${t('Retrouver l’article sur le rôle du pétrole dans l’allocation de l’aide des donateurs du G7, puis explorer les autres questions de recherche.','Read the paper on the role of oil in G7 donors’ aid allocation, then explore the wider research agenda.')}</p>${a(path('research',{field:1}),t('Lire la recherche','Explore the research'),'arrow')}</div><div class="home-data"><p class="eyebrow">${t('Données / Une mesure à examiner','Data / A measure to examine')}</p>${figure('gpr-index',{compact:true})}${a(path('data',{indicator:'gpr-index'}),t('Entrer dans la salle de données','Enter the data room'),'arrow')}</div></section><section class="home-case section-pad"><div><p class="eyebrow">${t('Prospective / Dossier de situation','Foresight / Situation dossier')}</p><h2>${t('Ormuz : d’un passage contraint<br>aux arbitrages des entreprises.','Hormuz: from constrained transit<br>to firms’ trade-offs.')}</h2><p>${t('Un dossier à explorer par ses hypothèses, ses canaux et les observations nécessaires pour réviser l’analyse.','Explore one dossier through its assumptions, channels and the observations needed to revise the assessment.')}</p>${a(foresightDossierPath('ormuz'),t('Ouvrir le dossier','Open the dossier'),'arrow')}</div><a class="home-case-cover" href="${foresightDossierPath('ormuz')}">${dossierCover('ormuz')}</a></section>${reportShelf()}<section class="home-signature"><img src="${C.portrait}" alt="Eric Gabin Kilama" width="180" height="180"><div><p class="eyebrow">Eric Gabin Kilama</p><p>${t('Économie internationale, géopolitique et prospective. Des travaux pour relier les mécanismes aux décisions.','International economics, geopolitics and foresight. Research connecting mechanisms to decisions.')}</p>${a(`${en()?'/en':''}/about/`,t('La démarche','The approach'))}</div></section></main>`;}
function policy(){const all=featuredArticles(), x=all[0], others=all.slice(1).filter(r=>r.id!==C.policy.featured[lang()].depth_article);return `<main id="main"><div class="edition-line"><span>Policy</span><span>${t('Les contraintes qui changent la décision','The constraints that change decisions')}</span><a href="${en()?'/en':''}/policy/catalogue/">${t('Toutes les analyses','All analyses')} ↗</a></div>${policyLenses()}<section class="review-opening"><div class="review-headline"><p class="eyebrow">${esc(tx(x.kicker))}</p><h1>${publicationOpeningTitle(x)}</h1><p>${esc(tx(x.opening_teaser||x.dek))}</p>${a(articleHref(x),esc(tx(x.title))+(en()&&!x.enhref?' '+badge():''),'arrow')}</div><figure><a href="${articleHref(x)}" aria-label="${esc(tx(x.title))}">${publicationImage(x,{placement:'policy-opening',eager:true})}</a></figure></section>${weeklyFigure()}<section class="edition-edit section-pad"><header class="section-head"><h2>${t('Économies et entreprises','Economies and firms')}</h2></header>${editionStrip(others.slice(0,3))}</section>${reportShelf()}<section class="section-pad"><header class="section-head"><h2>${t('Poursuivre la lecture','Continue reading')}</h2>${a(`${en()?'/en':''}/policy/catalogue/`,t('Le catalogue complet','The full catalogue'))}</header>${editionStrip(others.slice(3))}</section></main>`;}
function researchDesk(){
 const groups=E.currentResearch||[];
 if(!groups.length)return '';
 const base=path('research/work-in-progress');
 return `<section class="research-desk" id="current-projects"><div><h2>${t('Travaux en cours','Work in progress')}</h2>
 ${a(base,t('Tous les résumés','All project summaries'))}</div>
 <div class="desk-links">${groups.map(g=>`<div><a href="${base}#topic-${esc(g.id)}">${esc(tx(g.title))} →</a><ul>${g.items.map(r=>`<li><a href="${base}#project-${esc(r.id)}">${esc(tx(r.title))}</a></li>`).join('')}</ul></div>`).join('')}</div></section>`;
}
function research(){let d=C.research[lang()],ix=Math.max(0,Math.min(d.fields.length-1,Math.trunc(Number(q.get('field'))||0))),f=d.fields[ix];return `<main id="main"><section class="research-opening"><div><p class="eyebrow">${t('Recherche','Research')}</p><h1>${t('Les mécanismes<br>des recompositions.','The mechanisms<br>of structural change.')}</h1><p>${t('Quand la géopolitique reconfigure l’économie mondiale : étudier les chocs, les interdépendances et les transformations institutionnelles.','When geopolitics reshapes the global economy: studying shocks, interdependencies and institutional change.')}</p><nav class="local-nav">${[['publications','Articles','Published papers'],['manuscripts','Manuscrits','Manuscripts'],['current-projects','Travaux en cours','Work in progress'],['fields','Questions','Questions'],['methods','Données et méthodes','Data and methods']].map(([id,fr,eng])=>`<a href="#${id}">${t(fr,eng)} ↓</a>`).join('')}</nav></div><aside id="research-focus"><p class="eyebrow">${t('Une question de recherche','A research question')}</p><span class="research-folio">0${ix+1}</span><h2>${esc(f.title)}</h2><p>${esc(f.body)}</p><a href="#fields">${t('Explorer les questions','Explore the questions')} ↓</a></aside></section>${researchDesk()}<nav class="research-rubrics" aria-label="${t('Rubriques de recherche','Research sections')}">${d.rubrics.filter((r,i,rows)=>!r.href.includes('#')&&!r.href.endsWith('/work-in-progress/')&&i===rows.findIndex(y=>y.href===r.href)).map(x=>a(x.href,esc(x.title)+(en()&&x.language==='fr'?' '+badge():''))).join('')}</nav><section class="section-pad research-questions" id="fields"><header class="section-head"><h2>${t('Des questions qui se répondent.','Questions in conversation.')}</h2><p>${t('Des axes de recherche distincts, reliés par les mécanismes de transmission.','Distinct research areas connected by transmission mechanisms.')}</p></header>${d.fields.map((x,i)=>`<a href="${u({field:i})}" class="question-line" data-focus="research-focus" ${i===ix?'aria-current="true"':''}><span>0${i+1}</span><h3>${esc(x.title)}</h3><p>${esc(x.body)}</p><b aria-hidden="true">↗</b></a>`).join('')}</section><section class="section-pad publications" id="publications"><header class="section-head"><p class="eyebrow">${t('Articles publiés','Published papers')}</p><h2>${t('La recherche, dans le texte.','Read the research.')}</h2></header>${d.papers.map(x=>`<article class="paper" id="publication-${x.id}"><div class="paper-visual">${researchCover(x)}<span class="paper-date">${esc(x.date)}</span></div><div><h3 lang="en">${a(x.href,esc(x.title))}</h3><div class="citation">${x.citation}</div><details><summary>${t('Lire le résumé','Read the abstract')}</summary><p>${esc(x.abstract)}</p></details></div><a class="paper-source" href="${x.href}">${t('Éditeur','Publisher')} ↗</a></article>`).join('')}</section><section class="section-pad manuscript-section" id="manuscripts"><header class="section-head"><p class="eyebrow">${t('Travaux en cours','Work in progress')}</p><h2>${t('Les manuscrits.','The manuscripts.')}</h2></header>${d.manuscripts.map(x=>`<article class="manuscript" id="manuscript-${x.id}">${researchCover(x)}<div class="manuscript-copy"><p class="eyebrow">${esc(x.date)}</p><h3 lang="en">${esc(x.title)}</h3><div class="citation">${x.citation}</div>${a(x.href,t('Se renseigner sur ce manuscrit','Enquire about this manuscript'))}</div></article>`).join('')}</section><section class="methods-panel section-pad" id="methods"><p class="eyebrow">${t('Données et méthodes','Data and methods')}</p><h2>${t('Retrouver la mesure.<br>Discuter la portée.','Trace the measure.<br>Discuss its scope.')}</h2><p>${t('Pour les données et le code associés à un article, suivre le lien de l’éditeur ou prendre contact en précisant la référence. Les séries du site disposent de leurs propres sources et dates.','For an article’s data and code, follow its publisher link or get in touch with the reference. The site’s series retain their own sources and dates.')}</p>${a(path('data'),t('Explorer les séries et leurs sources','Explore series and sources'),'arrow')}${retainedDiscovery('/research/')}</section></main>`;}
function teaching(){let d=C.teaching[lang()],key=({'0':'geosim','1':'geosim','2':'datalabs','3':'brief'}[q.get('workshop')]||q.get('workshop')),selected=Math.max(0,d.workshops.findIndex(x=>x.id===key)),w=d.workshops[selected];return `<main id="main"><section class="teaching-opening"><div><p class="eyebrow">${t('Enseignement','Teaching')}</p><h1>${t('Mettre le<br>raisonnement<br>à l’épreuve.','Put reasoning<br>to the test.')}</h1><p>${t('Des chocs internationaux aux choix des entreprises : travailler les données, examiner les mécanismes et défendre une conclusion.','From international shocks to firms’ choices: work with data, examine mechanisms and defend a conclusion.')}</p><nav class="local-nav"><a href="#workshops">${t('Ateliers','Workshops')} ↓</a><a href="#courses">${t('Cours','Courses')} ↓</a><a href="#resources">${t('Supports','Resources')} ↓</a></nav></div><figure class="teaching-document"><a href="/teaching/TD1_Instructions.pdf">${image('teaching-document.png',t('Première page du TD existant sur l’indice GPR en Python, en français.','First page of the existing GPR Python exercise, in French.'))}</a><figcaption>${t('Un support à ouvrir : explorer l’indice GPR en Python.','Open a resource: exploring GPR in Python.')} ${badge()}</figcaption></figure></section><section class="workshops section-pad" id="workshops"><header class="section-head"><p class="eyebrow">${t('Les ateliers','The workshops')}</p><h2>${t('Choisir un terrain de travail.','Choose a working ground.')}</h2><p>${t('Supports en français. Les simulations sont pédagogiques ; les données associées aux TD peuvent relever de l’espace de cours.','Materials are in French. Simulations are for teaching; exercise datasets may be supplied through the course platform.')}</p></header><nav class="workshop-tabs" aria-label="${t('Choisir un atelier','Choose a workshop')}">${d.workshops.map((x,i)=>`<a href="${u({workshop:x.id})}" data-focus="workshop-focus" ${i===selected?'aria-current="true"':''}><span>0${i+1}</span>${esc(x.name)}</a>`).join('')}</nav><article class="workshop-focus" id="workshop-focus"><div><p class="eyebrow">${esc(w.name)} · FR</p><h3>${esc(w.title)}</h3><p>${esc(w.body)}</p>${a(w.href,(w.format==='pdf'?t('Lire les consignes · PDF','Read the instructions · PDF'):t('Entrer dans l’atelier','Open the workshop'))+' '+badge(),'arrow')}</div><aside><p class="eyebrow">${t('Le chemin de travail','The working sequence')}</p><ol>${w.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><p class="eyebrow">${t('Le livrable','The output')}</p><p>${esc(w.output)}</p></aside></article></section><section class="courses section-pad" id="courses"><header class="section-head"><p class="eyebrow">${t('Les cours','The courses')}</p><h2>${t('Approfondir un domaine.','Develop a field of study.')}</h2></header>${d.courses.map(x=>`<article class="course"><span>${esc(x.level)}</span><div><h3>${a(x.href,esc(x.title))}</h3><p>${esc(x.body)}</p></div><a href="${x.href}">Syllabus · PDF ${badge()} ↗</a></article>`).join('')}</section><section class="resources section-pad" id="resources"><header class="section-head"><h2>${t('Travailler, rédiger, évaluer.','Work, write, assess.')}</h2></header>${d.resources.map(x=>`<a href="${x.href}" class="resource"><span>${esc(x.kind)}</span><div><h3>${esc(x.title)}</h3>${x.body?`<p>${esc(x.body)}</p>`:''}</div><span>${esc(x.format||'PDF')} · FR ↗</span></a>`).join('')}</section><section class="professional section-pad" id="professional"><p class="eyebrow">${t('Formation professionnelle','Professional education')}</p><h2>${t('Relier un choc<br>à une décision.','Connect a shock<br>to a decision.')}</h2><p>${t('Approvisionnement, financement, marges et choix stratégiques : discuter un format et des cas à partir du contexte de l’organisation.','Supply, finance, margins and strategic choices: discuss formats and cases in the organisation’s context.')}</p>${a('mailto:kilamaericgabin@yahoo.fr',t('Échanger sur un programme','Discuss a programme'),'arrow')}${retainedProgramme()}</section></main>`;}
const measureQuestions={
 'gpr-index':['Comment le risque géopolitique se lit-il dans la durée ?','How does geopolitical risk unfold over time?'],brent:['Où se situe le prix du pétrole dans son histoire récente ?','Where does oil stand in its recent history?'],vix:['Comment évolue la volatilité des marchés ?','How does market volatility evolve?'],dollar:['Comment se déplace la valeur du dollar ?','How does the dollar move?'],'yield-curve':['Que dit l’écart entre taux longs et taux courts ?','What does the gap between long and short rates show?'],'eur-usd':['Comment évolue le taux de change euro-dollar ?','How does the euro-dollar exchange rate evolve?'],oda:['Comment évolue l’effort d’aide au développement ?','How does development aid effort evolve?'],'g7-growth':['Quelles trajectoires de croissance dans le G7 ?','How do G7 growth paths compare?'],'sovereign-spreads':['Quels écarts de financement souverain dans l’édition conservée ?','Which sovereign funding gaps appear in the retained edition?'],'us-hy':['Quel point de repère pour le crédit à haut rendement ?','What reference point is available for high-yield credit?']};
/* Data workspace is composed from data-workspace.js. */
function fsState(){let requested=q.get('dossier')||location.pathname.match(/\/foresight\/dossiers\/([^/]+)/)?.[1],id=Object.hasOwn(R.proposals,requested)?requested:'ormuz',d=R.proposals[id],s=d.situations.find(x=>x.id===q.get('scenario'))||d.situations[0],ch=d.channels.find(x=>x.id===q.get('channel'))||d.channels[0];return {id,d,s,ch};}
function foresightDossier(){let {id,d,s,ch}=fsState(),indicator=id==='ormuz'?'brent':id==='development'?'oda':'gpr-index',m=mById(indicator),view=['channels','observations','quantification'].includes(q.get('view'))?q.get('view'):'channels';return `<main id="main"><div class="qsf-dossier-back">${a(path('foresight'),t('Prospective · Tous les dossiers','Foresight · All dossiers'))}<a href="${path('foresight')}#approach">${t('La démarche','The approach')} ↗</a></div><nav class="dossier-picker" aria-label="${t('Choisir un dossier de prospective','Choose a foresight dossier')}"><span class="eyebrow">${t('Dossiers de situation','Situation dossiers')}</span><a class="method-trigger" href="${u({guide:'approach'})}" data-focus="method-guide">${t('Notre approche','Our approach')} ↗</a><a class="method-trigger" href="${u({guide:'use'})}" data-focus="method-guide">${t('Utiliser les scénarios','Using scenarios')} ↗</a>${Object.entries(R.proposals).map(([key,x])=>`<a href="${foresightDossierPath(key)}" ${key===id?'aria-current="page"':''}>${esc(tx(x.title))}</a>`).join('')}</nav>${foresightGuide()}<section class="foresight-opening"><div><p class="eyebrow">${t('Stratégie prospective quantifiée','Quantitative strategic foresight')}</p><h1>${id==='ormuz'?t('Ormuz.<br>La contrainte<br>du passage.','Hormuz.<br>When transit<br>is constrained.'):id==='development'?t('Financer<br>le développement.<br>Dans quel monde ?','Financing<br>development.<br>In which world?'):t('Quand les crises<br>se rencontrent.','When crises<br>intersect.')}</h1><p>${esc(tx(d.question))}. ${t('Mettre une trajectoire à l’épreuve de ses conditions, de ses transmissions et de ses chiffrages.','Test a pathway against its conditions, transmission channels and quantitative evidence.')}</p></div>${foresightOpenDossier(id)}</section><section class="situation section-pad" id="situation"><header class="section-head"><p class="eyebrow">${t('Poser les conditions','Set the conditions')}</p><h2>${t('Si cette trajectoire se dessine…','If this pathway takes shape…')}</h2></header><nav class="hypothesis-tabs" aria-label="${t('Hypothèses du dossier','Dossier assumptions')}">${d.situations.map(x=>`<a href="${u({scenario:x.id})}" data-focus="scenario-focus" ${x.id===s.id?'aria-current="true"':''}><span>${esc(tx(x.label))}</span><p>${esc(tx(x.assumption))}</p></a>`).join('')}</nav><div class="scenario-focus" id="scenario-focus"><p class="eyebrow">${t('Hypothèse sélectionnée','Selected assumption')}</p><h3>${esc(tx(s.label))}</h3><p>${esc(tx(s.assumption))}</p><details open><summary>${t('Ce qui ferait réviser cette lecture','What would change this assessment')}</summary><p>${esc(tx(s.revision))}</p></details></div><nav class="dossier-views" aria-label="${t('Explorer ce dossier','Explore this dossier')}">${[['channels','Canaux et décisions','Channels and decisions'],['observations','Observations','Observations'],['quantification','Chiffrage archivé','Archived quantification']].map(([v,fr,eng])=>`<a href="${u({view:v})}" data-focus="dossier-focus" ${view===v?'aria-current="true"':''}>${t(fr,eng)}</a>`).join('')}</nav><div id="dossier-focus">${view==='channels'?`<div class="channel-workspace"><nav aria-label="${t('Canaux de transmission','Transmission channels')}">${d.channels.map((x,i)=>`<a href="${u({channel:x.id})}" data-focus="channel-focus" ${x.id===ch.id?'aria-current="true"':''}><span>0${i+1}</span>${esc(tx(x.node))} <b aria-hidden="true">→</b></a>`).join('')}</nav><article class="channel-focus" id="channel-focus"><p class="eyebrow">${esc(tx(ch.node))}</p><h3>${esc(tx(ch.question))}</h3><div class="decision-pair"><div><p class="eyebrow">${t('Arbitrage à examiner','Trade-off to examine')}</p><p>${esc(tx(ch.by_situation[s.id]))}</p></div><div><p class="eyebrow">${t('Observations nécessaires','Observations needed')}</p><p>${esc(tx(ch.watch))}</p></div></div></article></div>`:view==='observations'?`<div class="fs-observations"><header><h3>${t('Confronter aux observations.','Confront the observations.')}</h3><p>${t('Cette série situe le contexte. Elle ne chiffre pas, à elle seule, le canal ou l’hypothèse sélectionnés.','This series provides context. It does not quantify the selected channel or assumption by itself.')}</p>${a(path('data',{indicator}),t('Explorer la série complète','Explore the full series'),'arrow')}</header>${figure(indicator)}</div>`:`<article class="quantification"><p class="eyebrow">${t('Modèle de l’édition antérieure','Model from the previous edition')}</p><h3>${t('Retrouver le chiffrage.<br>En garder les limites.','Recover the numbers.<br>Keep their limits.')}</h3><p>${t('Les scénarios, pondérations et valeurs ci-dessous proviennent de l’archive. Ils ne chiffrent pas les nouvelles hypothèses conditionnelles et ne constituent pas une prévision actualisée.','The scenarios, weights and values below come from the archive. They do not quantify the conditional assumptions above and are not an updated forecast.')}</p><div class="table-scroll"><table><caption>${esc(tx(d.title))} · ${t('édition conservée','retained edition')}</caption><thead><tr><th>${t('Scénario d’archive','Archived scenario')}</th><th>${t('Pondération publiée','Published weight')}</th><th>${t('PIB · valeur du modèle','GDP · model value')}</th></tr></thead><tbody>${R.models[id].map(x=>`<tr><th scope="row">${esc(x.name)}</th><td>${x.prob} %</td><td>${esc(x.gdp)}</td></tr>`).join('')}</tbody></table></div>${a(`/previous-edition/foresight/?dossier=${id}`,t('Graphiques et contexte d’origine','Original charts and context'),'arrow')}</article>`}</div></section><section class="foresight-reading section-pad"><p class="eyebrow">${t('La lecture longue','Long-form reading')}</p><h2>${esc(tx(d.source_title))}</h2>${a(d.source,t('Ouvrir l’analyse de fond','Open the background analysis')+(en()?' '+badge():''),'arrow')}${id==='development'?`<div class="fs-report"><div><p>${t('Explorer aussi le format du futur rapport : chapitres, observations, hypothèses et sources. Le lecteur est un démonstrateur à partir d’un texte public existant.','Explore the future report format: chapters, observations, assumptions and sources. The reader is a demonstrator using an existing public text.')}</p>${a(path('reports'),t('Ouvrir le lecteur pilote','Open the pilot reader'))}</div>${book()}</div>`:''}</section></main>`;}
function reports(){return `<main id="main"><section class="reports-opening section-pad"><p class="eyebrow">${t('Rapports','Reports')}</p><h1>${t('Le temps long<br>de l’analyse.','The longer view.')}</h1><p>${t('Retrouver les rapports, leurs présentations et les documents associés. Chaque texte conserve sa date, sa langue et ses conditions de diffusion.','Read the reports, their overviews and associated documents. Each text retains its date, language and distribution conditions.')}</p>${en()?`<p class="reports-language">${badge()} ${t('','Full texts are in French unless an English edition is indicated.')}</p>`:''}</section><section class="report-library section-pad" aria-label="${t('Les rapports','Report collection')}">${C.reports[lang()].map(r=>`<article class="report-entry"><a class="report-cover" href="${r.href}" hreflang="${r.language}">${r.visual}</a><div><p class="eyebrow">${esc(r.kind)} · ${r.date} · ${r.language.toUpperCase()}</p><h2>${a(r.href,esc(r.title))}</h2><p>${esc(r.deck)}</p>${a(r.href,t('Lire la présentation et accéder aux documents','Read the overview and access documents'),'arrow')}</div></article>`).join('')}</section><section class="section-pad report-next"><p class="eyebrow">${t('Poursuivre par un dossier','Explore a dossier')}</p><h2>${t('Une question, plusieurs échelles.','One question, several scales.')}</h2><nav class="local-nav">${themes.map(([id,fr,eng])=>a(`${en()?'/en':''}/policy/dossiers/${id}/`,t(fr,eng))).join('')}</nav></section></main>`;}
const normsPath=()=>`${en()?'/en':''}/policy/dossiers/normes-expertise/`;
function readingEntrances(){
 const paths=C.policy.reading_paths.map(x=>[x.id,x.article,...x.label,...x.question,x.dossier]);
 const active=paths.find(x=>x[0]===q.get('angle'))||paths[0];
 function caseStudy(row){
  const [id,slug,fr,eng,,,dossier]=row,article=C.policy.articles.find(x=>x.id===slug);
  const related=dossier?`${en()?'/en':''}/policy/dossiers/${dossier}/`:path('data');
  return `<div class="question-feature"><a class="question-art" href="${articleHref(article)}" aria-label="${esc(tx(article.title))}">${publicationImage(article)}</a><h3>${a(articleHref(article),esc(tx(article.title)))}</h3><div class="question-links">${a(related,dossier?t('Tout le dossier','Full dossier'):t('La salle des données','The data room'))}${id==='firms'?a(path('data',{view:'indices',index:'gvi'}),t('Vulnérabilités sectorielles','Sector vulnerabilities')):id==='quant'?a(path('foresight'),t('Les scénarios','Scenarios')):''}</div></div>`;
 }
 return `<section id="explore" class="reading-entrances section-pad" aria-labelledby="questions-title"><h2 id="questions-title">${t('Explorer les travaux','Explore the work')}</h2><div class="question-spread">${paths.map(row=>{
  const [id,slug,fr,eng,qfr,qen]=row,selected=active===row;
  return `<div class="question-row${selected?' is-selected':''}"><button type="button" class="question-choice" aria-controls="reading-${id}" aria-expanded="${selected}" data-angle="${id}"><span class="eyebrow">${t(fr,eng)}</span><span>${t(qfr,qen)}</span><span aria-hidden="true">${selected?'↗':'+'}</span></button><div class="question-stage" id="reading-${id}" ${selected?'':'hidden'}>${caseStudy(row)}</div></div>`;
 }).join('')}</div><nav class="entrance-continuation" aria-label="${t('Autres dossiers','More dossiers')}">${a(`${en()?'/en':''}/policy/dossiers/financement/`,t('Finance internationale et développement','International finance and development'))}${a(`${en()?'/en':''}/policy/dossiers/energie/`,t('Énergie et ressources','Energy and resources'))}${a(path('research'),t('La recherche académique','Academic research'))}${a(path('teaching'),t('Enseignement et ressources','Teaching and resources'))}</nav></section>`;
}
function bindQuestions(){
 const buttons=Array.from(document.querySelector('#explore')?.querySelectorAll('[data-angle]')||[]);
 for(const button of buttons)button.addEventListener('click',()=>{
  if(button.getAttribute('aria-expanded')==='true'){document.getElementById(button.getAttribute('aria-controls')).querySelector('.question-art').focus();return;}
  for(const tab of buttons){
   const active=tab===button;
   tab.setAttribute('aria-expanded',String(active));
   tab.closest('.question-row').classList.toggle('is-selected',active);
   tab.lastElementChild.textContent=active?'↗':'+';
   document.getElementById(tab.getAttribute('aria-controls')).hidden=!active;
  }
  history.replaceState(null,'',u({angle:button.dataset.angle}));
  q.set('angle',button.dataset.angle);
  if(button.getBoundingClientRect().top<80)button.scrollIntoView({block:'start'});
 });
}
function norms(){return `<main id="main"><nav class="norms-breadcrumb"><a href="${path('policy')}">Policy</a><span>/</span><span>${t('Normes et expertise','Standards and expertise')}</span></nav><section class="norms-opening"><div><p class="eyebrow">${t('Information financière · Durabilité · Jugement professionnel','Financial information · Sustainability · Professional judgement')}</p><h1>${t('Normes.<br>Expertise.<br>Décision.','Standards.<br>Expertise.<br>Decision.')}</h1><p>${t('Dans un monde fragmenté, comment produire une information comparable, en éprouver la qualité et éclairer les décisions ?','In a fragmented world, how can we produce comparable information, examine its quality and inform decisions?')}</p><nav class="local-nav"><a href="#norms-questions">${t('Les questions','The questions')} ↓</a><a href="#norms-readings">${t('Les analyses','The analyses')} ↓</a><a href="#norms-connections">${t('Les prolongements','Connections')} ↓</a></nav></div><aside class="norms-reading-map" aria-label="${t('Schéma de lecture','Reading framework')}"><p>${t('De la règle à son usage','From rules to their use')}</p>${[['La norme','The standard'],['L’information','The information'],['La vérification','The verification'],['La décision','The decision']].map(([fr,eng],i)=>`<div class="norms-paper paper-${i}"><span aria-hidden="true">0${i+1}</span><strong>${t(fr,eng)}</strong><i aria-hidden="true"></i></div>`).join('')}<p>${t('Comprendre les fondements avant d’en tirer des implications opérationnelles.','Understand the foundations before drawing operational implications.')}</p></aside></section><section class="norms-questions section-pad" id="norms-questions"><header class="section-head"><p class="eyebrow">${t('Le champ d’analyse','The field of analysis')}</p><h2>${t('Les règles.<br>La preuve.<br>Le jugement.','Rules.<br>Evidence.<br>Judgement.')}</h2><p>${t('Un espace pour croiser économie politique des normes, information des entreprises et transformation des métiers.','A space connecting the political economy of standards, corporate information and changing professional practice.')}</p></header><div>${E.norms.lenses.map(x=>`<article id="norms-${x.id}"><p class="eyebrow">${(en()?x.tags_en:x.tags).map(z=>esc(z==='IA'&&en()?'AI':z)).join(' · ')}</p><h3>${esc(tx(x.title))}</h3><p>${esc(tx(x.description))}</p></article>`).join('')}</div></section><section class="norms-readings section-pad" id="norms-readings"><header class="section-head"><p class="eyebrow">${t('Lectures','Reading')}</p><h2>${t('L’expertise en transformation.','Professional practice in transition.')}</h2><p>${t('Audit, conseil, comptabilité : examiner les transformations de l’expertise.','Audit, advisory work and accountancy: examining the transformation of professional expertise.')}</p></header>${E.norms.articles.map(x=>`<article class="norms-reading"><div class="norms-reading-visual"><a href="${articleHref(x)}" hreflang="${en()&&x.enhref?'en':'fr'}" aria-label="${esc(tx(x.title))}">${policyReadingVisual({...x,kicker:['Note analytique','Analytical note']})}</a><time datetime="${x.date}">${x.date}</time></div><div><h3>${a(articleHref(x),esc(tx(x.title)))}</h3>${x.dek?`<p>${esc(tx(x.dek))}</p>`:`<p lang="fr">${esc(x.original_title)} ${en()?badge():''}</p>`}</div><a href="${articleHref(x)}" hreflang="${en()&&x.enhref?'en':'fr'}">${t('Lire l’analyse',x.enhref?'Read the analysis':'Read in French')} ↗</a></article>`).join('')}</section><section class="norms-connections section-pad" id="norms-connections"><p class="eyebrow">${t('De l’analyse aux implications','From analysis to implications')}</p><h2>${t('Ce que cela change<br>pour les organisations.','What it changes<br>for organisations.')}</h2><p>${t('Relier les exigences d’information aux dépendances des entreprises, aux trajectoires possibles et aux choix qu’il faut documenter.','Connect information requirements with corporate dependencies, possible pathways and the choices that need to be documented.')}</p><div class="entrance-links">${a(`${en()?'/en':''}/policy/dossiers/entreprises/`,t('Entreprises et chaînes de valeur','Firms and value chains'))}${a(path('data',{view:'indices',index:'gvi'}),t('Mesures et profils sectoriels','Measures and sector profiles'))}${a(path('foresight'),t('Stratégie prospective','Strategic foresight'))}</div></section></main>`;}
function policyLenses(){return `<div class="policy-lenses"><nav class="policy-themes" aria-label="${t('Dossiers Policy','Policy dossiers')}"><span class="eyebrow">${t('Dossiers','Dossiers')}</span>${themes.map(([id,fr,eng])=>a(`${en()?'/en':''}/policy/dossiers/${id}/`,t(fr,eng))).join('')}</nav><nav class="policy-geographies" aria-label="${t('Parcourir par espace géographique','Browse by geography')}"><span class="eyebrow">${t('Espaces','Geographies')}</span>${[['Afrique','Africa','q=Afrique'],['Iran et Ormuz','Iran and Hormuz','q=Iran'],['Europe','Europe','q=Europe'],['Chine','China','q=Chine'],['États-Unis','United States','q=%C3%89tats-Unis'],['G7','G7','q=G7']].map(([fr,eng,query])=>a(`${en()?'/en':''}/policy/catalogue/?${query}`,t(fr,eng))).join('')}</nav></div>`;}
function weeklyFigure(){return `<section class="weekly-figure section-pad" id="weekly-figure"><div><p class="eyebrow">${t('Le Graphique de la semaine','The Chart of the Week')}</p><h2>${t('Lire le risque<br>dans la durée.','Read risk<br>over time.')}</h2><p>${t('L’indice de risque géopolitique : replacer les pics dans une série longue, examiner les dates, revenir à la mesure.','The geopolitical risk index: place peaks in a long series, examine dates and return to the measure.')}</p><p class="weekly-edition">${t('Sélection éditoriale · édition conservée au','Editorial selection · retained edition through')} ${esc(last(mById('gpr-index'))[0].date)}.</p>${a(path('data',{indicator:'gpr-index'}),t('Explorer la série et les sources','Explore the series and sources'),'arrow')}</div>${figure('gpr-index',{heading:false})}</section>`;}
function foresightGuide(){return foresightMethodGuide();}
const businessMode=()=>q.get('view')==='indices';
const sectorColor=code=>{let order=['C27','C19','C26','C29','C10T12','C28','C24','C30','C20'];return B.palette[order.indexOf(code)>=0?order.indexOf(code):10];};
function readableInk(hex){let rgb=hex.match(/\w\w/g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]>.179?'#111820':'#ffffff';}
function costRects(rows,x=0,y=0,w=100,h=100,ratio=2.2){if(rows.length===1)return [{row:rows[0],x,y,w,h}];let sum=rows.reduce((a,r)=>a+r.value,0),acc=0,best=Infinity,cut=1;for(let i=1;i<rows.length;i++){acc+=rows[i-1].value;let distance=Math.abs(sum/2-acc);if(distance<best){best=distance;cut=i;}}let left=rows.slice(0,cut),right=rows.slice(cut),f=left.reduce((a,r)=>a+r.value,0)/sum;return w*ratio>=h?[...costRects(left,x,y,w*f,h,ratio),...costRects(right,x+w*f,y,w*(1-f),h,ratio)]:[...costRects(left,x,y,w,h*f,ratio),...costRects(right,x,y+h*f,w,h*(1-f),ratio)];}
function cellPosition(rect,rows){let mobile=costRects(rows,0,0,100,100,.68).find(x=>x.row.id===rect.row.id);return ['x','y','w','h'].map(key=>`--${key}:${rect[key]}%;--m${key}:${mobile[key]}%`).join(';');}
function sectorName(row){
 const names={C27:['Équipements électriques','Electrical equipment'],C30:['Autres matériels de transport','Other transport equipment']};
 return tx(names[row.id]||row.name);
}
function lens(item){
 const names={
  gvi:['Vulnérabilité','Vulnerability'],
  'multi-risk-triple-menace':['Risques cumulés','Combined risks'],
  chokepoints:['Points d’étranglement','Bottlenecks'],
  fsci:['Coût de diversification','Diversification cost']
 };
 return tx(names[item.id]||item.name);
}
function explainLens(item){
 const lines={
  gvi:['Le score combine la dépendance aux importations, la concentration et la distance géopolitique des fournisseurs, le rôle des intrants stratégiques et un facteur propre aux PME.','The score combines import dependence, supplier concentration and geopolitical distance, strategic inputs and an adjustment for small and medium-sized firms.'],
  'multi-risk-triple-menace':['Le score repère les secteurs exposés à plusieurs risques à la fois. Les deux méthodes retrouvées diffèrent sur le nombre de risques et le seuil retenu. Le classement reste exploratoire.','The score identifies sectors exposed to several risks at once. The two available methods differ in their thresholds and the number of risks included. Treat the ranking as exploratory.'],
  chokepoints:['Un composant difficile à remplacer peut freiner plusieurs filières. Le score croise la concentration des fournisseurs, la place du secteur dans les chaînes de production, le risque géopolitique et la criticité des matières premières.','A hard-to-replace input can disrupt several industries. The score combines supplier concentration, the sector’s role in production networks, geopolitical risk and the criticality of raw materials.'],
  fsci:['Que coûterait un transfert des achats vers des pays partenaires ? La simulation tient compte du prix des intrants, du transport, des droits de douane, du changement de fournisseur et d’un ajustement pour les PME.','What would it cost to shift sourcing to partner countries? The simulation includes input prices, logistics, tariffs, switching suppliers and an adjustment for small and medium-sized firms.']
 };
 return tx(lines[item.id]||item.method);
}
function sectorView(item,rows,selected){
 const max=Math.max(...rows.map(r=>r.value)),scale=Math.max(1,Math.ceil(max/10)*10);
 return `<div class="rank-chart"><div class="rank-key"><span>${item.measure_kind==='simulated_cost'?t('Poste','Entry'):t('Industrie de l’UE','EU industry')}</span><span>${item.measure_kind==='simulated_cost'?t('Surcoût en Md€','Extra cost in €bn'):t('Score en points','Score in points')}</span></div>
 ${rows.map(row=>`<a href="${u({sector:row.id})}" class="rank-row" data-pick="${esc(row.id)}" style="--row-color:${sectorColor(row.sector)};--fill:${row.value/scale*100}%" ${row.id===selected.id?'aria-current="true"':''}><span class="rank-label"><small>${esc(row.code)}</small>${esc(sectorName(row))}</span><span aria-hidden="true" class="rank-track"><i></i></span><strong>${number(row.value)}</strong></a>`).join('')}
 <div class="rank-axis" aria-hidden="true"><div><span>0</span><span>${number(scale/2)}</span><span>${number(scale)}</span></div></div></div>`;
}
function sectorDetail(item,rows,row,cost){
 const same=B.items.filter(x=>x.id!==item.id&&x.rows.some(r=>r.id===row.id&&r.level===row.level&&r.geography===row.geography));
 return `<aside class="profile-sheet" id="business-detail" aria-live="polite" aria-atomic="true">
 <p class="eyebrow">${esc(row.code)} · ${row.level==='country-sector'?t('Pays et secteur','Country and sector'):t('Union européenne','European Union')}</p>
 <h3>${esc(sectorName(row))}</h3>
 <p class="profile-value">${number(row.value)} <small>${esc(tx(item.unit))}</small></p>
 <p>${t('Rang dans la sélection','Rank in selection')} <b>${1+rows.filter(x=>x.value>row.value).length} / ${rows.length}</b></p>
 <p class="profile-signal">${cost?t('Indice associé','Related index'):item.id==='chokepoints'?t('Intrants concernés','Inputs involved'):t('Signal relevé','Reported signal')}<strong>${esc(tx(row.signal))}</strong></p>
 ${same.length?`<nav><h4>${t('Ce secteur sous un autre angle','Other views of this sector')}</h4>${same.map(x=>`<a data-focus="data-selection" href="${path('data',{view:'indices',index:x.id,sector:row.id})}">${esc(lens(x))} →</a>`).join('')}</nav>`:''}
 </aside>`;
}
function businessExplorer(){
 const item=B.items.find(x=>x.id===q.get('index'))||B.items.find(x=>x.id==='gvi');
 const rows=[...item.rows].sort((a,b)=>b.value-a.value),r=rows.find(x=>x.id===q.get('sector'))||rows[0];
 const cost=item.measure_kind==='simulated_cost',views=[['sectors',t('Classement','Ranking')],...(cost?[['areas',t('Surfaces','Areas')]]:[]),['bars',t('Figure','Figure')]];
 const representation=views.some(x=>x[0]===q.get('representation'))?q.get('representation'):cost?'areas':'sectors';
 const choices=(E.data_narrative?.groups?.find(g=>g.id==='exposure')?.indices||B.items.map(x=>x.id)).map(id=>B.items.find(x=>x.id===id)).filter(Boolean);
 const context=cost?t('Raffinage par pays, alimentation et électronique pour l’ensemble de l’UE. Les montants portent sur cette sélection uniquement.','Refining by country, food and electronics for the EU as a whole. Amounts cover this selection only.'):t('Plus le score est élevé, plus l’exposition mesurée est forte. Les indices ont des échelles différentes.','A higher score indicates greater measured exposure. Each index has its own scale.');
 return `<section class="lens-room business-explorer" id="business-explorer">
 <nav class="lens-switch" aria-label="${t('Mesures sectorielles','Sector measures')}">${choices.map(x=>`<a href="${path('data',{view:'indices',index:x.id,...(x.rows.some(c=>c.id===q.get('sector'))?{sector:q.get('sector')}:{})})}" data-focus="data-selection" ${x.id===item.id?'aria-current="page"':''}>${esc(lens(x))}</a>`).join('')}</nav>
 <div id="business-focus" tabindex="-1">
 <header class="lens-head"><div><p class="eyebrow">${esc(tx(item.name))} · ${t('29 avril 2026','29 April 2026')}</p>
 <h1>${esc(tx(item.question))}</h1></div>
 <p class="lens-summary">${esc(explainLens(item))}</p></header>
 <p class="lens-limit"><b>Prototype</b> · ${t('Sélection partielle · calcul d’origine non vérifié','Partial selection · original calculation unverified')}</p>
 <nav class="lens-tools" aria-label="${t('Affichage et téléchargements','Views and downloads')}">${views.map(([key,name])=>`<a href="${u({representation:key})}" data-focus="business-focus" ${representation===key?'aria-current="true"':''}>${name}</a>`).join('')}
 <a href="#method">${t('Méthode','Method')}</a>
 <div><a href="/site-edition/business/${item.id}.csv" download>CSV ↓</a><a href="/site-edition/business/${item.id}-${lang()}.svg" download>SVG ↓</a><a href="/site-edition/business/${item.id}-${lang()}.pdf" download>PDF ↓</a></div></nav>
 <div class="lens-grid"><div class="lens-panel">
 ${representation==='bars'?`<figure class="business-publication"><a href="/site-edition/business/${item.id}-${lang()}.svg"><img src="/site-edition/business/${item.id}-${lang()}.svg" alt="${esc(tx(item.name))}. ${rows.map(x=>esc(sectorName(x))+': '+number(x.value)).join(', ')}"></a></figure>`:representation==='areas'?`<p class="area-label">${t('La surface représente le surcoût simulé. Total de la sélection','Area shows simulated extra cost. Selection total')} <b>${number(item.area_encoding.selection_total)} ${esc(tx(item.unit))}</b></p><div class="cost-treemap">${costRects(rows).map(({row,x,y,w,h})=>`<a href="${u({sector:row.id})}" data-pick="${esc(row.id)}" class="cost-cell" style="${cellPosition({row,x,y,w,h},rows)};background:${sectorColor(row.sector)};color:${readableInk(sectorColor(row.sector))}" ${r.id===row.id?'aria-current="true"':''}><span>${esc(sectorName(row))}</span><strong>${number(row.value)} ${esc(tx(item.unit))}</strong><small>${number(row.value/item.area_encoding.selection_total*100)} %</small></a>`).join('')}</div>`:sectorView(item,rows,r)}
 <p class="lens-note">${context}</p>
 </div>${sectorDetail(item,rows,r,cost)}</div>
 ${exposureReading(item)}
 <details class="business-method" id="method"><summary>${t('Méthode, périmètre et sources','Method, scope and sources')}</summary><p>${esc(tx(item.method))}</p>
 <p>${t('Les tableaux du 29 avril 2026 présentent cinq postes par indice. Les pondérations et les hypothèses restent à vérifier avec les tables complètes. Ces valeurs ne mesurent pas l’exposition actuelle d’une entreprise.','The tables dated 29 April 2026 cover five entries per index. Weights and assumptions still need checking against the full tables. These values cannot establish a firm’s current exposure.')}</p>
 <div class="business-source-links">${a(`/archive/data/#${item.id}`,t('Notice d’origine · FR','Original record · FR'))}<a href="/site-edition/business.json" download>${t('Édition et provenance','Edition and provenance')} · JSON ↓</a></div>
 <table><caption>${esc(tx(item.name))}</caption><thead><tr><th>${t('Poste','Entry')}</th><th>${t('Valeur','Value')}</th><th>${t('Unité','Unit')}</th></tr></thead><tbody>${item.rows.map(x=>`<tr><th scope="row">${esc(sectorName(x))} (${esc(x.code)})</th><td data-value="${x.value}">${number(x.value)}</td><td>${esc(tx(item.unit))}</td></tr>`).join('')}</tbody></table></details></div></section>`;
}

function render(){q=new URLSearchParams(location.search);document.documentElement.lang=lang();document.body.dataset.page=page();document.title=`${{home:t('Chocs et recompositions de l’économie mondiale','Shocks and structural shifts in the global economy'),research:t('Recherche','Research'),policy:'Policy',norms:t('Normes et expertise','Standards and expertise'),data:t('Données','Data'),panorama:t('Panorama économique','Economic panorama'),figures:t('Données et résultats en figures','Data and results in figures'),producerreview:t('Résultats calculés · revue interne','Computed results · internal review'),foresight:t('Prospective','Foresight'),teaching:t('Enseignement','Teaching'),reports:t('Rapports','Reports')}[page()]} — Eric Kilama`;if(page()==='foresight'&&isForesightDossier())document.title=tx(fsState().d.title)+' — Eric Kilama';const body=({home,policy,research,teaching,data,panorama,figures,producerreview:producerReview,foresight,reports,norms}[page()]());
 app.innerHTML=mast()+(['panorama','figures'].includes(page())?body.replace(/<main[^>]*>/,tag=>tag+roomNav(false)):body)+foot();const picker=document.querySelector('.measure-picker');if(picker)picker.open=!matchMedia('(max-width:760px)').matches;document.querySelector('#data-filter')?.addEventListener('submit',e=>{e.preventDefault();let f=new FormData(e.target);navigate(u({series:f.get('series'),from:f.get('from')||null,to:f.get('to')||null,offset:null,observation:null}),'data-focus');});bindDataWorkspace();bindQuestions();bindCompactMenu();bindReadingChoice();}
const routeRE=/^\/(en\/)?((research|policy|data|panorama|figures|foresight|teaching|reports)|ateliers\/resultats|policy\/dossiers\/normes-expertise|foresight\/dossiers\/[a-z0-9-]+)?\/?$/;
function navigate(href,focus){history.pushState(null,'',href);render();if(focus==='data-selection'&&page()==='data'){window.scrollTo({top:0,behavior:'instant'});document.getElementById(focus).focus({preventScroll:true});return;}if(page()==='panorama'&&focus==='panorama-focus')focus='room-choice';
 if(page()==='figures'&&focus==='reading-focus'&&document.getElementById('room-choice'))focus='room-choice';
 if(focus==='workspace-date'){document.getElementById(focus)?.focus({preventScroll:true});return;}if(focus){let el=document.getElementById(focus)||document.querySelector('main');el.setAttribute('tabindex','-1');el.focus({preventScroll:true});el.scrollIntoView({block:'start',behavior:'instant'});}}
document.addEventListener('click',e=>{let link=e.target.closest('a[href]');if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||link.target==='_blank'||link.hasAttribute('download'))return;let dest=new URL(link.href,location.href);if(dest.origin!==location.origin||!routeRE.test(dest.pathname)||dest.pathname!==location.pathname||e.defaultPrevented)return;if(dest.hash&&!(page()==='data'&&dest.hash==='#data-selection'))return;e.preventDefault();if(link.dataset.pick){pickSector(link,dest);return;}let changed=dest.pathname!==location.pathname;let focus=link.dataset.focus||(changed?'main':page()==='data'?(dest.hash?'data-selection':'data-focus'):page()==='panorama'?'panorama-focus':['figures','producerreview'].includes(page())?'reading-focus':page()==='reports'&&dest.searchParams.has('chapter')?'reader-body':page()==='foresight'&&dest.searchParams.get('dossier')!==q.get('dossier')?'main':null);navigate(dest.pathname+dest.search,focus);});
window.addEventListener('popstate',render);render();
if(typeof restoreRoom==='function'){
 window.addEventListener('popstate',restoreRoom);
 window.addEventListener('hashchange',restoreRoom);
 if(page()==='data'&&location.hash&&document.fonts)document.fonts.ready.then(restoreRoom);
}

function exposureReading(item){if(!item.reading)return '';return `<aside class="exposure-reading"><div><h3>${t('Ce que cette mesure éclaire','What this measure illuminates')}</h3><p>${esc(tx(item.reading.use))}</p><p class="exposure-boundary">${esc(tx(item.reading.boundary))}</p></div><div><h3>${t('Du diagnostic à l’analyse','From diagnosis to analysis')}</h3><p>${esc(tx(item.reading.next))}</p>${a((en()?'/en':'')+'/policy/dossiers/entreprises/',t('Entreprises et chaînes de valeur','Firms and value chains'))}${a((en()?'/en':'')+'/policy/dossiers/normes-expertise/',t('Normes et expertise','Standards and expertise'))}</div></aside>`;}

function bindCompactMenu(){if(document.querySelector(".shock-print"))bindShockPrint();
 const nav=document.querySelector('.ek-primary');
 if(!nav||(!['data','research','figures','panorama'].includes(page())&&!document.querySelector('.op27')))return;
 nav.id='compact-sections';
 const btn=document.createElement('button');
 btn.className='compact-trigger';btn.type='button';
 btn.setAttribute('aria-controls',nav.id);
 const setOpen=open=>{
  nav.classList.toggle('is-open',open);
  btn.setAttribute('aria-expanded',String(open));
  btn.textContent=open?t('Fermer ×','Close ×'):'Menu +';
 };
 setOpen(false);
 nav.before(btn);
 btn.addEventListener('click',()=>setOpen(btn.getAttribute('aria-expanded')!=='true'));
 nav.addEventListener('keydown',e=>{if(e.key==='Escape'&&!nav.querySelector('details[open]')){setOpen(false);btn.focus();}});
}

function bindReadingChoice(){
 if(!['panorama','figures'].includes(page()))return;
 const zoom=document.querySelector('.chart-magnify');
 if(zoom)zoom.addEventListener('click',()=>{
  const active=zoom.getAttribute('aria-pressed')!=='true';
  zoom.setAttribute('aria-pressed',String(active));
  zoom.textContent=active?t('Voir le graphique entier','Fit chart to screen'):t('Agrandir dans la page','Zoom in on this page');
 });
 const picker=document.querySelector(page()==='panorama'?'.panorama-questions':'.readings-picker');
 if(!picker)return;
 picker.id='room-choice';
 if(!matchMedia('(max-width:700px)').matches)return;
 const box=document.createElement('details'),head=document.createElement('summary');
 box.className='mobile-choices';box.id='room-choice';
 picker.removeAttribute('id');
 if(page()==='panorama'){
  const s=panoramaState();
  head.textContent=[s.question?tx(s.question.title):t('Toutes les questions','All questions'),tx(s.geography.title),s.window==='all'?t('Historique complet','All years'):s.window==='1'?t('1 an','1 year'):t('5 ans','5 years')].join(' · ');
 }else head.textContent=t('Choisir un autre graphique','Choose another chart');
 picker.before(box);box.append(head,picker);
 if(page()==='panorama')box.append(document.querySelector('.panorama-controls'));
}

if(typeof matchMedia==='function')matchMedia('(max-width:700px)').addEventListener('change',()=>{
 if(['figures','panorama'].includes(page()))render();
});

// Source-owned Foresight pages. Joined to app.js by the edition producer.
// Conceptual examples are never evaluated as a forecast or a model result.
function foresightDossierPath(id){return `${en()?'/en':''}/foresight/dossiers/${encodeURIComponent(id)}/`;}
function isForesightDossier(){return q.has('dossier')||/\/foresight\/dossiers\/[^/]+\/?$/.test(location.pathname);}
function foresight(){return isForesightDossier()?foresightDossier():foresightLanding();}
function foresightQuestions(){return E.foresight.questions.map(x=>`<article><p class="eyebrow">${esc(tx(x.label))}</p><h3>${esc(tx(x.question))}</h3><p>${esc(tx(x.detail))}</p></article>`).join('');}
function foresightContext(){
 const F=E.foresight,selected=F.contexts.find(x=>x.id===q.get('context'))||F.contexts[0];
 return `<section class="qsf-context section-pad" id="context"><header class="section-head"><p class="eyebrow">${t('Les conditions de la décision','The conditions for a decision')}</p><h2>${t('Un socle commun.<br>Des responsabilités différentes.','A shared foundation.<br>Different responsibilities.')}</h2><p>${t('Le mandat, les valeurs et les contraintes doivent être reconstruits pour chaque situation.','Mandates, values and constraints must be established for each situation.')}</p></header><nav class="qsf-context-tabs" aria-label="${t('Contexte de décision','Decision context')}">${F.contexts.map(x=>`<a href="${u({context:x.id})}" data-focus="context-focus" ${x.id===selected.id?'aria-current="true"':''}>${esc(tx(x.label))}</a>`).join('')}</nav><div class="qsf-context-focus" id="context-focus"><h3>${esc(tx(selected.question))}</h3><p>${esc(tx(selected.body))}</p><ul>${tx(selected.fields).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></section>`;
}
function foresightApproach(){
 const F=E.foresight;
 return `<section class="qsf-approach section-pad" id="approach"><header class="section-head"><p class="eyebrow">${t('Notre approche','Our approach')}</p><h2>${t('Les futurs questionnent les modèles.<br>Les preuves questionnent les futurs.','Futures challenge models.<br>Evidence challenges futures.')}</h2></header><div class="qsf-approach-copy"><p class="qsf-lead">${esc(tx(F.reciprocity))}</p><div><h3>${t('Quantifier ce qui éclaire le choix.','Quantify what informs the choice.')}</h3><p>${esc(tx(F.quantification))}</p><p>${t('Une conjecture peut rester ouverte sans recevoir de probabilité. Une incertitude non chiffrée garde sa place dans l’analyse.','A conjecture can remain open without being assigned a probability. Unquantified uncertainty retains its place in the analysis.')}</p></div></div><p class="qsf-decision-note">${t('Préparer, engager, préserver une option ou réviser l’analyse : ces choix ont des conditions différentes.','Preparation, commitment, preserving an option and revising the analysis have different requirements.')}</p><div class="qsf-evidence-questions">${foresightQuestions()}</div><details class="qsf-method-details"><summary>${t('Portée de la démarche et repères méthodologiques','Scope of the approach and methodological foundations')}</summary><p>${esc(tx(F.evidence_note))}</p><p>${t('La prospective, l’économie appliquée et la décision robuste ou adaptative apportent des disciplines complémentaires. Les références suivantes permettent d’en approfondir certains usages.','Foresight, applied economics and robust or adaptive decision-making contribute complementary disciplines. The following references explain selected uses.')}</p><ul>${F.references.map(x=>`<li>${a(x.url,esc(x.label))}<span>${esc(tx(x.role))}</span></li>`).join('')}</ul></details></section>`;
}
function foresightRevision(){
 const F=E.foresight,selected=F.revisions.find(x=>x.id===q.get('entry'))||F.revisions[0];
 return `<section class="qsf-revision section-pad" id="revision"><header class="section-head"><p class="eyebrow">${t('La traduction réciproque','Reciprocal revision')}</p><h2>${t('Quand une hypothèse change.','When an assumption changes.')}</h2><p>${t('Suivre ce que cela oblige à reprendre dans l’analyse et dans les choix envisagés.','Trace what must be reconsidered in the analysis and the options under examination.')}</p></header><nav class="qsf-revision-tabs" aria-label="${t('Explorer les révisions de l’analyse','Explore analytical revisions')}">${F.revisions.map(x=>`<a href="${u({entry:x.id})}" data-focus="revision-focus" ${x.id===selected.id?'aria-current="true"':''}>${esc(tx(x.tab))}</a>`).join('')}</nav><div class="qsf-revision-focus" id="revision-focus"><p class="qsf-example-label">${t('Exemple de raisonnement sur un approvisionnement · aucune simulation','Supply-related reasoning example · no simulation')}</p><div class="qsf-revision-chain"><article><p class="eyebrow">${t('Ce qui change','What changes')}</p><h3>${esc(tx(selected.condition))}</h3></article><span class="qsf-reciprocal" aria-hidden="true">↔</span><article><p class="eyebrow">${t('Ce qu’il faut examiner','What needs examination')}</p><h3>${esc(tx(selected.analysis))}</h3></article><span class="qsf-reciprocal" aria-hidden="true">↔</span><article><p class="eyebrow">${t('Ce que cela implique','What follows')}</p><h3>${esc(tx(selected.implication))}</h3></article></div><p class="qsf-revision-return">${esc(tx(selected.return))}</p></div></section>`;
}
function foresightOrderedDossiers(){const order=E.foresight.dossier_order||[];return [...order.filter(id=>Object.hasOwn(R.proposals,id)),...Object.keys(R.proposals).filter(id=>!order.includes(id))].map(id=>[id,R.proposals[id]]);}
function foresightLanding(){
 const F=E.foresight,featured=Object.hasOwn(R.proposals,q.get('featured'))?q.get('featured'):Object.hasOwn(R.proposals,F.featured_dossier)?F.featured_dossier:foresightOrderedDossiers()[0][0];
 return `<main id="main" class="qsf-landing"><div class="qsf-running"><span>${esc(tx(F.label))}</span><nav aria-label="${t('Dans cette page','On this page')}"><a href="#dossiers">${t('Les dossiers','Dossiers')}</a><a href="#approach">${t('Notre approche','Our approach')}</a><a href="#context">${t('Entreprises et décision publique','Business and public decisions')}</a></nav></div><section class="qsf-opening"><div class="qsf-opening-copy"><p class="eyebrow">${t('Futurs possibles · Économie appliquée · Décision','Alternative futures · Applied economics · Decision')}</p><h1>${t('Explorer les futurs.<br>Éprouver les choix.','Explore futures.<br>Test choices.')}</h1><p class="qsf-opening-deck">${esc(tx(F.definition))}</p><div class="qsf-opening-links"><a href="#dossiers">${t('Entrer dans un dossier','Open a dossier')} ↓</a><a href="#revision">${t('Comprendre la démarche','Understand the approach')} ↓</a></div></div>${foresightOpenDossier(featured,{landing:true})}</section><section class="qsf-dossiers section-pad" id="dossiers"><header class="section-head"><p class="eyebrow">${t('Dossiers de situation','Situation dossiers')}</p><h2>${t('Une question.<br>Plusieurs trajectoires.','One question.<br>Alternative pathways.')}</h2><p>${t('Explorer les hypothèses, les transmissions et les données dans le périmètre propre à chaque dossier.','Explore assumptions, transmission channels and data within each dossier’s own scope.')}</p></header><div class="qsf-dossier-grid">${foresightOrderedDossiers().map(([id,d])=>`<article class="qsf-dossier qsf-dossier--${id}"><a class="qsf-dossier-art" href="${foresightDossierPath(id)}">${dossierCover(id)}</a><p class="eyebrow">${t('Étude conditionnelle','Conditional study')}</p><h3>${a(foresightDossierPath(id),esc(tx(d.title)))}</h3><p>${esc(tx(d.question))}</p><div class="qsf-dossier-meta"><span>${t('Hypothèses et critères de révision','Assumptions and revision criteria')}</span><span>${t('Chiffrages archivés distincts','Archived calculations kept separate')}</span></div>${a(foresightDossierPath(id),t('Examiner le dossier','Examine the dossier'),'arrow')}</article>`).join('')}</div></section>${foresightRevision()}${foresightApproach()}${foresightContext()}<section class="qsf-products section-pad"><header class="section-head"><p class="eyebrow">${t('De l’exploration au rapport','From exploration to a report')}</p><h2>${t('Un format à la mesure<br>de la question.','A format suited<br>to the question.')}</h2><p>${t('La profondeur du livrable dépend de ce qui est établi, des arbitrages à éclairer et de l’horizon.','The depth of the output depends on what is established, the choices to be informed and the horizon.')}</p></header><div>${F.deliverables.map(x=>`<article><h3>${esc(tx(x.label))}</h3><p>${esc(tx(x.body))}</p></article>`).join('')}</div><p class="qsf-crosslinks">${a(path('reports'),t('Le lecteur de rapports','The report reader'))}${a(path('data'),t('La salle de données','The data room'))}${a(`${en()?'/en':''}/policy/dossiers/entreprises/`,t('Entreprises et chaînes de valeur','Firms and value chains'))}</p></section></main>`;
}
function foresightMethodGuide(){
 const guide=q.get('guide');if(!['approach','use'].includes(guide))return '';
 const F=E.foresight;
 return `<section class="foresight-method qsf-inline-method section-pad" id="method-guide"><div class="method-head"><p class="eyebrow">${esc(tx(F.label))}</p><a href="${u({guide:null})}" data-focus="main">${t('Revenir au dossier','Return to the dossier')} ×</a></div><h2>${guide==='approach'?t('Relier futurs, preuves et décisions.','Connect futures, evidence and decisions.'):t('Lire le dossier, puis éprouver les options.','Read the dossier, then examine the options.')}</h2><p class="qsf-lead">${esc(tx(F.reciprocity))}</p><p class="qsf-decision-note">${t('Préparer, engager, préserver une option ou réviser l’analyse : ces choix ont des conditions différentes.','Preparation, commitment, preserving an option and revising the analysis have different requirements.')}</p><div class="qsf-evidence-questions">${foresightQuestions()}</div><p>${esc(tx(F.quantification))}</p><p>${t('Ce dossier offre des hypothèses et des canaux à explorer. Ses chiffrages archivés ne constituent pas un nouveau calcul de ces hypothèses. Les objectifs, options, délais et responsabilités d’une décision réelle restent à définir dans son contexte.','This dossier offers assumptions and channels to explore. Its archived calculations do not constitute a new calculation of these assumptions. Objectives, options, lead times and responsibilities for an actual decision must still be defined in context.')}</p>${a(path('foresight')+'#approach',t('Lire la démarche complète','Read the full approach'),'arrow')}</section>`;
}

// Shared cover miniatures are composed from the actual editorial titles.
// They are house reading covers, never facsimiles of a publisher PDF.
function editorialCover(title,{theme='strategie',kind,subtitle='',textLanguage}={}){
 const palette={strategie:['01','Stratégie','Strategy'],economie:['02','Économie & finance','Economy & finance'],geopol:['03','Géopolitique & commerce','Geopolitics & trade'],climat:['04','Climat & transitions','Climate & transitions'],business:['05','Entreprises','Business']};if(!palette[theme])theme='strategie';const p=palette[theme],label=kind||t('Rapport','Report');
 return `<span class="vigie-cover vigie-cover--${theme}" data-visual-family="vigie-report" role="img" aria-label="${esc(label+': '+title)}" ${textLanguage?'lang="'+esc(textLanguage)+'"':''}><span class="vigie-cover-motif" aria-hidden="true"><svg viewBox="0 0 400 560" fill="none"><path d="M-30 220Q140 80 450 270M-30 275Q140 135 450 325M-30 330Q140 190 450 380" stroke="currentColor"/></svg></span><span class="vigie-cover-ghost" aria-hidden="true">${p[0]}</span><span class="vigie-cover-top" aria-hidden="true"><span class="vigie-wordmark">Vigie<span class="vigie-sign"><i></i><b></b></span></span><span class="vigie-collection">${t(p[1],p[2])}<small>Collection ${p[0]}</small></span></span><span class="vigie-cover-copy" aria-hidden="true"><span class="vigie-cover-kind"><i></i>${esc(label)}</span><span class="vigie-cover-title">${esc(title)}</span>${subtitle?'<span class="vigie-cover-date">'+esc(subtitle)+'</span>':''}</span><span class="vigie-cover-footer" aria-hidden="true"><span>Eric Gabin Kilama</span><span>erickilama.com</span></span></span>`;
}
function dossierCover(id){const d=R.proposals[id];return editorialCover(tx(d.title),{theme:E.foresight.dossier_themes[id],kind:t('Dossier de prospective','Foresight dossier'),subtitle:tx(d.question)});}
function researchCover(x){return x.visual?`<figure class="research-card-visual" data-visual-family="${x.visual.kind==='journal-cover'?'journal-cover':'research-first-page'}"><img src="${esc(x.visual.path)}" alt="${esc(x.visual.alt)}" loading="lazy"><figcaption>${esc(x.visual.caption)}</figcaption></figure>`:`<span class="research-reference-visual" data-visual-family="${x.citation?.includes('Working')?'research-manuscript':'bibliographic-reference'}"><span>${t('Notice de recherche','Research reference')}</span><strong>${esc(x.title)}</strong><small>Eric Kilama · ${esc(x.date)}</small></span>`;}
function policyReadingVisual(x){const resolved=C.publication_visuals?.[lang()]?.[x.href]||C.publication_visuals?.fr?.[x.href];return resolved|| (x.image?image(x.image,esc(tx(x.alt))):`<span class="editorial-reference"><span class="editorial-reference-kind">${esc(tx(x.kicker))}</span><span class="editorial-reference-title">${esc(tx(x.title))}</span></span>`);}
// Placement variants inherit the selected publication's source binding in Hugo.
function publicationVisual(x,placement='default'){
 for(const language of [...new Set([lang(),'fr'])])for(const route of [...new Set([articleHref(x),x.href])]){
  const slots=C.publication_placement_visuals?.[language]?.[route];
  if(slots)return slots[placement]||slots.default||null;
 }
 return null;
}
function publicationImage(x,{placement='default',eager=false}={}){
 const v=publicationVisual(x,placement);
 return v?`<img src="${esc(v.path)}" alt="${esc(v.alt)}" width="${v.width}" height="${v.height}"${v.srcset?` srcset="${esc(v.srcset)}" sizes="(max-width: 720px) 100vw, 60vw"`:''} decoding="async" ${eager?'fetchpriority="high"':'loading="lazy"'}>`:policyReadingVisual(x);
}
function publicationOpeningTitle(x){return esc(tx(x.opening_title||x.title)).replaceAll('\n','<br>');}
function foresightOpenDossier(id,{landing=false}={}){
 const d=R.proposals[id],href=foresightDossierPath(id);
 return `<aside class="qsf-open-dossier ${landing?'qsf-open-dossier--landing':''}" id="open-dossier"><header><p class="eyebrow">${t('Le dossier ouvert','The open dossier')}</p><h2>${esc(tx(d.title))}</h2></header>${landing?`<nav aria-label="${t('Dossier mis en avant','Featured dossier')}">${foresightOrderedDossiers().map(([key,x])=>`<a href="${u({featured:key})}" data-focus="open-dossier" ${id===key?'aria-current="true"':''}>${esc(tx(x.title))}</a>`).join('')}</nav>`:''}<a class="qsf-dossier-cover" href="${landing?href:'#situation'}">${dossierCover(id)}</a><p>${esc(tx(d.question))}</p><div class="fs-sheet-links"><a href="${landing?href:'#situation'}">${t('Explorer les hypothèses','Explore assumptions')} ↗</a><a href="${landing?href+'?view=quantification':u({view:'quantification'})}" ${landing?'':'data-focus="dossier-focus"'}>${t('Les chiffrages archivés','Archived calculations')} ↗</a></div></aside>`;
}

/* Preserved public records and dated reference watch, unchanged. */
function dataArchive(){return `<section class="data-archives section-pad" id="constructed"><header class="section-head"><p class="eyebrow">${t('Mesures construites, simulations et méthodes','Constructed measures, simulations and methods')}</p><h2>${t('Examiner aussi<br>les limites.','Examine<br>the limits too.')}</h2><p>${t('Les objets de l’édition antérieure restent consultables avec leur statut et leur date. Une simulation ou un prototype n’est pas une observation validée.','Objects from the previous edition remain accessible with their status and date. A simulation or prototype is not a validated observation.')}</p></header>${(E.data_narrative.qualitative_tables||[]).map(x=>`<article class="archive-record"><h3>${a(x.href,esc(tx(x.title)))}</h3><p>${t("Matrice qualitative historique · lecture conservée en français, sans validation actuelle.","Historical qualitative matrix · retained French reading, without current validation.")}</p></article>`).join('')}${E.data_narrative.groups.map(g=>`<section class="archive-theme" id="archive-${g.id}"><h3>${esc(tx(g.label))}</h3>${g.records.map(id=>R.records.find(x=>x.id===id)).map(x=>`<details class="archive-record" id="record-${x.id}"><summary><span>${esc(x.date)}</span><h3>${esc(tx(x.title))}</h3><span>${esc(x.state)}</span></summary><div><p class="archive-warning">${esc(x.kind)} · ${esc(x.state)} · ${esc(x.scope)}</p>${x.state==='broken-link'?`<p>${t('Le lien de lecture de l’édition conservée est indisponible. La notice est conservée sans présenter le lien comme fonctionnel.','The retained edition’s reading link is unavailable. Its record is retained without presenting the link as functional.')}</p>`:`<p>${a(x.origin,t('Ouvrir l’objet dans son édition d’origine','Open the original edition'))}</p><details><summary>${t('Lire la notice conservée · FR','Read the retained record · FR')}</summary><div class="original-record" lang="fr">${safeBody(x.body)}</div></details>`}</div></details>`).join('')}</section>`).join('')}</section><section class="source-watch section-pad" id="sources"><header class="section-head"><p class="eyebrow">${t('Sources et repères datés','Sources and dated references')}</p><h2>${t('Revenir aux documents.','Return to the documents.')}</h2><p>${t('Cette sélection conserve les dates des documents ; elle n’est pas un flux institutionnel en temps réel.','This selection retains document dates; it is not a real-time institutional feed.')}</p></header>${R.watch.map(x=>`<article><time>${esc(x.date)}</time><h3>${a(x.origin,esc(tx(x.title)))}</h3></article>`).join('')}<p class="source-continuity">${t('La collecte, l’édition des données et les exports sont des étapes distinctes. Les CSV et les figures de publication de cette préversion proviennent du même paquet conservé.','Collection, data editions and exports are separate steps. This preview’s CSVs and publication figures come from the same retained package.')}</p><div class="source-docs"><a href="/workroom-assets/lineage.json">${t('Sources et édition des données','Sources and data edition')} ↗</a><a href="/workroom-assets/room.json" download>${t('Instantané complet','Complete snapshot')} · JSON ↓</a></div></section>`;}

/* Interactive reading of retained observations. Never creates or updates data. */
function workspaceState(m){
 const allSeries=[...new Set(m.rows.map(r=>r.series))];
 const requested=q.get('series'),series=allSeries.includes(requested)?requested:'all';
 const validDate=value=>/^\d{4}-\d{2}-\d{2}$/.test(value||'')?value:'';
 const from=validDate(q.get('from')),to=validDate(q.get('to'));
 const rows=m.rows.filter(r=>(series==='all'||r.series===series)&&(!from||r.date>=from)&&(!to||r.date<=to)).slice().sort((a,b)=>a.date.localeCompare(b.date)||a.series.localeCompare(b.series));
 const dates=[...new Set(rows.map(r=>r.date))];
 const requestedDate=q.get('observation');
 // A stale date remains a selection request, never an invented observation.
 const selected=dates.includes(requestedDate)?requestedDate:dates.at(-1);
 const modes=['explore','figure','table'];
 return {m,allSeries,series,from,to,rows,dates,selected,mode:modes.includes(q.get('mode'))?q.get('mode'):'explore'};
}
function workspaceColor(s,name){return R.style.series[s.allSeries.indexOf(name)%R.style.series.length];}
function exactValue(value){return String(value).replace('.',en()?'.':',');}
function workspacePeriod(s,years){
 if(!years)return {from:null,to:null,offset:null,observation:null};
 const lastDate=s.m.rows.map(r=>r.date).sort().at(-1),date=new Date(lastDate+'T00:00:00Z');
 const month=date.getUTCMonth();date.setUTCFullYear(date.getUTCFullYear()-years);
 if(date.getUTCMonth()!==month)date.setUTCDate(0);
 return {from:date.toISOString().slice(0,10),to:lastDate,offset:null,observation:null};
}
function workspaceSegments(rows,id){
 let paths=[],current=[];
 for(const row of rows){
  if(current.length){
   const prev=current.at(-1),days=(Date.parse(row.date)-Date.parse(prev.date))/86400000;
   const months=(+row.date.slice(0,4)-+prev.date.slice(0,4))*12+(+row.date.slice(5,7)-+prev.date.slice(5,7));
   const gap=id==='gpr-index'?months>1:['g7-growth','oda'].includes(id)?months>12:days>4;
   if(gap){paths.push(current);current=[];}
  }
  current.push(row);
 }
 if(current.length)paths.push(current);return paths;
}
function workspaceChart(s,mobile=false){
 const width=mobile?360:820,height=mobile?315:350;
 const left=mobile?52:64,right=mobile?18:24,top=24,bottom=height-38;
 const names=s.series==='all'?s.allSeries:[s.series];
 const snapshot=s.dates.length===1;
 let low=Math.min(...s.rows.map(r=>r.value)),high=Math.max(...s.rows.map(r=>r.value));
 if(snapshot){low=Math.min(0,low);high=Math.max(0,high);}
 const span=high-low||Math.max(Math.abs(high)*.1,1);
 if(!snapshot){low-=span*.04;high+=span*.04;}else high+=span*.04;
 const rawStep=(high-low||1)/4,magnitude=10**Math.floor(Math.log10(rawStep));
 const step=([1,2,2.5,5,10].find(n=>n*magnitude>=rawStep)||10)*magnitude;
 low=Math.floor(low/step)*step;high=Math.ceil(high/step)*step;
 if(high===low)high=low+step;
 const ticks=Array.from({length:Math.round((high-low)/step)+1},(_,i)=>low+i*step);
 const spanDays=(Date.parse(s.dates.at(-1))-Date.parse(s.dates[0]))/86400000;
 const x=date=>left+(Date.parse(date)-Date.parse(s.dates[0]))/Math.max(1,spanDays*86400000)*(width-left-right);
 const y=value=>bottom-(value-low)/(high-low)*(bottom-top);
 const digits=Math.min(6,Math.max(0,2-Math.floor(Math.log10((high-low)/4))));
 const tick=value=>value.toLocaleString(en()?'en-GB':'fr-FR',{maximumFractionDigits:digits});
 const axisDate=date=>new Intl.DateTimeFormat(en()?'en-GB':'fr-FR',spanDays>1460?{year:'numeric',timeZone:'UTC'}:spanDays>60?{month:'short',year:'2-digit',timeZone:'UTC'}:{day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'));
 let grid='',marks='';
 if(snapshot){
  // Several countries at one date form a comparison, never a time path.
  const labelWidth=mobile?112:150,xValue=v=>labelWidth+(v-low)/(high-low)*(width-labelWidth-right);
  for(const v of ticks){const px=xValue(v);grid+=`<line x1="${px}" y1="${top}" x2="${px}" y2="${bottom}"/><text x="${px}" y="${bottom+24}" text-anchor="middle">${esc(tick(v))}</text>`;}
  names.forEach((name,i)=>{const r=s.rows.find(r=>r.series===name);if(!r)return;const py=top+24+(i+.5)*(bottom-top-40)/names.length;
   marks+=`<text x="${labelWidth-10}" y="${py+4}" text-anchor="end">${esc(name)}</text><circle cx="${xValue(r.value)}" cy="${py}" r="5" fill="${workspaceColor(s,name)}" stroke="#243746" stroke-width="1"/>`;
  });
 }else{
  for(const v of ticks){const py=y(v);grid+=`<line x1="${left}" y1="${py}" x2="${width-right}" y2="${py}"/><text x="${left-9}" y="${py+4}" text-anchor="end">${esc(tick(v))}</text>`;}
  const count=Math.min(s.dates.length,mobile?3:5);
  const indices=[...new Set(Array.from({length:count},(_,i)=>Math.round((s.dates.length-1)*i/(count-1))))];
  indices.forEach((index,i)=>{const date=s.dates[index];grid+=`<text x="${x(date)}" y="${bottom+25}" text-anchor="${i===0?'start':i===indices.length-1?'end':'middle'}">${esc(axisDate(date))}</text>`;});
  const selectedX=x(s.selected);
  grid+=`<line class="workspace-cursor" x1="${selectedX}" x2="${selectedX}" y1="${top}" y2="${bottom}"/>`;
  names.forEach(name=>{
   const rows=s.rows.filter(r=>r.series===name),color=workspaceColor(s,name),dash=['','7 3','2 3','10 3 2 3','5 2','1 3','12 4'][s.allSeries.indexOf(name)%7];
   for(const segment of workspaceSegments(rows,s.m.id)){
    if(segment.length===1){marks+=`<circle cx="${x(segment[0].date)}" cy="${y(segment[0].value)}" r="3" fill="${color}" stroke="#243746" stroke-width=".8"/>`;continue;}
    const d=segment.map((r,i)=>`${i?'L':'M'}${x(r.date).toFixed(2)},${y(r.value).toFixed(2)}`).join(' ');
    // Dark outline keeps the light shared-palette colours discernible on paper.
    if(['#FDD835','#FB8C00','#7CB342'].includes(color.toUpperCase()))marks+=`<path d="${d}" fill="none" stroke="#52616a" stroke-width="3.5" stroke-dasharray="${dash}"/>`;
    marks+=`<path d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-dasharray="${dash}"/>`;
   }
   const r=rows.find(r=>r.date===s.selected);
   if(r)marks+=`<circle cx="${x(r.date)}" cy="${y(r.value)}" r="4" fill="${color}" stroke="#182e3d" stroke-width="1"/>`;
  });
 }
 return `<svg class="workspace-svg ${mobile?'workspace-mobile':'workspace-desktop'}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="workspace-chart-${mobile?'mobile':'desktop'}"><title id="workspace-chart-${mobile?'mobile':'desktop'}">${esc(tx(s.m.title))} · ${esc(s.m.unit)} · ${esc(s.dates[0])} – ${esc(s.dates.at(-1))}. ${t('Valeurs de la date sélectionnée sous la figure ; toutes les observations dans la table.','Selected-date values below the figure; all observations in the table.')}</title><g class="workspace-grid">${grid}</g><g class="workspace-marks">${marks}</g></svg>`;
}
function workspaceValues(s){
 const names=s.series==='all'?s.allSeries:[s.series];
 return `<dl class="workspace-values">${names.map(name=>{const r=s.rows.find(r=>r.series===name&&r.date===s.selected);return `<div><dt><i style="background:${workspaceColor(s,name)}" aria-hidden="true"></i>${esc(name)}</dt><dd>${r?`<strong data-value="${r.value}">${r.value.toLocaleString(en()?'en-GB':'fr-FR',{maximumFractionDigits:4})}</strong> <span>${esc(s.m.unit)}</span>`:`<span>${t('Non observé à cette date','Not observed on this date')}</span>`}</dd></div>`;}).join('')}</dl>`;
}
function workspaceFilters(s){return `<details class="precise-filters" ${s.allSeries.length>1?'open':''}><summary>${s.allSeries.length>1?t('Séries et dates','Series and dates'):t('Choisir les dates','Select dates')}</summary><form class="workspace-filters" id="data-filter"><label ${s.allSeries.length===1?'hidden':''}>${t('Série','Series')}<select name="series"><option value="all">${t('Toutes les séries','All series')}</option>${s.allSeries.map(name=>`<option value="${esc(name)}" ${s.series===name?'selected':''}>${esc(name)}</option>`).join('')}</select></label><label>${t('Du','From')}<input type="date" name="from" value="${esc(s.from)}"></label><label>${t('Au','To')}<input type="date" name="to" value="${esc(s.to)}"></label><button type="submit">${t('Appliquer','Apply')}</button></form></details><nav class="workspace-periods" aria-label="${t('Période de lecture','Reading period')}">${[[1,'1 an','1 year'],[5,'5 ans','5 years'],[0,'Tout l’historique','Full history']].map(([years,fr,eng])=>`<a href="${u(workspacePeriod(s,years))}" data-focus="data-focus">${t(fr,eng)}</a>`).join('')}<a href="${u({series:null,from:null,to:null,observation:null,offset:null})}" data-focus="data-focus">${t('Réinitialiser','Reset')}</a></nav>`;}
function workspaceTable(s){
 const rows=s.rows.slice().sort((a,b)=>b.date.localeCompare(a.date)||a.series.localeCompare(b.series)),count=Math.ceil(rows.length/40),offset=Math.max(0,Math.min(Math.max(0,count-1),Math.trunc(Number(q.get('offset')))||0));
 return `<div class="workspace-table"><table><caption>${esc(tx(s.m.title))} · ${esc(s.m.unit)} · ${t('valeurs conservées, sans arrondi supplémentaire','retained values, without additional rounding')}</caption><thead><tr><th scope="col">Date</th><th scope="col">${t('Série','Series')}</th><th scope="col">${t('Valeur','Value')}</th></tr></thead><tbody>${rows.slice(offset*40,offset*40+40).map(r=>`<tr><th scope="row">${esc(r.date)}</th><td>${esc(r.series)}</td><td data-value="${r.value}">${esc(exactValue(r.value))}</td></tr>`).join('')}</tbody></table></div><nav class="pagination" aria-label="${t('Pages des observations','Observation pages')}">${offset>0?a(u({offset:offset-1}),t('Précédentes','Previous')):''}<span>${t('Page','Page')} ${count?offset+1:0} / ${count}</span>${offset<count-1?a(u({offset:offset+1}),t('Suivantes','Next')):''}</nav>`;
}
function workspaceExploration(s){
 if(!s.rows.length)return `<p class="workspace-empty" role="status">${t('Aucune observation dans cette sélection. Élargir la période ou choisir toutes les séries.','No observations in this selection. Widen the period or choose all series.')} <a href="${u({series:null,from:null,to:null,offset:null,observation:null})}">${t('Tout réafficher','Show all')}</a></p>`;
 const index=s.dates.indexOf(s.selected);
 return `<figure class="workspace-plot"><figcaption><span>${esc(s.m.unit)}</span><span>${esc(s.dates[0])} — ${esc(s.dates.at(-1))}</span></figcaption>${workspaceChart(s)}${workspaceChart(s,true)}<div class="workspace-scrubber"><label for="workspace-date">${t('Lire une observation','Read an observation')} <strong>${esc(s.selected)}</strong></label>${s.dates.length>1?`<div><a href="${u({observation:s.dates[Math.max(0,index-1)]})}" data-focus="workspace-date" aria-label="${t('Date précédente','Previous date')}">←</a><input id="workspace-date" type="range" min="0" max="${s.dates.length-1}" value="${index}" aria-valuetext="${esc(s.selected)}" aria-label="${t('Date observée, par ordre chronologique','Observed date, chronological order')}"><a href="${u({observation:s.dates[Math.min(s.dates.length-1,index+1)]})}" data-focus="workspace-date" aria-label="${t('Date suivante','Next date')}">→</a></div>`:`<p id="workspace-date">${t('Une seule date dans cette sélection.','A single date in this selection.')}</p>`}</div>${workspaceValues(s)}<p class="workspace-display-note">${s.dates.length===1?t('Les points comparent les valeurs de cette seule date.','Points compare values at this single date.'):t('Aucune valeur interpolée. Les interruptions de série restent visibles ; les fermetures de marché usuelles sont reliées.','No interpolated observations. Series interruptions remain visible; usual market closures are connected.')} ${t('Lecture arrondie à quatre décimales au plus ; précision conservée dans la table et le CSV.','Readout rounded to at most four decimals; precision retained in the table and CSV.')}</p></figure>`;
}
function workspaceSources(){return `<section class="workspace-source-register section-pad" id="series-sources"><header class="section-head"><p class="eyebrow">${t('Les mesures et leurs sources','Measures and their sources')}</p><h1>${t('Sources et méthodes','Sources and methods')}</h1></header>${(C.representation_views||[]).map(v=>`<article><div><h3>${a(v.base+'/'+lang()+'.html',esc(v.text[lang()].title))}</h3><p>${esc(v.text[lang()].question)}</p></div><div><p>${esc(v.text[lang()].limits)}</p>${a(v.base+'/'+lang()+'.html',t('Explorer la figure et ses données','Explore the figure and its data'))}</div></article>`).join('')}${R.instruments.map(m=>{const dates=m.rows.map(r=>r.date).sort();return `<article><div><h3>${a(path('data',{indicator:m.id}),esc(tx(m.title)))}</h3><p>${esc(m.unit)} · ${m.state==='archive'?t('Archive datée','Dated archive'):t('Édition observée conservée','Retained observed edition')} · ${esc(dates[0])} — ${esc(dates.at(-1))}</p></div><div>${a(m.url,esc(m.source))}<p>${esc(tx(m.note))}</p><a href="/workroom-assets/${m.id}.csv" download>CSV ↓</a></div></article>`;}).join('')}<div class="source-docs"><a href="/workroom-assets/lineage.json">${t('Généalogie de l’édition','Edition lineage')} · JSON ↗</a><a href="${en()?'/en':''}/editions/">${t('Comparer les éditions','Compare editions')} ↗</a><a href="/archive/data/" hreflang="fr">${t('Salle des données archivée','Archived data room · FR')} ↗</a></div></section>`;}
function data(){
 const m=mById(q.get('indicator')),s=workspaceState(m),reading=E.data_workspace.readings[m.id],sources=q.get('view')==='sources';
 const front=!q.has('view')&&!q.has('indicator')&&!q.has('mode');
 return `<main id="main" class="quantitative-room"><div id="data-selection" tabindex="-1">${roomNav(front)}${roomHeader(front)}
 <div class="room-internal">${E.preview&&E.exposure_archive_review?`<a data-internal-review="exposure-archive" href="/ateliers/expositions/?lang=${lang()}">${t('Archives complètes · atelier','Full archives · workshop')} ↗</a>`:''}${E.preview&&E.native_results_review?`<a href="${en()?'/en':''}/ateliers/resultats/">${t('Résultats calculés · revue','Computed results · review')} ↗</a>`:''}</div>
 ${front?`<details class="room-extra"><summary>${t('Explorer les séries et les tableaux','Explore time series and tables')}</summary>`:''}${businessMode()?businessExplorer():sources?workspaceSources():`<section class="data-workspace workspace-v41" id="observations"><details class="measure-picker" open><summary>${t('Choisir une mesure','Choose a measure')} · ${esc(tx(m.title))}</summary><nav class="workspace-measures" aria-label="${t('Choisir une mesure','Choose a measure')}">${E.data_workspace.groups.map(group=>`<div><h2>${esc(tx(group.label))}</h2>${group.instruments.map(id=>{const item=mById(id);return `<a href="${path('data',{view:'observations',indicator:id,mode:s.mode})}" data-focus="data-focus" ${id===m.id?'aria-current="true"':''}><span>${esc(tx(item.title))}</span><small>${esc(item.unit)} · ${item.state==='archive'?t('archive','archive'):t('série observée','observed series')}</small></a>`;}).join('')}</div>`).join('')}</nav></details><div class="data-focus" id="data-focus"><header class="workspace-heading"><p class="eyebrow">${m.state==='archive'?t('Archive datée','Dated archive'):t('Série observée · édition conservée','Observed series · retained edition')}</p><${front?'h2':'h1'}>${esc(tx(m.title))}</${front?'h2':'h1'}><p>${esc(tx(measureQuestions[m.id]))}</p></header><nav class="data-mode" aria-label="${t('Représentation','Representation')}">${[['explore','Explorer','Explore'],['table','Valeurs','Values'],['figure','Publication','Publication']].map(([mode,fr,eng])=>`<a href="${u({mode})}" ${s.mode===mode?'aria-current="true"':''}>${t(fr,eng)}</a>`).join('')}<a href="/workroom-assets/${m.id}.csv" download>CSV ${t('complet','complete')} ↓</a></nav>${s.mode==='figure'?`<p class="workspace-edition-note">${t('Figure de l’édition complète, avec sa mise en page de publication. Pour une sélection de dates ou de séries, ouvrir Explorer ou Valeurs.','The complete edition in its publication layout. For a date or series selection, open Explore or Values.')}</p>${figure(m.id,{heading:false})}`:`${workspaceFilters(s)}${s.mode==='table'?(s.rows.length?workspaceTable(s):workspaceExploration(s)):workspaceExploration(s)}`}<aside class="workspace-reading"><div><h3>${t('Lire cette mesure','Reading this measure')}</h3><p>${esc(tx(reading.definition))}</p></div><div><h3>${t('Ce qu’elle ne dit pas seule','What it cannot tell us alone')}</h3><p>${esc(tx(reading.caution))}</p></div></aside><details class="workspace-provenance"><summary>${t('Source, édition et limites','Source, edition and limitations')}</summary><p>${esc(tx(m.note))}</p>${a(m.url,esc(m.source))}<p><a href="/workroom-assets/lineage.json">${t('Généalogie et édition conservée','Lineage and retained edition')} ↗</a></p><p>${a('/archive/data-original/',t('Explorer la salle d’origine · archive','Original data room · French archive'))}</p></details><nav class="workspace-next"><span>${t('Poursuivre l’analyse','Continue the analysis')}</span>${a(foresightDossierPath(['brent'].includes(m.id)?'ormuz':['oda','g7-growth'].includes(m.id)?'development':'polycrisis'),t('Le dossier de prospective','The foresight dossier'))}${a(path('policy'),t('Les analyses Policy','Policy analysis'))}</nav></div></section>`}${front?'</details>':''}</div>
 ${front?dataQuestions():`<details class="room-extra"><summary>${t('Explorer par thème','Explore by topic')}</summary>${dataQuestions()}</details>`}
 <details class="room-extra"><summary>${t('Cartes, matrices et autres explorateurs','Maps, matrices and other explorers')}</summary>${retainedDataViews()}</details>
 <details class="room-extra"><summary>${t('Archives, prototypes et veille','Archives, prototypes and watchlist')}</summary>${dataArchive()}</details></main>`;
}
function bindDataWorkspace(){
 bindDirectory();
 if(location.hash?.startsWith('#record-')){
  const target=document.getElementById(location.hash.slice(1));
  if(target?.matches('details.archive-record'))target.open=true;
 }
 const slider=document.querySelector('#workspace-date[type="range"]');
 if(slider)slider.addEventListener('change',e=>{const s=workspaceState(mById(q.get('indicator')));navigate(u({observation:s.dates[+e.target.value]}),'workspace-date');});
}

function dataQuestions(){return `<section class="data-questions" id="questions"><header><p class="eyebrow">${t('Les questions derrière les mesures','The questions behind the measures')}</p><h2>${t('Suivre le fil des chocs.','Follow the transmission of shocks.')}</h2></header><div>${E.data_narrative.groups.map(g=>`<article><h3>${esc(tx(g.label))}</h3><p>${esc(tx(g.question))}</p><nav aria-label="${esc(tx(g.label))}">${g.instruments.map(id=>a(path('data',{view:'observations',indicator:id})+'#data-selection',esc(tx(mById(id).title)))).join('')}${g.indices.map(id=>{const x=B.items.find(x=>x.id===id);return a(path('data',{view:'indices',index:id})+'#data-selection',esc(tx(x.name)));}).join('')}${a('#archive-'+g.id,t('Modèles et notices','Models and records'))}${g.dossier?a((en()?'/en':'')+'/policy/dossiers/'+g.dossier+'/',t('Le dossier d’analyse','The analytical dossier')):a(path('foresight')+'#approach',t('La démarche prospective','The foresight approach'))}</nav></article>`).join('')}</div></section>`;}

function retainedDataViews(){return `<section class="retained-data-views section-pad" id="data-views"><header class="section-head"><p class="eyebrow">${t('Les autres explorations','Further explorers')}</p><h2>${t('Changer de point de vue.','Change the perspective.')}</h2><p>${t('Retrouver les vues conservées, leurs documents et leurs millésimes. Chaque page garde sa date et son statut.','Return to retained views, their documents and editions. Each page keeps its own date and status.')}</p></header><div>${E.data_narrative.views.map(v=>`<article><h3>${a((en()?'/en':'')+'/'+v.route+'/',esc(tx(v.label)))}</h3><p>${esc(tx(v.role))}</p></article>`).join('')}</div></section>`;}

function observationStrip(id){
 const m=R.instruments.find(x=>x.id===id);
 if(!m||m.state!=='observed'||new Set(m.rows.map(r=>r.series)).size!==1)return '';
 const sorted=m.rows.slice().sort((a,b)=>a.date.localeCompare(b.date)),last=sorted.at(-1);
 if(!last)return '';
 const cutoff=new Date(last.date+'T00:00:00Z');
 cutoff.setUTCFullYear(cutoff.getUTCFullYear()-1);
 const rows=sorted.filter(r=>r.date>=cutoff.toISOString().slice(0,10));
 if(rows.length<2)return '';
 const first=rows[0],lo=Math.min(...rows.map(r=>r.value)),hi=Math.max(...rows.map(r=>r.value));
 const x=r=>4+276*(Date.parse(r.date)-Date.parse(first.date))/(Date.parse(last.date)-Date.parse(first.date));
 const y=r=>hi===lo?32:59-53*(r.value-lo)/(hi-lo);
 const d=workspaceSegments(rows,id).map(group=>group.map((r,i)=>`${i?'L':'M'}${x(r).toFixed(1)} ${y(r).toFixed(1)}`).join(' ')).join(' ');
 const label=r=>new Date(r.date+'T00:00:00Z').toLocaleDateString(en()?'en-GB':'fr-FR',{month:'short',year:'numeric',day:id==='gpr-index'?undefined:'numeric',timeZone:'UTC'});
 const delta=last.value-first.value;
 const comparison=(delta>0?'+':'')+number(delta)+' '+(m.unit==='index'?t('pts','pts'):m.unit);
 const href=path('data',{indicator:m.id,from:first.date,to:last.date,mode:'explore'})+'#data-selection';
 return `<a class="pulse-series" href="${href}"><span class="pulse-name">${esc(tx(m.title))} <span aria-hidden="true">↗</span></span><strong>${number(last.value)} <small>${esc(m.unit==='index'?'points':m.unit)}</small></strong><span class="pulse-delta">${comparison} ${t('depuis le début de la période','since period start')}</span><svg viewBox="0 0 284 66"  aria-hidden="true" focusable="false"><path stroke="#d7e2ea" d="M4 6H280M4 32H280M4 59H280"/><path d="${d}" fill="none" stroke="${R.style.series[0]}" stroke-width="2.1" stroke-linejoin="round"/><circle cx="280" cy="${y(last)}" r="3.3" fill="${R.style.series[0]}"/></svg><span class="pulse-range"><span>${label(first)}</span><span>${label(last)}</span></span><span class="pulse-source">${esc(m.source)}</span></a>`;
}
function directoryItems(){
 const entries=[];
 function add(kind,title,url,detail='',terms=''){entries.push({kind,title,url,detail,terms});}
 const grouping=id=>{const group=E.data_narrative.groups.find(g=>[...g.records,...g.indices,...g.instruments].includes(id));return group?tx(group.label):'';};
 for(const m of R.instruments)add(t('Série','Series'),tx(m.title),path('data',{indicator:m.id})+'#data-selection',m.state==='archive'?t('Archive','Archive'):m.unit,[m.id,m.source,grouping(m.id),...new Set(m.rows.map(r=>panoramaNames(r.series)))].join(' '));
 for(const item of B.items)add(t('Exposition','Exposure'),tx(item.name),path('data',{view:'indices',index:item.id})+'#data-selection',t('Méthode et secteurs','Method and sectors'),[item.id,grouping(item.id),].join(' '));
 for(const item of B.items)for(const row of item.rows)
  add(t('Secteur','Sector'),sectorName(row),path('data',{view:'indices',index:item.id,sector:row.id})+'#data-selection',tx(item.name),[row.id,row.code,row.geography,tx(row.signal||''),item.id].join(' '));
 for(const v of C.representation_views)add(t('Figure','Figure'),v.text[lang()].title,path('figures',{figure:v.id}),v.text[lang()].question,[v.id,v.text[lang()].alt,v.id==='oil-aid-reported-coefficients'?'pétrole aide APD oil aid ODA régression regression coefficients':''].join(' '));
 for(const v of E.data_narrative.views)add(t('Exploration','Explorer'),tx(v.label),path(v.route),tx(v.role),v.route);
 for(const g of E.data_narrative.groups)for(const id of g.records){
  const rec=R.records.find(r=>r.id===id);
  add(t('Notice conservée','Archive record'),tx(rec.title),'#record-'+id,[rec.date,rec.state].filter(Boolean).join(' · '),[id,tx(g.label),rec.kind].join(' '));
 }
 for(const v of E.data_narrative.qualitative_tables||[])add(t('Tableau','Table'),tx(v.title),v.href,t('Archive française','French archive'));
 for(const item of R.watch)add(t('Veille','Watch'),tx(item.title),item.origin,item.date);
 return entries;
}
function roomNav(front){
 const exterior=page()!=='data';
 const views=[
  ['front',t('Vue générale','Overview'),path('data')],
  ['observations',t('Séries','Time series'),path('data',{view:'observations'})],
  ['indices',t('Secteurs','Industries'),path('data',{view:'indices',index:'chokepoints'})],
  ['figures',t('Figures','Figures'),path('figures')],
  ['panorama',t('Panorama','Panorama'),path('panorama')],
  ['sources',t('Sources','Sources'),path('data',{view:'sources'})],
  ['archives',t('Archives','Archives'),(exterior?path('data'):'')+'#constructed']
 ];
 const active=exterior?page():front?'front':businessMode()?'indices':q.get('view')==='sources'?'sources':'observations';
 return `<nav class="room-nav" aria-label="${t('Salle des données','Data room')}">
 ${views.map(([key,title,href])=>`<a href="${href}" data-focus="data-selection" ${key===active?'aria-current="page"':''}>${title}</a>`).join('')}
 <a href="${exterior?path('data'):''}#find-measure" data-search>${t('Rechercher','Search')} <span aria-hidden="true">↓</span></a></nav>`;
}
function directoryBox(){
 return `<div class="data-finder"><label for="find-measure">${t('Rechercher une série, un secteur ou une étude','Search for a series, industry or study')}</label><input id="find-measure" type="search" placeholder="${t('Pétrole, dette, C27…','Oil, debt, C27…')}" autocomplete="off" aria-controls="measure-results">
 <div class="data-shortcuts">${[['G7','G7'],['Risque','Risk'],['Dette','Debt'],['Coûts','Costs']].map(([fr,eng])=>`<button type="button" data-term="${t(fr,eng)}">${t(fr,eng)}</button>`).join('')}<button type="button" data-term="">${t('Tout parcourir','Browse all')}</button></div></div>`;
}
function resultsBox(){return `<div id="measure-results" hidden><p role="status"></p><div class="search-types"></div><ul></ul></div>`;}
function roomHeader(front){
 if(front)return dataFront();
 return `<div class="room-search" hidden>${directoryBox()}${resultsBox()}</div>`;
}
function dataFront(){
 const strip=['gpr-index','brent','vix'].map(observationStrip).join('');
 return `<section class="data-front"><div class="data-intro"><div><p class="eyebrow">${t('Salle des données','Data room')}</p><h1>${t('Les chocs en chiffres','Shocks in numbers')}</h1></div>${directoryBox()}</div>${resultsBox()}
 <div class="pulse-label"><h2>${t('Un an de données · dates propres à chaque série','A year of data · dates vary by series')}</h2>${a(path('panorama'),t('Panorama économique','Economic panorama'))}</div><div class="pulse-grid">${strip}</div></section>
 <section class="room-guides">
 <h2>${t('Du choc à ses effets','How shocks spread')}</h2>
 <div>${[
  [t('Approvisionnements','Supply chains'),t('Quelles industries dépendent d’intrants critiques ?','Which industries depend on critical inputs?'),path('data',{view:'indices',index:'chokepoints'}),t('Comparer les secteurs','Compare industries')],
  [t('Coûts','Costs'),t('Combien coûterait un changement de fournisseurs ?','How much would switching suppliers cost?'),path('data',{view:'indices',index:'fsci'}),t('Décomposer les surcoûts','Break down extra costs')],
  [t('Finance du développement','Development finance'),t('Le pétrole influence-t-il la répartition de l’aide ?','Does oil influence the allocation of aid?'),path('figures',{figure:'oil-aid-reported-coefficients'}),t('Lire les estimations','Read the estimates')]
 ].map(([label,question,url,action])=>`<a href="${url}" data-focus="data-selection"><small>${label}</small><strong>${question}</strong><span>${action} →</span></a>`).join('')}</div>
 <nav><a href="#questions">${t('Tous les thèmes','All topics')} ↓</a><a href="#data-views">${t('Autres explorateurs','Other explorers')} ↓</a>${a(path('figures',{figure:'fsci-cost-composition'}),t('Les coûts par poste','Costs by component'))}</nav></section>`;
}
function restoreRoom(){
 if(page()!=='data'||!document.getElementById)return;
 const target=document.getElementById(location.hash.slice(1));
 if(!target)return;
 if(target.id==='data-selection'){window.scrollTo({top:0,behavior:'instant'});return;}
 if(target.id==='find-measure'){
  const wrap=target.closest('.room-search');if(wrap)wrap.hidden=false;
  target.focus({preventScroll:true});
 }
 let parent=target;
 while(parent){if(parent.tagName==='DETAILS')parent.open=true;parent=parent.parentElement;}
 target.scrollIntoView({block:'start',behavior:'instant'});
}
function pickSector(link,dest){
 const id=link.dataset.pick;
 const view=document.querySelector('.lens-grid');
 if(!view||!id)return;
 const item=B.items.find(x=>x.id===q.get('index'))||B.items.find(x=>x.id==='gvi');
 const rows=[...item.rows].sort((a,b)=>b.value-a.value),row=rows.find(x=>x.id===id);
 if(!row)return;
 if(dest.search!==location.search)history.pushState(null,'',dest.pathname+dest.search);
 q=new URLSearchParams(location.search);
 for(const el of view.querySelectorAll('[data-pick]')){
  el.removeAttribute('aria-current');
  if(el.dataset.pick===id)el.setAttribute('aria-current','true');
 }
 const detail=document.getElementById('business-detail');
 const node=document.createElement('template');
 node.innerHTML=sectorDetail(item,rows,row);
 detail.replaceChildren(...node.content.firstElementChild.childNodes);
 for(const el of document.querySelectorAll('.lens-tools a[data-focus],.lens-switch a,.language')){
  const url=new URL(el.href,location.href);
  const target=B.items.find(x=>x.id===url.searchParams.get('index'))||item;
  if(target.rows.some(r=>r.id===id))url.searchParams.set('sector',id);
  else url.searchParams.delete('sector');
  el.href=url.pathname+url.search;
 }
 if(matchMedia('(max-width:760px)').matches)detail.scrollIntoView({block:'nearest',behavior:'instant'});
}
function bindDirectory(){
 const input=document.querySelector('#find-measure');
 if(!input)return;
 const box=document.getElementById('measure-results'),list=box.querySelector('ul'),status=box.querySelector('[role=status]'),types=box.querySelector('.search-types');
 const fold=x=>x.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[-/’']/g,' ');
 const entries=directoryItems().map(r=>({...r,match:fold([r.kind,r.title,r.detail,r.terms].join(' '))}));
 const panel=input.closest('.room-search');
 const trigger=document.querySelector('[data-search]');
 let kind='';
 function search(all=false){
  const query=fold(input.value.trim()).split(/\s+/).filter(Boolean);
  box.hidden=!all&&!query.length;
  if(box.hidden){list.replaceChildren();return;}
  const found=entries.filter(entry=>query.every(term=>entry.match.includes(term)));
  const hits=found.filter(entry=>!kind||kind===entry.kind);
  status.textContent=hits.length?`${hits.length} ${t('résultat','result')}${hits.length>1?'s':''}`:t('Aucun résultat. Essayez un sujet plus large.','No results. Try a broader topic.');
  const kinds=[...new Set(found.map(r=>r.kind))];
  types.innerHTML=kinds.length>1?['',...kinds].map(k=>`<button type="button" data-kind="${esc(k)}" aria-pressed="${kind===k}">${esc(k||t('Tout','All'))}</button>`).join(''):'';
  list.innerHTML=hits.map(r=>`<li><a href="${esc(r.url)}" data-focus="data-selection"><small>${esc(r.kind)}</small><strong>${esc(r.title)} ↗</strong><span>${esc(r.detail)}</span></a></li>`).join('');
  list.scrollTop=0;
 }
 trigger.addEventListener('click',e=>{
  e.preventDefault();if(panel)panel.hidden=!panel.hidden;
  if(!panel||!panel.hidden){input.focus({preventScroll:true});input.scrollIntoView({block:'center',behavior:'instant'});}
 });
 types.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  kind=b.dataset.kind;search(true);types.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
 });
 input.addEventListener('input',()=>{kind='';search();});
 input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!box.hidden){e.preventDefault();list.querySelector('a')?.focus();}});
 const escape=e=>{if(e.key==='Escape'){e.preventDefault();input.value='';kind='';search();if(panel){panel.hidden=true;trigger.focus();}else input.focus();}};
 box.addEventListener('keydown',escape);input.addEventListener('keydown',escape);
 for(const b of document.querySelectorAll('[data-term]'))b.addEventListener('click',()=>{
  if(!b.dataset.term&&!box.hidden&&!input.value){box.hidden=true;input.focus();return;}
  kind='';input.value=b.dataset.term;search(true);input.focus();
 });
 if(history.state?.finder){
  const saved=history.state.finder;
  if(panel)panel.hidden=false;
  input.value=saved.term;kind=saved.kind;search(true);list.scrollTop=saved.top;
 }
 list.addEventListener('click',e=>{
  const a=e.target.closest('a');if(!a)return;
  history.replaceState({...history.state,finder:{term:input.value,kind,top:list.scrollTop}},'');
 });
}


/* Question-led reading of preserved observations, plus source-bound results.
 * The room feed stays exact. Filters only select rows; no model runs here. */
function panoramaState(){
 const config=E.panorama;
 return {question:config.questions.find(x=>x.id===q.get('question'))||null,
  geography:config.geographies.find(x=>x.id===q.get('geography'))||config.geographies[0],
  window:['1','5'].includes(q.get('window'))?q.get('window'):'all'};
}
function panoramaRows(m,s){
 let rows=m.rows;
 if(s.geography.series&&new Set(rows.map(r=>r.series)).size>1)rows=rows.filter(r=>s.geography.series.includes(r.series));
 if(s.window!=='all'&&rows.length){
  const thresholds=new Map();for(const r of panoramaLatest(rows)){const start=Number(r.date.slice(0,4))-Number(s.window);thresholds.set(r.series,`${start}${r.date.slice(4)}`);}
  rows=rows.filter(r=>r.date>=thresholds.get(r.series));
 }
 return rows;
}
function panoramaNames(name){return ({'Global':t('Monde','Global'),'United States':t('États-Unis','United States'),'United Kingdom':t('Royaume-Uni','United Kingdom'),'Germany':t('Allemagne','Germany'),'Italy':t('Italie','Italy'),'Japan':t('Japon','Japan'),'Greece':t('Grèce','Greece'),'Spain':t('Espagne','Spain')})[name]||name;}
function panoramaLatest(rows){
 const latest=new Map();for(const r of rows)if(!latest.has(r.series)||r.date>latest.get(r.series).date)latest.set(r.series,r);
 return [...latest.values()];
}
function panoramaPlot(m,rows){
 if(!rows.length)return '';
 const names=[...new Set(rows.map(r=>r.series))],W=640,H=260,left=56,right=18,top=24,bottom=38;
 const dates=rows.map(r=>Date.parse(r.date)),values=rows.map(r=>r.value),x0=Math.min(...dates),x1=Math.max(...dates);
 let lo=Math.min(...values),hi=Math.max(...values);const pad=(hi-lo)*.08||Math.max(Math.abs(hi)*.05,.1);lo-=pad;hi+=pad;
 const xx=x=>left+(Date.parse(x)-x0)/(x1-x0||1)*(W-left-right),yy=y=>top+(hi-y)/(hi-lo)*(H-top-bottom);
 const maxGap=m.id==='gpr-index'?65:['g7-growth','oda'].includes(m.id)?400:8;
 let marks='';for(const [j,name] of names.entries()){
  const rr=rows.filter(r=>r.series===name).slice().sort((a,b)=>a.date.localeCompare(b.date));let previous=null;
  let d='';for(const r of rr){const gap=previous&&(Date.parse(r.date)-Date.parse(previous.date))/86400000;d+=(previous&&gap<=maxGap?'L':'M')+xx(r.date).toFixed(2)+','+yy(r.value).toFixed(2);previous=r;}
  const color=B.palette[j%B.palette.length];
  marks+=`<path d="${d}" fill="none" stroke="${color}" stroke-width="2"/>`;
  const lastRow=rr.at(-1);marks+=`<circle cx="${xx(lastRow.date)}" cy="${yy(lastRow.value)}" r="3.5" fill="${color}"/>`;
 }
 const grid=Array.from({length:4},(_,i)=>{const value=lo+(hi-lo)*i/3,y=yy(value);return `<line x1="${left}" x2="${W-right}" y1="${y}" y2="${y}" stroke="#dbe3e8"/><text x="${left-9}" y="${y+4}" text-anchor="end">${number(value)}</text>`;}).join('');
 const zero=lo<0&&hi>0?`<line x1="${left}" x2="${W-right}" y1="${yy(0)}" y2="${yy(0)}" stroke="#718391" stroke-dasharray="3 4"/>`:'';
 const ordered=rows.map(r=>r.date).sort();
 return `<svg class="panorama-plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(tx(m.title)+'. '+t('Historique sélectionné ; dernières valeurs et dates ci-dessous.','Selected history; latest values and dates below.'))}"><text x="${left}" y="13">${esc(m.unit)}</text>${grid}${zero}${marks}<text x="${left}" y="${H-10}">${esc(ordered[0])}</text><text x="${W-right}" y="${H-10}" text-anchor="end">${esc(ordered.at(-1))}</text></svg>`;
}
function panoramaCard(m,s){
 const rows=panoramaRows(m,s),latest=panoramaLatest(rows),definition=E.panorama.definitions[m.id];
 return `<article class="panorama-measure" id="measure-${esc(m.id)}"><header><p class="eyebrow">${m.state==='archive'?t('Archive datée','Dated archive'):t('Observations conservées','Retained observations')}</p><h3>${esc(tx(m.title))}</h3></header><div class="panorama-paper">${panoramaPlot(m,rows)}<dl class="panorama-readings">${latest.map((r,j)=>`<div><dt><i style="background:${B.palette[j%B.palette.length]}" aria-hidden="true"></i>${esc(panoramaNames(r.series))}</dt><dd><strong>${number(r.value)}</strong> <span>${esc(m.unit)}</span><time datetime="${r.date}">${r.date}</time></dd></div>`).join('')}</dl></div><p>${esc(tx(definition))}</p><p class="panorama-source">${esc(m.source)}</p><nav><a href="${path('data',{indicator:m.id,...(s.geography.series&&latest.length===1?{series:latest[0].series}:{})})}">${t('Explorer et lire les valeurs','Explore and read values')} ↗</a><a href="/workroom-assets/${m.id}.csv" download>CSV ↓</a><a href="${esc(m.url)}">${t('Source','Source')} ↗</a></nav></article>`;
}
function panorama(){
 const s=panoramaState(),config=E.panorama,questions=s.question?[s.question]:config.questions;
 return `<main id="main" class="economic-panorama"><header class="panorama-opening"><p class="eyebrow">${t('Comparaisons internationales','International comparisons')}</p><h1>${t('Panorama économique','Economic panorama')}</h1><p>${t('Comment les tensions géopolitiques se transmettent-elles aux prix, au financement et à l’activité ?','How do geopolitical tensions feed into prices, financing conditions and economic activity?')}</p><a href="${path('figures')}">${t('Données et résultats en figures','Data and results in figures')} ↗</a></header><nav class="panorama-questions" aria-label="${t('Question économique','Economic question')}"><a href="${u({question:null})}" ${!s.question?'aria-current="page"':''}>${t('Vue d’ensemble','Overview')}</a>${config.questions.map(x=>`<a href="${u({question:x.id})}" ${s.question===x?'aria-current="page"':''}>${esc(tx(x.title))}</a>`).join('')}</nav><div class="panorama-controls"><nav aria-label="${t('Échelle géographique','Geographic scope')}">${config.geographies.map(x=>`<a href="${u({geography:x.id==='all'?null:x.id})}" ${s.geography.id===x.id?'aria-current="true"':''}>${esc(tx(x.title))}</a>`).join('')}</nav><nav aria-label="${t('Fenêtre historique','Historical window')}">${[['all','Historique complet','Full history'],['5','5 ans','5 years'],['1','1 an','1 year']].map(([id,fr,eng])=>`<a href="${u({window:id==='all'?null:id})}" ${s.window===id?'aria-current="true"':''}>${t(fr,eng)}</a>`).join('')}</nav></div><p class="panorama-edition">${t('Chaque période se termine à la dernière observation de la série. Les fichiers CSV en conservent tout l’historique.','Each period ends at the last observation for that series. CSV files contain the full history.')}</p><div id="panorama-focus">${questions.map(x=>{const items=x.instruments.filter(id=>s.geography.instruments.includes(id)).map(mById);return `<section class="panorama-section"><header><h2>${esc(tx(x.title))}</h2><p>${esc(tx(x.reading))}</p></header>${items.length?`<div class="panorama-grid">${items.map(m=>panoramaCard(m,s)).join('')}</div>`:`<p class="panorama-empty">${t('Cette édition ne contient pas de mesure pour cette question à cette échelle.','This edition contains no measure for this question at this geographic scope.')} <a href="${u({geography:null})}">${t('Revenir à toutes les échelles','Return to all scales')} ↗</a></p>`}<aside><strong>${t('Pour les entreprises','For firms')}</strong><p>${esc(tx(x.business))}</p></aside></section>`;}).join('')}</div><section class="panorama-bridge"><div><p class="eyebrow">${t('Des observations aux résultats','From observations to results')}</p><h2>${t('Changer de regard.<br>Garder la mesure.','Change the lens.<br>Keep the measure.')}</h2><p>${t('Comparer des trajectoires, décomposer des montants, examiner une relation ou lire un coefficient : chaque question appelle sa représentation.','Compare paths, decompose amounts, examine a relationship or read a coefficient: each question calls for its own representation.')}</p><a href="${path('figures')}">${t('Ouvrir les lectures graphiques','Open the graphical readings')} ↗</a></div><a href="${path('figures',{figure:'gpr-vix-monthly'})}"><img src="/data-views/gpr-vix-monthly/${lang()}.svg" alt="${t('Nuage de points : indice GPR et moyenne mensuelle du VIX, sans régression.','Scatter plot: GPR index and monthly mean VIX, without a fitted regression.')}"></a></section><section class="panorama-future"><h2>${t('Éclairer les futurs possibles','Illuminating possible futures')}</h2><p>${t('Le panorama pose le contexte. Les dossiers de prospective examinent les hypothèses, les transmissions et leurs chiffrages. Chaque trajectoire doit être reliée à un calcul identifié, à ses conditions et à ses révisions.','The panorama establishes the context. Foresight dossiers examine assumptions, transmission and quantification. Each path must be linked to an identified calculation, its conditions and its revisions.')}</p><a href="${path('foresight')}">${t('Stratégie prospective quantifiée','Quantified strategic foresight')} ↗</a><a href="${path('data')}">${t('Toutes les séries, expositions et archives','All series, exposures and archives')} ↗</a></section></main>`;
}
function representationTable(v){
 const columns=Object.keys(v.table[0]||{}).filter(x=>!['label_fr','label_en'].includes(x));
 const labels={id:t('Identifiant','Identifier'),x:v.family==='A03'?t('Année','Year'):'GPR',y:t('Pays','Country'),value:t('Valeur','Value'),standard_error:t('Erreur-type rapportée','Reported standard error'),n:'N',group:t('Période','Period')};
 return `<div class="reading-table"><table><caption>${esc(tx(v.text).title)} · ${t('valeurs intégrales de la figure','complete figure values')}</caption><thead><tr>${columns.map(k=>`<th scope="col">${esc(labels[k]||k)}</th>`).join('')}</tr></thead><tbody>${v.table.map(r=>`<tr>${columns.map((k,i)=>`<${i===0?'th scope="row"':'td'}>${esc(k==='id'&&(r['label_'+lang()])?r['label_'+lang()]:r[k])}</${i===0?'th':'td'}>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function representationSourceURL(url){return url==='https://erickilama.com/data/#fsci'?'/archive/data/#fsci':url;}
function figureReading(v){
 if(!v.reading)return '';
 const reading=tx(v.reading);
 return `<section class="reading-explanation" aria-labelledby="figure-reading-title"><h3 id="figure-reading-title">${t('Comment lire ce graphique','How to read this chart')}</h3><p>${esc(reading.how_to_read)}</p><h3>${t('Ce qu’il montre','What it shows')}</h3><p>${esc(reading.what_it_shows)}</p></section>`;
}
function figures(views=C.representation_views||[],review=false){
 const v=views.find(x=>x.id===q.get('figure'))||(review?views.find(x=>x.family==='A10'):views.find(x=>x.id==='oil-aid-reported-coefficients'))||views[0];
 if(!v)return `<main id="main"><h1>${t('Données et résultats en figures','Data and results in figures')}</h1><p>${t('Aucune figure sélectionnée dans cette édition.','No figure selected in this edition.')}</p></main>`;
 const text=tx(v.text),status={observed:t('Données observées','Observed data'),estimated:t('Résultats estimés','Estimated results'),archive:t('Archive datée','Dated archive'),prototype:t('Prototype conservé','Retained prototype'),simulated:t('Simulation','Simulation')}[v.evidence];
 return `<main id="main" class="figure-readings"><header class="readings-opening"><p class="eyebrow">${t('La salle des données · lectures graphiques','The data room · graphical readings')}</p><h1>${review?t('Résultats calculés.<br>Avant leur diffusion.','Computed results.<br>Before circulation.'):t('Les résultats en figures','Findings in charts')}</h1><p>${t('Comparer les pays du G7, décomposer les coûts de diversification ou examiner les estimations du lien entre pétrole et aide.','Compare G7 economies, break down diversification costs or examine estimates of the relationship between oil and aid.')}</p></header>${review?`<aside class="review-boundary"><strong>${t('Revue interne · diffusion non autorisée','Internal review · circulation not authorised')}</strong><p>${t('Ces sorties sont reliées à leurs calculs et à leurs reçus natifs. Les étapes scientifiques et éditoriales encore ouvertes restent applicables. Elles sont exclues de la candidate publique.','These outputs are bound to their computations and native receipts. Pending scientific and editorial stages remain applicable. They are excluded from the public candidate.')}</p></aside>`:''}<div class="readings-workspace"><nav class="readings-picker" aria-label="${t('Choisir une lecture graphique','Choose a graphical reading')}">${views.map(x=>`<a href="${u({figure:x.id})}" ${x.id===v.id?'aria-current="page"':''}><span>${esc(tx(x.text).question)}</span><small>${esc(tx(x.text).title)}</small></a>`).join('')}<a href="${path('panorama')}">${t('Panorama économique','Economic panorama')} ↗</a><a href="${path('data')}">${t('Séries, expositions et archives','Series, exposures and archives')} ↗</a></nav><article class="reading-focus" id="reading-focus"><header><p class="eyebrow">${status} · ${esc(v.edition)}</p><h2>${esc(text.title)}</h2><p>${esc(text.question)}</p></header>${v.reading?`<p class="reading-takeaway"><strong>${t('À retenir','At a glance')}</strong> ${esc(tx(v.reading).takeaway)}</p>`:''}<figure><button class="chart-magnify" type="button" aria-controls="reading-image" aria-pressed="false">${t('Agrandir dans la page','Zoom in on this page')}</button><div class="reading-image" id="reading-image" role="region" tabindex="0" aria-label="${t('Graphique avec zoom et défilement horizontal','Chart with zoom and horizontal scrolling')}"><a href="${v.base}/${lang()}.svg" target="_blank" aria-label="${t('Agrandir la figure','Enlarge the figure')}"><img src="${v.base}/${lang()}.svg" alt="${esc(text.alt)}" width="1000" height="660"></a></div><figcaption>${esc(text.caption)}</figcaption></figure><nav class="reading-downloads"><a href="${v.base}/data.csv" download>CSV ↓</a><a href="${v.base}/${lang()}.svg">SVG ↗</a><a href="${v.base}/${lang()}.png" download>PNG ↓</a><a href="${v.base}/${lang()}.pdf">PDF ↓</a><a href="${u({figure:v.id})}">${t('Lien permanent vers cette figure','Permanent link to this figure')} ↗</a></nav>${figureReading(v)}<aside class="reading-limits"><h3>${t('Périmètre et interprétation','Scope and interpretation')}</h3><p>${esc(text.limits)}</p></aside><details class="reading-method"><summary>${t('Sources et méthode','Sources and method')}</summary><p>${esc(v.source_name)}</p>${v.source_urls.map((url,i)=>`<p><a href="${esc(representationSourceURL(url))}">${t('Consulter la source','Open source')} ${i+1} ↗</a></p>`).join('')}${v.reading?`<p>${esc(tx(v.reading).method_note)}</p>`:`<p>${esc(v.method.definition)}</p><p>${esc(v.method.missing_policy)}</p>`}</details><details class="reading-values"><summary>${t('Lire toutes les valeurs de la figure','Read every value in the figure')}</summary>${representationTable(v)}</details>${v.id==='oil-aid-reported-coefficients'?`<p class="reading-related"><a href="/research/publications/oil-aid-allocation/" hreflang="fr">${t('Lire la notice de l’article paru en 2020','Publication record of the 2020 article · French')} ↗</a> · ${t('Les coefficients présentés ici sont ceux du document de travail 2017-40.','The coefficients shown here are from working paper 2017-40.')}</p>`:''}</article></div></main>`;
}

function producerReview(){return figures(C.review_representation_views||[],true);}
