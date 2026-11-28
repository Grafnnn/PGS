(() => {
  'use strict';
  const orange = '#db7b36';
  const proposedStatus = 'Допроектировано · предложение';
  const text = 'Допроектировано 3D Атласом';
  const detail = 'Координационный вариант. Требует согласования с проектировщиком.';
  const dataStatus = passport => passport?.['Статус данных'] ??
    passport?.source_record?.parameters?.['Статус данных'];
  const inWorld = (_record, passport) => dataStatus(passport) === proposedStatus;
  function catalogue(record) {
    const status = dataStatus(record?.props?.original_record) ?? dataStatus(record?.originalRecord);
    if (status != null) return status === proposedStatus;
    if (record?.status === 'proposed') return true;
    // The factory build allocates the reserved RGB exclusively to this named data status.
    return String(record?.color || '').slice(0, 7).toLowerCase() === orange &&
      [record?.name, record?.owner_label].some(value =>
        typeof value === 'string' && value.startsWith('Допроектировано · '));
  }

  const columnReferences = {"К1": {"href": "albums/pdf-58.pdf#page=4", "label": "ВОР КР1 · PDF 4, поз. 2.15.4–2.15.6"}, "К2": {"href": "albums/pdf-58.pdf#page=5", "label": "ВОР КР1 · PDF 5, поз. 2.16.4–2.16.6"}, "К3": {"href": "albums/pdf-58.pdf#page=5", "label": "ВОР КР1 · PDF 5, поз. 2.17.4–2.17.6"}, "Км2": {"href": "albums/pdf-58.pdf#page=5", "label": "ВОР КР1 · PDF 5, поз. 2.20.4–2.20.6"}, "Км1": {"href": "albums/pdf-58.pdf#page=5", "label": "ВОР КР1 · PDF 5, поз. 2.19.4–2.19.6"}, "К4": {"href": "albums/pdf-58.pdf#page=5", "label": "ВОР КР1 · PDF 5, поз. 2.18.4–2.18.6"}, "Км3": {"href": "albums/pdf-58.pdf#page=6", "label": "ВОР КР1 · PDF 6, поз. 2.21.4–2.21.6"}};
  function applyColumnSources(data) {
    for (const row of data?.records || []) {
      if (row.category !== 'Колонны') continue;
      const mark = row.mark.split(' · ', 1)[0].replace(/^Колонна /, '');
      const schedule = columnReferences[mark];
      if (!schedule) continue;
      const label = mark === 'К3' || mark === 'К4' ? 'План колонн' : 'Контуры и анкеры';
      row.warning = 'Предложенная раскладка. В ПД приведены диаметры и расход по ВОР. Шаг, форма и расположение стержней требуют согласования.';
      row.sources = [];
      row.source_text = 'Ведомость арматуры и схема колонн КР1';
      row.v9_source_links = [
        { ...schedule, kind: 'schedule' },
        { href: 'albums/pdf-24.pdf#page=48', label: label + ' · КР1 · PDF 48' }
      ];
    }
  }

  window.AtlasProposalPresentation = Object.freeze({ orange, proposedStatus, text, detail, inWorld, catalogue, applyColumnSources });

  const showLegend = () => {
    const tabs = document.querySelector('#left .left-tabs');
    if (!tabs || document.getElementById('factoryProposalLegend')) return;
    const legend = document.createElement('div');
    legend.id = 'factoryProposalLegend';
    legend.className = 'factory-proposal-legend';
    const swatch = document.createElement('span');
    swatch.className = 'factory-proposal-dot';
    swatch.setAttribute('aria-hidden', 'true');
    legend.append(swatch, 'Оранжевая маркировка — допроектировано 3D Атласом');
    tabs.before(legend);
  };
  document.addEventListener('atlas:ready', showLegend, { once: true });
})();
