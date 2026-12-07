/* Kislovsky: shorten the section-set breadcrumb while preserving the Atlas action. */
(() => {
  'use strict';

  const selector = '.stage.atb > .stage-actions > .stage-path';
  const compactClass = 'kis-visibility-summary';
  const navClass = 'kis-visibility-path';
  const numbers = new Intl.NumberFormat('ru-RU');
  const plural = new Intl.PluralRules('ru-RU');

  function node(tag, className, text) {
    const element = document.createElement(tag);
    element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  function label(count, forms) {
    return numbers.format(count) + ' ' + (forms[plural.select(count)] || forms.many);
  }

  function initialize(path) {
    let trigger;
    const panel = node('section', 'kis-visibility-details');
    panel.id = 'kisVisibilityDetails';
    panel.setAttribute('popover', 'auto');
    panel.setAttribute('aria-labelledby', 'kisVisibilityHeading');
    document.body.append(panel);

    if (typeof panel.showPopover !== 'function') {
      panel.hidden = true;
      panel.removeAttribute('popover');
      panel.classList.add('kis-visibility-fallback');
    }

    const nativePopover = !panel.classList.contains('kis-visibility-fallback');
    const open = () => nativePopover ? panel.matches(':popover-open') : !panel.hidden;
    const expanded = value => trigger?.setAttribute('aria-expanded', String(value));

    function close() {
      if (open()) {
        if (nativePopover) panel.hidePopover();
        else panel.hidden = true;
      }
      expanded(false);
    }

    function place() {
      if (!trigger?.isConnected) return;
      const stage = path.closest('.stage').getBoundingClientRect();
      const anchor = trigger.getBoundingClientRect();
      const viewWidth = document.documentElement.clientWidth;
      const viewHeight = window.visualViewport?.height || window.innerHeight;
      const start = Math.max(8, stage.left);
      const end = Math.min(viewWidth - 8, stage.right);
      const width = Math.max(0, Math.min(340, end - start));
      const top = Math.round(anchor.bottom + 6);
      panel.style.width = width + 'px';
      panel.style.left = Math.round(Math.max(start, Math.min(anchor.left, end - width))) + 'px';
      panel.style.top = top + 'px';
      panel.style.maxHeight = Math.max(0, Math.min(300, viewHeight * .38, viewHeight - top - 12)) + 'px';
    }

    function render(sections, placed, original) {
      panel.replaceChildren();
      const header = node('div', 'kis-visibility-heading');
      const title = node('h2', '', 'Показанные группы');
      title.id = 'kisVisibilityHeading';
      const dismiss = node('button', 'kis-visibility-dismiss', 'Закрыть');
      dismiss.type = 'button';
      dismiss.addEventListener('click', () => {
        close();
        trigger?.focus({preventScroll:true});
      });
      header.append(title, dismiss);
      panel.append(header);

      const count = (sections.on ? sections.n : 0) + (placed.on ? placed.n : 0);
      panel.append(node('p', 'kis-visibility-meta', label(count, {
        one:'элемент', few:'элемента', many:'элементов',
      }) + (sections.level ? ' · ' + sections.level : '')));
      if (window.__FULL_ATLAS?.selected()) {
        const selected = path.lastElementChild;
        const title = selected?.title || selected?.textContent.trim();
        if (selected && selected !== original && title) {
          panel.append(node('p', 'kis-visibility-selection', 'Выбрано: ' + title));
        }
      }
      const items = [
        ...(sections.on ? sections.labels : []),
        ...(placed.on ? placed.labels.map(text => text + ' · По РД') : []),
      ];
      const list = node('ul', 'kis-visibility-list');
      for (const title of items) list.append(node('li', '', title));
      panel.append(list);

      if (original instanceof HTMLButtonElement) {
        const go = node('button', 'kis-visibility-native', 'Перейти к набору');
        go.type = 'button';
        go.addEventListener('click', () => {
          close();
          original.click();
          trigger?.focus({preventScroll:true});
        });
        panel.append(go);
      }
      return items.length;
    }

    function synchronize() {
      const original = Array.from(path.children).find(child =>
        child.classList.contains('crumb') &&
        !child.classList.contains(compactClass) && child.textContent.trim().startsWith('Показано:'));
      if (!original) {
        if (!trigger?.isConnected) {
          close();
          path.classList.remove(navClass);
          trigger = null;
        }
        return;
      }
      const sections = window.AtlasNodes?.sections?.();
      const placed = sections?.placed || {on:false, labels:[], n:0};
      if (!sections || (!sections.on && !placed.on)) return;
      close();
      const count = render(sections, placed, original);
      const button = node('button', compactClass, label(count, {
        one:'группа', few:'группы', many:'групп',
      }));
      button.type = 'button';
      button.setAttribute('aria-label', 'Показанные группы: ' + numbers.format(count));
      button.setAttribute('aria-controls', panel.id);
      button.setAttribute('aria-expanded', 'false');
      if (nativePopover) {
        button.setAttribute('popovertarget', panel.id);
        button.addEventListener('click', event => {
          event.stopPropagation();
          place();
        });
      } else {
        button.addEventListener('click', event => {
          event.stopPropagation();
          if (open()) return close();
          place();
          panel.hidden = false;
          expanded(true);
        });
      }
      trigger = button;
      path.classList.add(navClass);
      original.replaceWith(button);
    }

    if (nativePopover) {
      panel.addEventListener('toggle', () => expanded(open()));
    } else {
      document.addEventListener('pointerdown', event => {
        if (open() && !panel.contains(event.target) && !trigger?.contains(event.target)) close();
      });
    }
    // While the list is open, Escape closes the list before Atlas clears the selected object.
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !open()) return;
      event.preventDefault();
      event.stopPropagation();
      close();
      trigger?.focus({preventScroll:true});
    }, true);
    window.addEventListener('resize', () => { if (open()) place(); }, {passive:true});

    const observer = new MutationObserver(synchronize);
    observer.observe(path, {childList:true});
    synchronize();
  }

  function start() {
    const path = document.querySelector(selector);
    if (!path || document.getElementById('kisVisibilityDetails')) return;
    initialize(path);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, {once:true});
  } else start();
  document.addEventListener('atlas:ready', start, {once:true});
})();
