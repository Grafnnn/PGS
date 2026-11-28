/* Реестр замечаний и коллизий. Состояние сохраняется в адресе, включая прежние #id, #sec и #el. */
'use strict';
(() => {
  const S = window.AtlasShell;
  const { make, fmt } = S;
  const isCollision = row => row.category === 'Коллизия';
  const url = new URL(location.href);
  const incomingId = new URLSearchParams(url.hash.slice(1)).get('id');
  // Плашка «К замечанию» в модели возвращает по прежнему адресу без mode.
  if (!url.searchParams.has('mode') && incomingId
    && window.ATLAS_PD_REMARKS?.items?.some(row => row.id === incomingId)
    && !window.ATLAS_REMARKS?.items?.some(row => row.id === incomingId)) {
    url.searchParams.set('mode', 'remarks');
    history.replaceState(history.state, '', url.href);
  }
  const collisions = url.searchParams.get('mode') !== 'remarks';
  const data = collisions ? window.ATLAS_REMARKS : window.ATLAS_PD_REMARKS;
  const { edition = {}, items = [] } = data || {};
  const records = collisions ? items.filter(isCollision) : items;
  const heading = collisions ? 'Коллизии' : 'Замечания к проектной документации';
  const pageTitle = heading + ' · 3D Атлас';
  const wide = matchMedia('(min-width: 851px)');
  const byId = new Map(records.map(row => [row.id, row]));
  const keys = ['id', 'sec', 'pri', 'cat', 'st', 'q', 'el'];
  const get = id => document.getElementById(id);
  const rows = get('rows'), detail = get('detail'), query = get('q'), shown = get('shown');
  const secChips = get('secChips'), priChips = get('priChips'), sectionSelect = get('section'), kindSelect = get('cat'), statusSelect = get('status');
  const pairs = row => row.collision?.pairs || [];
  const section = row => row.section_code || row.section || '';
  const kindsById = new Map(records.map(row => [row.id, collisions ? (row.what || '').split('. ', 1)[0] : row.category]));
  const kind = row => kindsById.get(row.id);
  const sectionLabels = new Map((window.ATLAS_PROJECT?.search?.rd_sections || []).map(item => [item.code, item.label]));
  const sectionOrder = Object.entries(edition.section_labels || {});
  for (const [code, label] of sectionOrder) sectionLabels.set(code, label);
  const sectionLabel = code => sectionLabels.get(code) || code;
  const sources = row => {
    const entries = (row.sheet_links || []).map(({ href, title, sheet }) => ({ href, label: title || (sheet ? 'Лист ' + sheet : 'PDF альбома') }));
    if (!entries.length) entries.push(...(row.source_refs || []).map(({ url, title }) => ({ href: url, label: title || 'Чертёж' })));
    if (!entries.length && row.album_pdf) entries.push({ href: row.album_pdf, label: 'PDF альбома ' + (row.album || '') });
    return [...new Map(entries.filter(entry => entry.href).map(entry => [entry.href, {
      ...entry,
      href: /^library\.html#/.test(entry.href) ? entry.href + '&from=' + encodeURIComponent(row.id) : entry.href,
      blank: /\.pdf(?:#|\?|$)/i.test(entry.href),
    }])).values()];
  };
  const sheets = new Map(records.map(row => [row.id, sources(row)]));
  const sheetLabel = row => row.sheet || sheets.get(row.id).map(sheet => sheet.label).join(' · ');
  const elementIds = new Map(records.map(row => [row.id, new Set([
    ...(row.building_links || []).map(link => link.id),
    ...pairs(row).flatMap(pair => [pair?.a, pair?.b]),
  ].filter(Boolean))]));
  const sortedValues = prop => [...new Set(records.map(prop).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ru'));
  const availableSections = sortedValues(section);
  const sections = [...new Set([
    ...sectionOrder.map(([code]) => code).filter(code => availableSections.includes(code)),
    ...availableSections,
  ])];
  const levels = ['Высокая', 'Средняя', 'Низкая'];
  const kinds = sortedValues(kind);
  const statuses = sortedValues(row => row.status);
  const normalize = text => String(text ?? '').toLowerCase().replace(/ё/g, 'е').replace(/[‐‑–—−]/g, '-');
  const search = new Map(records.map(row => [row.id, normalize([
    row.id, row.prev_id, row.title, row.what, row.printed, row.should, row.todo, section(row), row.category,
    sheetLabel(row), ...(row.sheets || []), ...(row.packages || []),
    ...(row.building_links || []).map(link => link.name), ...elementIds.get(row.id),
  ].join(' '))]));
  let state = read(), focusDetail = false, returnTo = '', scrollYBeforeDetail = 0, timer = 0;
  let filteredRows = [], previousIds = [], selectedId = '';

  function read() {
    const hash = new URLSearchParams(location.hash.slice(1));
    if (collisions && hash.get('cat') === 'Коллизия') hash.delete('cat');
    return Object.fromEntries(keys.map(key => [key, hash.get(key) || '']));
  }
  function set(patch, push = true) {
    Object.assign(state, patch);
    const hash = new URLSearchParams(keys.filter(key => state[key]).map(key => [key, state[key]]));
    const next = location.pathname + location.search + (hash.size ? '#' + hash : '');
    if (next !== location.pathname + location.search + location.hash) history[push ? 'pushState' : 'replaceState'](null, '', next);
    render();
  }
  function restore() {
    clearTimeout(timer);
    state = read();
    query.value = state.q;
    render();
  }
  window.addEventListener('popstate', restore);
  window.addEventListener('hashchange', restore);

  function matches(row, words, skip) {
    return (skip === 'sec' || !state.sec || section(row) === state.sec)
      && (skip === 'pri' || !state.pri || row.significance === state.pri)
      && (skip === 'cat' || !state.cat || kind(row) === state.cat)
      && (skip === 'st' || !state.st || row.status === state.st)
      && (!state.el || elementIds.get(row.id).has(state.el))
      && words.every(word => search.get(row.id).includes(word));
  }

  get('registry-title').textContent = heading;
  get(collisions ? 'clashes-view' : 'remarks-view').setAttribute('aria-current', 'page');
  document.body.classList.add(collisions ? 'clash-register' : 'pd-register');
  if (collisions) {
    get('registry-column').textContent = 'Коллизия';
    rows.parentElement.setAttribute('aria-label', 'Список коллизий');
    detail.setAttribute('aria-label', 'Карточка коллизии');
    query.setAttribute('aria-label', 'Поиск по коллизиям');
    query.placeholder = 'Номер, лист, марка, текст';
    kindSelect.setAttribute('aria-label', 'Вид коллизии');
  }
  const counted = S.plural(records.length, ...(collisions ? ['коллизия', 'коллизии', 'коллизий'] : ['замечание', 'замечания', 'замечаний']));
  get('edition').textContent = fmt(records.length) + ' ' + counted + (collisions ? ' для проверки по чертежам' : '');

  const fileLinks = [];
  const actions = document.querySelector('.page-actions');
  if (collisions) {
    const csv = get('file_csv');
    csv.href = 'project/Пересечения_модели.csv';
    csv.hidden = false;
  }
  for (const type of ['xlsx', 'pdf', 'appendix1']) {
    const anchor = get('file_' + type), file = edition.files?.[type];
    if (!file) { anchor.remove(); continue; }
    anchor.href = (edition.files.dir || 'rd_remarks_final') + '/' + file;
    anchor.hidden = false;
    fileLinks.push({ href: anchor.getAttribute('href'), label: anchor.textContent.trim(), blank: anchor.target === '_blank' });
  }
  if (fileLinks.length) {
    const download = make('button', { type: 'button', class: 'pbtn phone-only dl-btn' }, 'Скачать');
    S.popover(download, fileLinks);
    actions.append(download);
  }
  const mapped = records.filter(row => elementIds.get(row.id).size).length;
  if (collisions && mapped) {
    const model = make('a', { class: 'pbtn pbtn--outline', id: 'toIssues', href: 'index.html#issues=1' }, 'На модели · ' + fmt(mapped) + ' из ' + fmt(records.length));
    model.insertAdjacentHTML('afterbegin', S.icon('model', 'icon--16'));
    actions.prepend(model);
  }

  const more = get('filtersMore');
  kindSelect.parentElement.hidden = kinds.length < 2;
  statusSelect.parentElement.hidden = !statuses.length;
  let filterToggle;
  if (kindSelect.parentElement.hidden && statusSelect.parentElement.hidden) more.hidden = true;
  else {
    filterToggle = make('button', { type: 'button', class: 'pbtn phone-only filters-btn', 'aria-expanded': 'false', 'aria-controls': more.id }, 'Фильтры');
    more.before(filterToggle);
    filterToggle.onclick = () => filterToggle.setAttribute('aria-expanded', String(more.classList.toggle('open')));
  }
  const elementFilter = get('elFilter');
  elementFilter.querySelector('button').onclick = () => set({ el: '', id: '' });
  const filterBy = (key, value) => set({ [key]: state[key] === value ? '' : value, id: '' });
  sectionSelect.onchange = () => set({ sec: sectionSelect.value, id: '' });
  kindSelect.onchange = () => set({ cat: kindSelect.value, id: '' });
  statusSelect.onchange = () => set({ st: statusSelect.value, id: '' });
  query.value = state.q;
  query.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => set({ q: query.value.trim(), id: '' }, false), 100);
  });
  function buttonFor(style, key, value, label, num) {
    const active = state[key] === value;
    const button = make('button', { type: 'button', class: style + (active ? ' is-on' : ''), 'aria-pressed': String(active), 'data-filter': key + ':' + value });
    button.disabled = key === 'pri' && Boolean(value) && num === 0 && !active;
    button.append(make('span', {}, label), make('span', { class: 'chip-n' }, fmt(num)));
    button.onclick = () => filterBy(key, value);
    return button;
  }
  function renderFilters(words) {
    const active = document.activeElement?.dataset.filter;
    function group(element, style, key, values, getter, allLabel, labelFor = value => value) {
      const subset = records.filter(row => matches(row, words, key));
      const options = [[allLabel, '', subset.length], ...values.map(value => [
        labelFor(value), value, subset.filter(row => getter(row) === value).length,
      ])];
      element.replaceChildren(...options.map(([label, value, count]) => buttonFor(style, key, value, label, count)));
      return options;
    }
    group(priChips, 'seg-b', 'pri', levels, row => row.significance, 'Все');
    const options = group(secChips, 'chip', 'sec', sections, section, 'Все разделы', code => collisions ? sectionLabel(code) : code);
    sectionSelect.replaceChildren(...options.map(([label, value, count]) => new Option((value ? sectionLabel(value) : label) + ' · ' + fmt(count), value)));
    sectionSelect.value = state.sec;
    if (active) document.querySelector('[data-filter="' + CSS.escape(active) + '"]')?.focus({ preventScroll: true });
    function fillSelect(element, key, values, getter) {
      if (element.parentElement.hidden) return;
      const subset = records.filter(row => matches(row, words, key));
      element.replaceChildren(new Option('Все · ' + fmt(subset.length), ''),
        ...values.map(value => new Option(value + ' · ' + fmt(subset.filter(row => getter(row) === value).length), value)));
      element.value = state[key];
    }
    fillSelect(kindSelect, 'cat', kinds, kind);
    fillSelect(statusSelect, 'st', statuses, row => row.status);
    if (filterToggle) {
      const activeCount = Number(Boolean(state.cat)) + Number(Boolean(state.st));
      filterToggle.textContent = 'Фильтры' + (activeCount ? ' · ' + activeCount : '');
    }
    elementFilter.hidden = !state.el;
    if (state.el) elementFilter.querySelector('span').textContent = 'Элемент модели · ' + state.el;
  }

  function severity(value) {
    const label = make('span', { class: S.sigClass(value) + ' sig--icon' });
    label.innerHTML = S.icon({ 'Высокая': 'sig-high', 'Средняя': 'sig-mid' }[value] || 'sig-low', 'icon--16');
    label.append(document.createTextNode(value));
    return label;
  }
  function rowButton(row) {
    const button = make('button', { type: 'button', class: 'rrow', 'data-id': row.id, 'aria-pressed': 'false', tabindex: '-1' });
    const text = make('span', { class: 'rtext' });
    text.append(make('span', { class: 'rwhat' }, row.what), make('span', { class: 'rmeta' }, row.section || sectionLabel(section(row))));
    const significance = make('span', { class: 'rsig' });
    significance.append(severity(row.significance));
    button.append(make('span', { class: 'rid mono' }, row.id), significance, text, make('span', { class: 'rsheet' }, sheetLabel(row) || '—'));
    button.onclick = () => {
      focusDetail = true;
      scrollYBeforeDetail = scrollY;
      set({ id: row.id });
    };
    return button;
  }
  rows.addEventListener('focusin', event => {
    if (!event.target.matches('.rrow')) return;
    const former = rows.querySelector('.rrow[tabindex="0"]');
    if (former) former.tabIndex = -1;
    event.target.tabIndex = 0;
  });
  rows.addEventListener('keydown', event => {
    if (!event.target.matches('.rrow') || !['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    (event.key === 'ArrowDown' ? event.target.nextElementSibling : event.target.previousElementSibling)?.focus();
  });
  function renderList(list, id) {
    const same = list.length > 0 && list.length === previousIds.length && list.every((row, i) => row.id === previousIds[i]);
    if (!same) {
      previousIds = list.map(row => row.id);
      rows.replaceChildren();
      if (list.length) {
        const content = document.createDocumentFragment();
        list.forEach(row => content.append(rowButton(row)));
        rows.append(content);
      } else {
        const filtered = keys.some(key => key !== 'id' && state[key]);
        const message = make('p', { class: 'rempty rempty--reset' }, filtered ? 'По этим фильтрам ничего не найдено.' : 'Записей в реестре пока нет.');
        if (filtered) {
          const reset = make('button', { type: 'button', class: 'pbtn pbtn--sm' }, 'Сбросить фильтры');
          reset.onclick = () => {
            clearTimeout(timer);
            query.value = '';
            set(Object.fromEntries(keys.map(key => [key, ''])));
            query.focus();
          };
          message.append(reset);
        }
        rows.append(message);
      }
    }
    const old = rows.querySelector('[aria-pressed="true"]');
    if (old) old.setAttribute('aria-pressed', 'false');
    const current = id ? rows.querySelector('[data-id="' + CSS.escape(id) + '"]') : null;
    if (current) current.setAttribute('aria-pressed', 'true');
    const former = rows.querySelector('.rrow[tabindex="0"]');
    if (former) former.tabIndex = -1;
    const tab = current || rows.querySelector('.rrow');
    if (tab) tab.tabIndex = 0;
    if (wide.matches && current && id !== selectedId) {
      const bounds = rows.getBoundingClientRect(), rowBounds = current.getBoundingClientRect();
      if (rowBounds.top < bounds.top || rowBounds.bottom > bounds.bottom) current.scrollIntoView({ block: 'center' });
    }
    selectedId = id;
  }

  function linkButton(label, entries, icon, primary = false) {
    const attributes = { class: 'pbtn ' + (primary ? 'pbtn--primary' : 'pbtn--outline') };
    let button;
    if (entries.length === 1) {
      const [entry] = entries;
      button = make('a', { ...attributes, href: entry.href, 'aria-label': label + ' — ' + entry.label }, label);
      if (entry.blank) { button.target = '_blank'; button.rel = 'noopener'; }
    } else {
      button = make('button', { ...attributes, type: 'button' }, label + ' · ' + fmt(entries.length));
      S.popover(button, entries);
    }
    button.insertAdjacentHTML('afterbegin', S.icon(icon, 'icon--16'));
    return button;
  }
  function modelLinks(row) {
    const root = 'index.html#issues=1&issue=' + encodeURIComponent(row.id);
    if (collisions && isCollision(row) && window.ATLAS_PROJECT?.view?.issue_crop) {
      const choices = pairs(row).flatMap((pair, i) => pair?.a && pair?.b ? [{
        href: root + '&pair=' + (i + 1),
        label: 'Пара ' + (i + 1),
        sub: pair.a + ' ↔ ' + pair.b,
      }] : []);
      if (choices.length) return choices;
      if (elementIds.get(row.id).size) return [{ href: root, label: row.id }];
    }
    return (row.building_links || []).map(link => ({
      href: 'index.html#' + (link.review_package != null ? 'layer=' + link.review_package : 'scope=' + (link.scope || 'BUILDING'))
        + '&id=' + encodeURIComponent(link.id) + '&from=' + encodeURIComponent(row.id),
      label: S.humanName(link.name || link.id),
    }));
  }
  function renderDetail(row) {
    detail.replaceChildren();
    document.body.classList.toggle('has-detail', Boolean(row));
    document.title = row ? row.id + ' · ' + pageTitle : pageTitle;
    if (!row) {
      detail.append(make('p', { class: 'rempty' }, collisions ? 'Выберите коллизию в списке.' : 'Выберите замечание в списке.'));
      return;
    }
    const back = make('button', { type: 'button', class: 'rback' }, '← К списку');
    back.onclick = () => { returnTo = row.id; set({ id: '' }); };
    const head = make('div', { class: 'dhead' });
    head.append(make('span', { class: 'did mono' }, row.id), severity(row.significance));
    if (kind(row)) head.append(make('span', { class: 'dpill' }, kind(row)));
    if (row.status) head.append(make('span', { class: 'dstatus' }, row.status));
    const title = make('h2', { class: 'dwhat', id: 'remarkTitle', tabindex: '-1' }, row.title || row.what);
    const buttons = make('div', { class: 'dbtns' });
    const model = modelLinks(row);
    if (model.length) buttons.append(linkButton(model[0].href.includes('&pair=') ? (model.length === 1 ? 'Пара в 3D' : 'Пары в 3D') : 'На модели', model, 'model', true));
    const pdf = sheets.get(row.id);
    if (pdf.length) buttons.append(linkButton(pdf.length === 1 ? pdf[0].label : 'Листы', pdf, 'sheet'));
    if (row.catalogue_links?.length) buttons.append(linkButton('Тип', row.catalogue_links.map(link => ({
      href: 'catalogue-model.html#package/' + link.package, label: 'Тип № ' + link.package,
    })), 'catalogue'));
    const grid = make('div', { class: 'dgrid' });
    for (const [label, values] of [['Раздел', [row.section || sectionLabel(section(row))]], ['Лист', row.sheet ? [row.sheet] : pdf.map(item => item.label)]]) {
      if (!values.filter(Boolean).length) continue;
      const cell = make('div');
      cell.append(make('span', { class: 'dlabel' }, label), ...values.map(value => make('span', { class: 'dvalue' }, value)));
      grid.append(cell);
    }
    detail.append(back, head, title, buttons, grid);
    if (row.title && row.what) detail.append(make('p', { class: 'dtext' }, row.what));
    for (const [label, value] of [['Напечатано в документе', row.printed], ['Должно быть · расчёт', row.should], ['Что сделать', row.todo], ['Ответ проектировщика', row.answer]]) {
      if (!value) continue;
      const block = make('div', { class: 'dblock' });
      block.append(make('span', { class: 'dlabel' }, label), make('span', { class: 'dtext' }, value));
      detail.append(block);
    }
  }

  function render() {
    const words = normalize(state.q).split(/\s+/).filter(Boolean);
    filteredRows = records.filter(row => matches(row, words));
    const selected = byId.get(state.id) || (wide.matches ? filteredRows[0] : null);
    renderFilters(words);
    shown.textContent = 'Показано ' + fmt(filteredRows.length) + ' из ' + fmt(records.length);
    renderList(filteredRows, selected?.id || '');
    renderDetail(selected);
    if (focusDetail) get('remarkTitle')?.focus({ preventScroll: wide.matches });
    focusDetail = false;
    if (returnTo) {
      scrollTo(0, scrollYBeforeDetail);
      rows.querySelector('[data-id="' + CSS.escape(returnTo) + '"]')?.focus({ preventScroll: true });
      returnTo = '';
    }
  }
  wide.addEventListener('change', render);
  render();
  window.AtlasRemarksPage = { state: () => ({ ...state }), shown: () => filteredRows.map(row => row.id) };
})();
