/* BNEF-compatible plotting over existing observations. The palette is supplied by
   the canonical engine manifest. No normalisation, simulation or interpolation. */
export function measureFigure(item, rows, {lang='fr', palette, instance='figure',width=600}={}) {
  if(!rows.length) throw new Error('A figure requires at least one observation');
  if(!Array.isArray(palette)||palette.length<1)throw new Error('Canonical palette missing');
  const en=lang==='en';
  const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const title=Array.isArray(item.title)?item.title[en?1:0]:item.title[lang];
  const note=Array.isArray(item.note)?item.note[en?1:0]:item.note[lang];
  const num=v=>new Intl.NumberFormat(en?'en-GB':'fr-FR',{maximumFractionDigits:4}).format(v);
  const date=d=>new Date(d+'T00:00:00Z').toLocaleDateString(en?'en-GB':'fr-FR',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  const names=[...new Set(rows.map(x=>x.series))],allNames=[...new Set(item.rows.map(x=>x.series))],dates=[...new Set(rows.map(x=>x.date))].sort();
  const color=name=>palette[allNames.indexOf(name)%palette.length];
  const w=Math.max(180,Math.round(width)),h=w<380?220:235,l=10,r=48,t=18,b=36;
  const axisDate=d=>new Date(d+'T00:00:00Z').toLocaleDateString(en?'en-GB':'fr-FR',w<380?{month:'short',year:'numeric',timeZone:'UTC'}:{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  let lo=Math.min(...rows.map(x=>x.value)),hi=Math.max(...rows.map(x=>x.value)),range=hi-lo||Math.abs(hi)*.2||1;
  lo-=range*.08;hi+=range*.08;if(['gpr-index','oda'].includes(item.id))lo=0;
  const rough=(hi-lo)/4,power=10**Math.floor(Math.log10(rough)),fraction=rough/power;
  const step=(fraction<=1?1:fraction<=2?2:fraction<=2.5?2.5:fraction<=5?5:10)*power;
  lo=Math.floor(lo/step)*step;hi=Math.ceil(hi/step)*step;
  const first=Date.parse(dates[0]),last=Date.parse(dates.at(-1));
  const x=d=>first===last?w/2:l+(Date.parse(d)-first)/(last-first)*(w-l-r),y=v=>h-b-(v-lo)/(hi-lo)*(h-t-b);
  const id=instance+'-'+item.id;
  let svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="${id}-title ${id}-desc"><title id="${id}-title">${esc(title)}</title><desc id="${id}-desc">${esc(note)} ${en?'All values are available in the table.':'Toutes les valeurs sont accessibles dans le tableau.'}</desc><rect width="${w}" height="${h}" fill="white"/>`;
  for(let v=lo;v<=hi+step*.001;v+=step)svg+=`<line x1="${l}" x2="${w-r}" y1="${y(v)}" y2="${y(v)}" stroke="#dce3e8"/><text x="${w-r+10}" y="${y(v)+5}">${esc(num(v))}</text>`;
  for(const name of names){
    const subset=rows.filter(x=>x.series===name).sort((a,b)=>a.date.localeCompare(b.date));
    if(subset.length>1)svg+=`<path d="${subset.map((d,j)=>(j?'L':'M')+x(d.date).toFixed(2)+','+y(d.value).toFixed(2)).join(' ')}" fill="none" stroke="${color(name)}" stroke-width="2.5" stroke-linejoin="round"/>`;
    if(subset.length===1)svg+=`<circle cx="${x(subset[0].date)}" cy="${y(subset[0].value)}" r="4.5" fill="${color(name)}"/>`;
  }
  for(const [i,d]of [...new Set([dates[0],dates.at(-1)])].entries())svg+=`<text x="${x(d)}" y="${h-8}" text-anchor="${dates.length===1?'middle':i?'end':'start'}">${['g7-growth','oda'].includes(item.id)?d.slice(0,4):axisDate(d)}</text>`;
  return svg+'</svg>';
}

// Size the coordinate system to its actual card. Keeping a 600-unit SVG in a
// 240-pixel card would shrink 14-pixel labels below readable size.
export function observeMeasureFigures(root, resolve, options) {
  const nodes=[...root.querySelectorAll('.measure-plot, .context-plot')], widths=new WeakMap();
  const draw=node=>{
    const width=Math.round(node.getBoundingClientRect().width);
    if(width<1||widths.get(node)===width)return;
    widths.set(node,width);
    const {item,rows}=resolve(node);
    node.innerHTML=measureFigure(item,rows,{...options,width});
  };
  nodes.forEach(draw);
  if(typeof ResizeObserver==='function') {
    const observer=new ResizeObserver(entries=>entries.forEach(entry=>draw(entry.target)));
    nodes.forEach(node=>observer.observe(node));
    return ()=>observer.disconnect();
  }
  const resize=()=>nodes.forEach(draw);window.addEventListener('resize',resize);
  return ()=>window.removeEventListener('resize',resize);
}
