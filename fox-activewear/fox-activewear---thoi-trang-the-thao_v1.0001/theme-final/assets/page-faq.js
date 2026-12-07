(() => {
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  class FaqPage extends HTMLElement {
    #observer = null;
    #abort = null;
    #groups = []; 
    #navLinks = [];

    connectedCallback() {
      if (this.#abort) return;
      this.#abort = new AbortController();
      this.#groups = [...this.querySelectorAll('[data-role="group"]')];
      this.#navLinks = [...this.querySelectorAll('[data-role="nav-link"]')];
      this.addEventListener('click', (event) => this.#handleNavClick(event), { signal: this.#abort.signal });
      if (this.#groups.length && this.#navLinks.length && typeof IntersectionObserver !== 'undefined') {
        this.#observer = new IntersectionObserver((entries) => {
          const visible = entries.find((entry) => entry.isIntersecting);
          if (visible) this.#setCurrent(visible.target.id);
        }, { rootMargin: '-30% 0px -60% 0px' });
        this.#groups.forEach((group) => this.#observer.observe(group));
      }
      this.dataset.state = 'ready';
    }

    disconnectedCallback() {
      this.#abort?.abort();
      this.#abort = null;
      this.#observer?.disconnect();
      this.#observer = null;
      this.dataset.state = 'idle';
    }

    #handleNavClick(event) {
      const link = event.target.closest('[data-role="nav-link"]');
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const id = decodeURIComponent((link.getAttribute('href') || '').slice(1));
      const target = id && document.getElementById(id);
      if (!target) return;
      event.preventDefault();
      this.#setCurrent(id);
      target.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
      history.replaceState(history.state, '', `#${id}`);
      const heading = target.querySelector('h2');
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
      }
    }

    #setCurrent(id) {
      this.#navLinks.forEach((link) => {
        if (link.getAttribute('href') === `#${id}`) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    }
  }

  if (!customElements.get('faq-page')) customElements.define('faq-page', FaqPage);
})();
