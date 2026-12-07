(() => {
  const ROOT_SELECTOR = '.fox-collection[data-collection-root]';
  const GROUP_SELECTOR = '.fox-collection__filter-group';
  const BAR_QUERY = '(min-width: 1100px)';
  const HOVER_QUERY = '(hover: hover) and (pointer: fine)';
  const CLOSE_DELAY = 180;

  function initialize(root) {
    if (root.dataset.filterBarReady === 'true') return;
    const bar = root.querySelector('.fox-collection__filters-content');
    const sort = root.querySelector('[data-sort]');
    const total = root.querySelector('[data-collection-total]');
    const sortHome = root.querySelector('.fox-collection__toolbar-actions');
    if (!bar) return;
    root.dataset.filterBarReady = 'true';

    const barMedia = window.matchMedia(BAR_QUERY);
    const hoverMedia = window.matchMedia(HOVER_QUERY);
    const groups = () => [...bar.querySelectorAll(GROUP_SELECTOR)];
    const closeTimers = new WeakMap();

    const placeSort = () => {
      const target = barMedia.matches ? bar : sortHome;
      if (!target) return;
      [total, sort].forEach((element) => {
        if (element && element.parentElement !== target) target.append(element);
      });
    };

    const closeOthers = (current) => {
      groups().forEach((group) => {
        if (group === current || !group.open) return;
        clearTimeout(closeTimers.get(group));
        group.open = false;
        delete group.dataset.openedByHover;
      });
      if (current !== sort && sort?.open) {
        sort.open = false;
        delete sort.dataset.openedByHover;
      }
    };

    const openGroup = (group, byHover) => {
      clearTimeout(closeTimers.get(group));
      closeOthers(group);
      if (group.open) return;
      if (byHover) group.dataset.openedByHover = 'true';
      group.open = true;
    };

    const scheduleClose = (group) => {
      clearTimeout(closeTimers.get(group));
      closeTimers.set(group, setTimeout(() => {
        if (group.contains(document.activeElement)) return;
        group.open = false;
        delete group.dataset.openedByHover;
      }, CLOSE_DELAY));
    };

    const isBarHover = () => barMedia.matches && hoverMedia.matches;

    bar.addEventListener('pointerover', (event) => {
      if (!isBarHover()) return;
      const group = event.target.closest(GROUP_SELECTOR);
      if (group && bar.contains(group)) openGroup(group, true);
      else if (sort?.contains(event.target)) closeOthers(sort);
    });

    bar.addEventListener('pointerout', (event) => {
      if (!isBarHover()) return;
      const group = event.target.closest(GROUP_SELECTOR);
      if (group && !group.contains(event.relatedTarget)) scheduleClose(group);
    });

    bar.addEventListener('click', (event) => {
      const summary = event.target.closest(`${GROUP_SELECTOR} > summary`);
      if (!summary || !barMedia.matches) return;
      const group = summary.parentElement;
      event.preventDefault();
      if (group.open && group.dataset.openedByHover === 'true') {
        delete group.dataset.openedByHover;
        return;
      }
      if (group.open) {
        group.open = false;
        return;
      }
      openGroup(group, false);
    });

    bar.addEventListener('toggle', (event) => {
      if (event.target === sort && sort.open) closeOthers(sort);
    }, true);

    document.addEventListener('click', (event) => {
      if (!barMedia.matches) return;
      groups().forEach((group) => {
        if (group.open && !group.contains(event.target)) {
          group.open = false;
          delete group.dataset.openedByHover;
        }
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !barMedia.matches) return;
      const open = groups().find((group) => group.open);
      if (!open) return;
      open.open = false;
      open.querySelector('summary')?.focus();
    });

    barMedia.addEventListener('change', () => {
      groups().forEach((group) => { group.open = false; });
      placeSort();
    });
    placeSort();
  }

  const initializeAll = () => document.querySelectorAll(ROOT_SELECTOR).forEach(initialize);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initializeAll, { once: true });
  else initializeAll();
})();
