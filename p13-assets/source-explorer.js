/* Observations only. No synthetic fallback, interpolation or date alignment across countries. */
(() => {
  'use strict';
  const input = document.getElementById('source-indicator');
  if (!input) return;
  const country = document.getElementById('source-country');
  const status = document.getElementById('source-status');
  const download = document.getElementById('source-download');
  const raw = document.getElementById('source-raw');
  const labels = JSON.parse(document.getElementById('source-explorer-labels').textContent);
  const descriptions = labels.indicators;
  // Optional P11 room cartouche: source facts only. The canonical explorer works without it.
  const room = document.querySelector('[data-room-labels]');
  const roomLabels = room ? JSON.parse(room.dataset.roomLabels) : null;
  const readout = room?.querySelector('.instrument-readout');
  const chartWindow = document.getElementById('source-window');
  const choices = [...document.querySelectorAll('[data-source-choice]')];
  function syncChoices() {
    for (const button of choices) button.setAttribute('aria-pressed', String(button.dataset.sourceChoice === input.value));
  }

  const sourceRoot = new URL('.', new URL(raw.getAttribute('href'), document.baseURI));
  const text = (key, values = {}) => labels[key].replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? ''));
  const dateFormat = new Intl.DateTimeFormat(labels.locale, {day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'});
  const dateText = value => /^\d{4}-\d{2}-\d{2}$/.test(value || '') && Number.isFinite(Date.parse(value)) ? dateFormat.format(new Date(value)) : labels.unknown_date;
  const initialParams = new URLSearchParams(location.search);
  if (Object.hasOwn(descriptions, initialParams.get('indicator'))) input.value = initialParams.get('indicator');
  let preferredCountry = initialParams.get('series');
  if (chartWindow && ['all', '12', '60'].includes(initialParams.get('window'))) chartWindow.value = initialParams.get('window');
  let dataset = null, downloadURL = null, request = 0;
  const escapeCSV = value => '"' + String(value).replace(/"/g, '""') + '"';
  const fmt = value => new Intl.NumberFormat(labels.locale, {maximumFractionDigits: 2}).format(value);
  function clear() {
    dataset = null; country.replaceChildren(); country.disabled = true;
    if (readout) readout.hidden = true;
    if (chartWindow) chartWindow.disabled = true;
    syncChoices();
    document.getElementById('source-chart').replaceChildren();
    document.getElementById('source-table').replaceChildren();
    document.getElementById('source-provenance').textContent = '';
    document.getElementById('source-limits').textContent = '';
    download.hidden = true;
    if (downloadURL) { URL.revokeObjectURL(downloadURL); downloadURL = null; }
  }
  function validSeries(series) {
    return series && Array.isArray(series.dates) && Array.isArray(series.values) && series.dates.length > 0 &&
      series.dates.length === series.values.length && series.values.every(v => typeof v === 'number' && Number.isFinite(v)) &&
      series.dates.every((date, i, dates) => typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0,10) === date && (i === 0 || date > dates[i-1]));
  }
  async function load() {
    const id = input.value, token = ++request;
    clear(); status.textContent = labels.loading;
    document.getElementById('source-title').textContent = descriptions[id][0];
    raw.href = new URL(id + '.json', sourceRoot).href;
    try {
      const version = document.querySelector('[data-source-version]')?.dataset.sourceVersion;
      if (version) { const url = new URL(raw.href); url.searchParams.set('v', version); raw.href = url.href; }
      const response = await fetch(raw.href, {cache: 'no-cache'});
      if (!response.ok) throw new Error('Source indisponible');
      const json = await response.json();
      if (token !== request) return;
      if (!json.meta || typeof json.meta.source !== 'string' || typeof json.meta.unit !== 'string' || !json.countries) throw new Error('Métadonnées manquantes');
      const entries = Object.entries(json.countries);
      if (!entries.length || entries.some(([_, series]) => !validSeries(series))) throw new Error('Série invalide');
      dataset = json;
      for (const [name] of entries) { const option = document.createElement('option'); option.value = name; option.textContent = labels.countries[name] || name; country.append(option); }
      if (preferredCountry && Object.hasOwn(json.countries, preferredCountry)) country.value = preferredCountry;
      preferredCountry = null;
      country.disabled = false; render();
    } catch (_) {
      if (token !== request) return;
      clear(); status.textContent = labels.failure;
    }
  }
  function svgElement(name, attrs = {}, text) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function render() {
    if (!dataset) return;
    const id = input.value, name = country.value, series = dataset.countries[name], n = series.values.length;
    // Keep the selected observation series when the reader switches language or shares this URL.
    const current = new URL(location.href);
    current.searchParams.set('indicator', id); current.searchParams.set('series', name);
    if (chartWindow) { chartWindow.disabled = false; current.searchParams.set('window', chartWindow.value); }
    if (current.href !== location.href) history.replaceState(null, '', current);
    for (const link of document.querySelectorAll('.lang-switch a[hreflang]')) {
      const target = new URL(link.getAttribute('href'), document.baseURI);
      target.searchParams.set('indicator', id); target.searchParams.set('series', name);
      if (chartWindow) target.searchParams.set('window', chartWindow.value);
      link.href = target.href;
    }
    const unit = labels.units[dataset.meta.unit] || dataset.meta.unit, last = n - 1;
    const displayName = labels.countries[name] || name;
    if (readout) {
      // Preserve each series' own coverage: no synthetic cross-country date alignment.
      document.getElementById('room-value').textContent = fmt(series.values[last]);
      document.getElementById('room-date').textContent = dateText(series.dates[last]) + ' · ' + displayName;
      document.getElementById('room-unit').textContent = unit;
      document.getElementById('room-period').textContent = dateText(series.dates[0]) + (n > 1 ? ' — ' + dateText(series.dates[last]) : '');
      document.getElementById('room-frequency').textContent = roomLabels[dataset.meta.frequency] || dataset.meta.frequency || '—';
      document.getElementById('room-updated').textContent = dateText(dataset.meta.last_update);
      readout.hidden = false;
    }

    status.textContent = text('status', {name: displayName, n, observations: labels[n === 1 ? 'observation_one' : 'observation_many'], date: dateText(series.dates[last]), value: fmt(series.values[last]), unit});
    const provenance = document.getElementById('source-provenance');
    provenance.textContent = text('provenance', {source: dataset.meta.source, date: dateText(dataset.meta.last_update)});
    if (dataset.meta.source_url) {
      try {
        const url = new URL(dataset.meta.source_url);
        if (url.protocol === 'https:' || url.protocol === 'http:') {
          const link = document.createElement('a'); link.href = url.href; link.textContent = labels.source_link;
          provenance.append(' ', link);
        }
      } catch (_) { /* A source label remains visible even if its URL is invalid. */ }
    }
    document.getElementById('source-limits').textContent = descriptions[id][1] + ' ' + labels.precision;
    const host = document.getElementById('source-chart'); host.replaceChildren();
    if (n === 1) {
      const note = document.createElement('p'); note.className = 'source-chart-empty';
      note.textContent = text('single', {value: fmt(series.values[0]), unit, date: dateText(series.dates[0])}); host.append(note);
    } else {
      const count = chartWindow && ['12', '60'].includes(chartWindow.value) ? Number(chartWindow.value) : n;
      drawSeries({dates: series.dates.slice(-count), values: series.values.slice(-count)}, displayName, unit, descriptions[id][0], host);
    }
    const table = document.createElement('table'), caption = document.createElement('caption'); caption.textContent = `${displayName} · ${unit}`; table.append(caption);
    const thead = document.createElement('thead'), head = document.createElement('tr');
    for (const title of [labels.date, labels.value]) { const th = document.createElement('th'); th.scope = 'col'; th.textContent = title; head.append(th); }
    thead.append(head);table.append(thead);
    const tbody = document.createElement('tbody');
    series.dates.forEach((date,i)=>{const row=document.createElement('tr');for(const text of [date,fmt(series.values[i])]){const td=document.createElement('td');td.textContent=text;row.append(td);}tbody.append(row);});
    table.append(tbody);document.getElementById('source-table').replaceChildren(table);
    if(downloadURL) URL.revokeObjectURL(downloadURL);
    const rows=[['series','date','value','unit','source','file_updated'],...series.dates.map((date,i)=>[name,date,series.values[i],dataset.meta.unit,dataset.meta.source,dataset.meta.last_update||''])];
    downloadURL=URL.createObjectURL(new Blob([rows.map(row=>row.map(escapeCSV).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
    download.href=downloadURL;download.download=id+'-'+name+'.csv';download.hidden=false;
  }

  function drawSeries(series, displayName, unit, title, host) {
    const n = series.values.length, last = n - 1;
      // Reflow for narrow viewports; font stays readable instead of shrinking a desktop SVG.
      const mobile = host.clientWidth < 600, w = Math.max(240, Math.round(host.clientWidth)), h = mobile ? 290 : 360;
      const left = 56, right = 18, top = 42, bottom = 46;
      const times = series.dates.map(date => Date.parse(date));
      const min = Math.min(...series.values), max = Math.max(...series.values);
      // Round axis steps, not observations: readable reference values in either locale.
      const span = max - min || Math.max(Math.abs(min) * .2, 1);
      const roughStep = span / 4, magnitude = 10 ** Math.floor(Math.log10(roughStep));
      const step = [1, 2, 2.5, 5, 10].find(v => v * magnitude >= roughStep) * magnitude;
      const low = Math.floor((max === min ? min - span / 2 : min) / step) * step;
      const high = Math.ceil((max === min ? max + span / 2 : max) / step) * step;
      const tickCount = Math.round((high - low) / step);
      const x = value => left + (value - times[0]) / (times[last] - times[0]) * (w - left - right);
      const y = value => h - bottom - (value - low) / (high - low) * (h - top - bottom);
      const svg = svgElement('svg', {viewBox: `0 0 ${w} ${h}`, role: 'img', 'aria-labelledby': 'series-title series-desc'});
      svg.append(svgElement('title', {id: 'series-title'}, `${title} — ${displayName}`));
      svg.append(svgElement('desc', {id: 'series-desc'}, text('chart_desc', {n, first: dateText(series.dates[0]), last: dateText(series.dates[last])})));
      svg.append(svgElement('text', {x: 0, y: 18, fill: 'currentColor', 'font-size': 13, 'font-family': 'var(--font-ui)'}, unit));
      for (let i = 0; i <= tickCount; i++) {
        const value = low + step * i;
        svg.append(svgElement('line', {x1:left,x2:w-right,y1:y(value),y2:y(value),stroke:'currentColor','stroke-opacity':'.15'}));
        svg.append(svgElement('text', {x:left-10,y:y(value)+4,'text-anchor':'end',fill:'currentColor','font-size':12,'font-family':'var(--font-ui)'}, fmt(value)));
      }
      const positions = mobile ? [0,last] : [0,Math.floor(last/3),Math.floor(2*last/3),last];
      for (const i of [...new Set(positions)]) svg.append(svgElement('text', {x:x(times[i]),y:h-16,'text-anchor':i===0?'start':i===last?'end':'middle',fill:'currentColor','font-size':12,'font-family':'var(--font-ui)'},series.dates[i].slice(0,7)));
      svg.append(svgElement('path', {d: series.values.map((v,i)=>(i?'L':'M')+x(times[i]).toFixed(2)+','+y(v).toFixed(2)).join(' '),fill:'none',stroke:'var(--brand-primary)','stroke-width':2.4,'stroke-linejoin':'round'}));
      svg.append(svgElement('circle',{cx:x(times[last]),cy:y(series.values[last]),r:4,fill:'var(--brand-primary)'}));
      host.append(svg);
  }
  input.addEventListener('change',load);country.addEventListener('change',render);
  if (chartWindow) chartWindow.addEventListener('change', render);
  for (const button of choices) button.addEventListener('click', () => { if (button.dataset.sourceChoice !== input.value) { input.value = button.dataset.sourceChoice; load(); } });
  let width = 0; new ResizeObserver(entries=>{const next=entries[0].contentRect.width;if(next!==width){width=next;render();}}).observe(document.getElementById('source-chart'));
  load();
})();
