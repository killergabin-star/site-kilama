/* Operates only on the published entries already present in the HTML. */
(() => {
  'use strict';
  const main = document.querySelector('.industrial-reading');
  if (!main) return;
  const en = main.dataset.language === 'en';
  const sections = Array.from(main.querySelectorAll('[data-indicator]'));
  function readState(form) {
    return {sector: form.elements.sector.value, territory: form.elements.territory?.value || 'all', view: form.elements.view.value};
  }
  function syncLanguageLinks() {
    document.querySelectorAll('[data-language-link][hreflang]').forEach(link => {
      const url = new URL(link.href, location.origin);
      if (url.origin !== location.origin || !/^\/(en\/)?industries\/$/.test(url.pathname)) return;
      url.search = location.search; url.hash = location.hash; link.href = url;
    });
  }
  function sync(section, state, writeURL) {
    const form = section.querySelector('form');
    for (const key of ['sector', 'territory', 'view']) {
      const select = form.elements[key];
      if (select) select.value = Array.from(select.options).some(o => o.value === state[key]) ? state[key] : (key === 'view' ? 'comparison' : 'all');
    }
    state = readState(form);
    let visible = 0;
    section.querySelectorAll('.i-bar-row, tbody tr').forEach(row => {
      const match = (state.sector === 'all' || state.sector === row.dataset.sector) && (state.territory === 'all' || state.territory === row.dataset.territory);
      row.hidden = !match;
      if (match && row.classList.contains('i-bar-row')) visible++;
      if (row.matches('button')) row.setAttribute('aria-pressed', 'false');
    });
    section.querySelector('[data-comparison-view]').hidden = state.view === 'table';
    section.querySelector('[data-table-view]').hidden = state.view !== 'table';
    section.querySelector('[data-selection-panel]').hidden = true;
    section.querySelector('[role="status"]').textContent = visible ? '' : en ? 'No published entry for this sector and territory. Missing does not mean zero.' : 'Aucune ligne publiée pour ce secteur et ce territoire. Une absence ne signifie pas zéro.';
    if (writeURL) {
      const url = new URL(location.href);
      url.searchParams.set('indicator', section.dataset.indicator);
      for (const key of ['sector','territory','view']) {
        if (state[key] === 'all' || state[key] === 'comparison') url.searchParams.delete(key);
        else url.searchParams.set(key, state[key]);
      }
      url.hash = section.id;
      history.replaceState(null, '', url);
      syncLanguageLinks();
    }
  }
  function restore() {
    const params = new URLSearchParams(location.search);
    sections.forEach(section => {
      const active = params.get('indicator') === section.dataset.indicator;
      sync(section, {sector: active ? params.get('sector') || 'all' : 'all', territory: active ? params.get('territory') || 'all' : 'all', view: active ? params.get('view') || 'comparison' : 'comparison'}, false);
    });
    syncLanguageLinks();
  }
  for (const section of sections) {
    const form = section.querySelector('form');
    // Repeated country-sector entries must not create duplicate sector choices.
    const seen = new Set();
    Array.from(form.elements.sector.options).forEach(option => {if (seen.has(option.value)) option.remove(); else seen.add(option.value);});
    form.addEventListener('submit', event => event.preventDefault());
    form.addEventListener('change', () => sync(section, readState(form), true));
    form.addEventListener('reset', event => {event.preventDefault(); sync(section, {sector:'all',territory:'all',view:'comparison'}, true);});
    section.addEventListener('click', event => {
      const row = event.target.closest('.i-bar-row');
      if (!row) return;
      section.querySelectorAll('.i-bar-row').forEach(r => r.setAttribute('aria-pressed', String(r === row)));
      const panel = section.querySelector('[data-selection-panel]');
      panel.querySelector('[data-selection-label]').textContent = Array.from(row.querySelector('.i-bar-label').children).map(el => el.innerText.replace(/\s+/g, ' ').trim()).join(' · ');
      panel.hidden = false;
    });
  }
  restore();
  main.classList.add('i-enhanced');
  addEventListener('popstate', restore);
  addEventListener('hashchange', syncLanguageLinks);
})();
