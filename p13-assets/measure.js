(() => {
 'use strict';
 const data=JSON.parse(document.getElementById('measure-datasets').textContent),lang=document.documentElement.lang;
 const main=document.querySelector('.measurement-workspace'),indicator=document.getElementById('source-indicator'),country=document.getElementById('source-country'),windowSelect=document.getElementById('source-window'),cursor=document.getElementById('observation-cursor');
 const fmt=new Intl.NumberFormat(lang,{maximumFractionDigits:2}),dates=new Intl.DateTimeFormat(lang,{month:'short',year:'numeric',day:'numeric',timeZone:'UTC'});
 let view=new URLSearchParams(location.search).get('view')==='table'?'table':'curve';
 let inspectedDate=new URLSearchParams(location.search).get('observation');
 function preserve(){const url=new URL(location.href);url.searchParams.set('view',view);if(inspectedDate)url.searchParams.set('observation',inspectedDate);else url.searchParams.delete('observation');history.replaceState(null,'',url);for(const a of document.querySelectorAll('.lang-switch a[hreflang]')){const target=new URL(a.getAttribute('href'),document.baseURI);target.searchParams.set('view',view);if(inspectedDate)target.searchParams.set('observation',inspectedDate);else target.searchParams.delete('observation');a.href=target.href;}}
 function setView(next){view=next;main.dataset.view=view;for(const b of document.querySelectorAll('[data-measure-view]'))b.setAttribute('aria-pressed',String(b.dataset.measureView===view));preserve();}
 function series(){return data[indicator.value]?.countries[country.value];}
 function inspect(){
  const s=series();if(!s||country.disabled)return;
  const i=Math.max(0,Math.min(s.values.length-1,Number(cursor.value)));inspectedDate=s.dates[i];document.getElementById('inspection-value').textContent=fmt.format(s.values[i]);document.getElementById('inspection-date').textContent=dates.format(new Date(s.dates[i]));cursor.setAttribute('aria-valuetext',dates.format(new Date(s.dates[i]))+' · '+fmt.format(s.values[i]));preserve();
  const svg=document.querySelector('#source-chart svg'),path=svg?.querySelector('path');if(!path)return;
  svg.querySelector('[data-inspection-marker]')?.remove();
  const points=[...path.getAttribute('d').matchAll(/[ML]([\d.]+),([\d.]+)/g)].map(m=>[+m[1],+m[2]]),start=s.values.length-points.length,point=points[i-start];if(!point)return;
  const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('data-inspection-marker','');g.setAttribute('aria-hidden','true');
  const circle=document.createElementNS(g.namespaceURI,'circle');for(const [k,v]of Object.entries({cx:point[0],cy:point[1],r:5,fill:'#D26733',stroke:'#F3F7F8','stroke-width':2}))circle.setAttribute(k,v);g.append(circle);svg.append(g);
 }
 function sync(){country.closest('label').hidden=Object.keys(data[indicator.value]?.countries||{}).length===1;const s=series();cursor.disabled=!s||country.disabled||s.values.length<2;if(!s||country.disabled){document.getElementById('inspection-value').textContent='—';document.getElementById('inspection-date').textContent='';return;}let n=s.values.length,start=windowSelect.value==='all'?0:Math.max(0,n-Number(windowSelect.value)),preferred=s.dates.indexOf(inspectedDate);cursor.min=String(start);cursor.max=String(n-1);cursor.value=String(preferred>=start?preferred:n-1);inspect();preserve();}
 cursor.addEventListener('input',inspect);
 for(const b of document.querySelectorAll('[data-measure-view]'))b.addEventListener('click',()=>setView(b.dataset.measureView));
 for(const e of [indicator,country])e.addEventListener('change',()=>{inspectedDate=null;sync();});
 windowSelect.addEventListener('change',sync);
 for(const b of document.querySelectorAll('[data-source-choice]'))b.addEventListener('click',()=>{inspectedDate=null;sync();});
 new MutationObserver(sync).observe(document.getElementById('source-table'),{childList:true});
 setView(view);sync();
})();
