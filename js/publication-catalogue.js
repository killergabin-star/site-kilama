/* Server-rendered pages stay readable without JavaScript. The complete index
   is fetched only for a search; at most one page of cards enters the DOM. */
(() => {
  'use strict';
  const form = document.getElementById('publication-search');
  if (!form) return;
  const grid = document.getElementById('pub-results-grid');
  const pager = document.getElementById('pub-pagination');
  const status = document.getElementById('pub-results');
  const empty = document.getElementById('pub-empty');
  const controls = ['q', 'dossier', 'format', 'theme'];
  const size = 12;
  const en = form.dataset.language === 'en';
  const words = en ? {search:'Searching…',newer:'← Newer',older:'Older →',results:'Search results',failure:'Search is temporarily unavailable. Browse the analyses below.'} : {search:'Recherche…',newer:'← Plus récentes',older:'Plus anciennes →',results:'Résultats de la recherche',failure:'La recherche est momentanément indisponible. Vous pouvez parcourir les analyses ci-dessous.'};
  const normalize = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  let pending, generation = 0, timer;
  function restore() {
    const params = new URLSearchParams(location.search);
    controls.forEach(key => {
      const control = form.elements[key], value = params.get(key) || (key === 'q' ? '' : 'all');
      control.value = key === 'q' || Array.from(control.options).some(x => x.value === value) ? value : 'all';
    });
    return Math.max(1, Number.parseInt(params.get('page'), 10) || Number.parseInt(form.dataset.page, 10) || 1);
  }
  function readIndex() {
    if (!pending) pending = fetch(form.dataset.index).then(response => {
      if (!response.ok) throw new Error('index unavailable');
      return response.json();
    }).then(data => {
      if (data.version !== 1 || !Array.isArray(data.items) || !Array.isArray(data.dossiers)) throw new Error('invalid index');
      return { ...data, items: data.items.map(item => ({ ...item, normalized: normalize(item.search) })) };
    }).catch(error => { pending = null; throw error; });
    return pending;
  }
  function targetURL(page) {
    const url = new URL(form.dataset.base, location.origin);
    controls.forEach(key => {
      const value = form.elements[key].value.trim();
      if (value && value !== 'all') url.searchParams.set(key, value);
    });
    if (page > 1) url.searchParams.set('page', page);
    url.hash = 'catalogue';
    return url;
  }
  function syncLanguageLinks(page) {
    const current = targetURL(page);
    document.querySelectorAll('.lang-switch a[hreflang]').forEach(link => {
      const target = new URL(link.href, location.origin);
      if (target.origin !== location.origin || !/^\/(en\/)?policy\/(catalogue\/)?(page\/\d+\/)?$/.test(target.pathname)) return;
      target.pathname = (link.hreflang === 'en' ? '/en' : '') + current.pathname.replace(/^\/en(?=\/)/, '');
      target.search = current.search;
      target.hash = current.hash;
      link.href = target;
    });
  }
  async function update(requestedPage = 1, writeURL = true, focus = false) {
    const ownGeneration = ++generation;
    status.textContent = words.search;
    try {
      const data = await readIndex();
      if (ownGeneration !== generation) return;
      const terms = normalize(form.elements.q.value.trim()).split(/\s+/).filter(Boolean);
      const dossier = data.dossiers.find(x => x.id === form.elements.dossier.value);
      const matches = data.items.filter(item =>
        (!dossier || Object.hasOwn(item.strands || {}, dossier.id) || dossier.themes.includes(item.theme) || (dossier.featured || []).some(path => path.replace(/\/$/, "") === item.url.replace(/^\/en(?=\/)/, "").replace(/\/$/, ""))) &&
        (form.elements.format.value === 'all' || form.elements.format.value === item.type) &&
        (form.elements.theme.value === 'all' || form.elements.theme.value === item.theme) &&
        terms.every(term => item.normalized.includes(term)));
      const page = Math.min(requestedPage, Math.max(1, Math.ceil(matches.length / size)));
      // HTML comes from the same Hugo card partial as the server-rendered page.
      grid.innerHTML = matches.slice((page - 1) * size, page * size).map(x => x.html).join('');
      empty.hidden = matches.length !== 0;
      pager.replaceChildren();
      const add = (n, label) => {
        const a = document.createElement('a');
        a.href = targetURL(n); a.dataset.cataloguePage = n; a.textContent = label;
        pager.append(a);
      };
      if (page > 1) add(page - 1, words.newer);
      if (page * size < matches.length) add(page + 1, words.older);
      status.textContent = !matches.length ? '' : page > 1 ? `Page ${page}` : controls.some(k => form.elements[k].value && form.elements[k].value !== 'all') ? words.results : '';
      if (writeURL) { history.replaceState(null, '', targetURL(page)); lastSearch = location.search; }
      syncLanguageLinks(page);
      if (focus) grid.focus();
    } catch (_) {
      if (ownGeneration === generation) status.textContent = words.failure;
    }
  }
  form.addEventListener('submit', event => { event.preventDefault(); clearTimeout(timer); update(); });
  form.addEventListener('input', () => { clearTimeout(timer); ++generation; timer = setTimeout(() => update(), 120); });
  form.addEventListener('change', () => { clearTimeout(timer); update(); });
  form.addEventListener('reset', event => {
    event.preventDefault(); clearTimeout(timer);
    controls.forEach(key => { form.elements[key].value = key === 'q' ? '' : 'all'; });
    update();
  });
  pager.addEventListener('click', event => {
    const a = event.target.closest('[data-catalogue-page]');
    if (!a || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); update(Number(a.dataset.cataloguePage), true, true);
  });
  let lastSearch = location.search;
  window.addEventListener('popstate', () => { if (location.search !== lastSearch) { lastSearch = location.search; update(restore(), false); } });
  const initialPage = restore();
  syncLanguageLinks(initialPage);
  if (location.search) update(initialPage, false);
})();
