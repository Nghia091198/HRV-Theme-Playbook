(() => {
  const GRID = '[data-journal-grid]';
  const CARD = '[data-journal-card]';
  const MORE = '[data-journal-more]';

  async function loadMore(link) {
    const grid = document.querySelector(GRID);
    if (!grid || link.dataset.state === 'loading') return;
    link.dataset.state = 'loading';
    link.setAttribute('aria-busy', 'true');
    try {
      const response = await fetch(link.href, { credentials: 'same-origin' });
      if (!response.ok) throw new Error(String(response.status));
      const page = new DOMParser().parseFromString(await response.text(), 'text/html');
      grid.append(...page.querySelectorAll(`${GRID} ${CARD}`));
      const next = page.querySelector(MORE);
      if (next) {
        link.href = next.getAttribute('href');
        delete link.dataset.state;
        link.removeAttribute('aria-busy');
      } else {
        link.closest('.fox-journal__more')?.remove();
      }
    } catch (error) {
      window.location.href = link.href;
    }
  }

  document.addEventListener('click', (event) => {
    const link = event.target.closest(MORE);
    if (!link) return;
    event.preventDefault();
    loadMore(link);
  });
})();
