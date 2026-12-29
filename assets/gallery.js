// The research pages and the bilingual reader share the same gallery controls.
document.querySelectorAll('article [role="tablist"]').forEach(group => {
  const tabs = Array.from(group.querySelectorAll('[role="tab"]'));
  function select(index) {
    tabs.forEach((tab, i) => {
      const shown = i === index;
      tab.tabIndex = shown ? 0 : -1;
      tab.setAttribute('aria-selected', String(shown));
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      panel.setAttribute('aria-hidden', String(!shown));
      panel.hidden = !shown;
      if (panel.classList.contains('S2ancq_media-panel')) {
        panel.classList.toggle('S2ancq_active', shown);
        tab.classList.toggle('f9ZZrG_variant-primary', shown);
        tab.classList.toggle('f9ZZrG_variant-secondary', !shown);
        tab.dataset.variant = shown ? 'primary' : 'secondary';
      }
    });
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', event => {
      const target = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      }[event.key];
      if (target === undefined) return;
      event.preventDefault();
      select(target);
      tabs[target].focus();
    });
  });
  select(0);
});
