(() => {
  const TOPIC_PREFIX = /^\[Chủ đề: [^\]]*\]\n/;
  const MAP_EMBED = 'https://maps.google.com/maps?z=15&output=embed&q=';

  // Haravan contact form only sends contact[*] fields, so the chosen topic is written at the top of the message body.
  function initTopics(root) {
    const form = root.querySelector('form');
    const body = root.querySelector('[data-role="body"]');
    if (!form || !body) return;
    form.addEventListener('submit', () => {
      const topic = form.querySelector('input[name="fox_contact_topic"]:checked')?.value.trim();
      const message = body.value.replace(TOPIC_PREFIX, '');
      body.value = topic ? `[Chủ đề: ${topic}]\n${message}` : message;
    });
  }

  function initMapChips(root) {
    const frame = root.querySelector('[data-role="map-frame"]');
    const chips = [...root.querySelectorAll('[data-map-address]')];
    if (!frame || !chips.length) return;
    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        chips.forEach((other) => other.setAttribute('aria-pressed', String(other === chip)));
        frame.src = MAP_EMBED + encodeURIComponent(chip.dataset.mapAddress);
      });
    });
  }

  function initContact(root) {
    if (root.dataset.state === 'ready') return;
    root.dataset.state = 'ready';
    initTopics(root);
    initMapChips(root);
  }

  function initAll() {
    document.querySelectorAll('[data-contact-page]').forEach(initContact);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAll, { once: true });
  else initAll();
})();
