(() => {
  class FoxScrollRow extends HTMLElement {
    #track = null;
    #abort = null;

    connectedCallback() {
      this.#track = this.querySelector('[data-role="track"]');
      if (!this.#track) return;
      this.#abort = new AbortController();
      const { signal } = this.#abort;
      this.addEventListener('click', (event) => {
        const button = event.target.closest('[data-action="previous"], [data-action="next"]');
        if (!button || !this.contains(button)) return;
        this.#scroll(button.dataset.action === 'next' ? 1 : -1);
      }, { signal });
      this.#track.addEventListener('scroll', () => this.#sync(), { passive: true, signal });
      window.addEventListener('resize', () => this.#sync(), { passive: true, signal });
      this.#sync();
    }

    disconnectedCallback() {
      this.#abort?.abort();
    }

    #scroll(direction) {
      const item = this.#track.firstElementChild;
      const gap = parseFloat(getComputedStyle(this.#track).columnGap) || 0;
      const step = item ? item.getBoundingClientRect().width + gap : this.#track.clientWidth;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.#track.scrollBy({ left: direction * step, behavior: reduced ? 'auto' : 'smooth' });
    }

    #sync() {
      const maxScroll = this.#track.scrollWidth - this.#track.clientWidth;
      const previous = this.querySelector('[data-action="previous"]');
      const next = this.querySelector('[data-action="next"]');
      if (previous) previous.disabled = this.#track.scrollLeft <= 1;
      if (next) next.disabled = this.#track.scrollLeft >= maxScroll - 1;
    }
  }

  if (!customElements.get('fox-scroll-row')) customElements.define('fox-scroll-row', FoxScrollRow);
})();
