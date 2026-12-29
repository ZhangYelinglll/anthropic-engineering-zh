(() => {
  const one = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const canonical = one('link[rel="canonical"]')?.href
    || 'https://claude.com/resources/articles/building-agents-with-the-claude-agent-sdk';

  // Reuse the bundled CSS modules for elements normally rendered on demand.
  const mobile = 'NavMobile-module-scss-module__twGYTa__';
  const search = 'SearchDialog-module-scss-module__8y_Ugq__';
  function add(root, tag, classes, text) {
    const node = document.createElement(tag);
    node.className = classes;
    if (text) node.textContent = text;
    root.append(node);
    return node;
  }
  function dialog(classes, name) {
    const box = add(document.body, 'dialog', 'reader-dialog ' + classes);
    box.setAttribute('aria-label', name);
    box.addEventListener('close', () => box.remove());
    box.addEventListener('click', event => {
      const rect = box.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) box.close();
    });
    return box;
  }

  // The anchors already use the source's scroll margins, including the fixed header.
  const chapters = all('nav[aria-label="Table of contents"] a').map(link => ({
    link, heading: document.getElementById(link.hash.slice(1))
  })).filter(item => item.heading);
  let highlighted;
  function highlightChapter() {
    const index = chapters.findLastIndex(({heading}) =>
      heading.getBoundingClientRect().top <= Math.max(220, innerHeight * 0.3));
    if (index === highlighted) return;
    highlighted = index;
    chapters.forEach(({link}, i) => {
      const prefix = 'ChapterNav-module-scss-module__aq5aia__';
      link.classList.toggle(prefix + 'before', index === -1);
      link.classList.toggle(prefix + 'active', index === i);
      if (index === i) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll', highlightChapter, { passive: true });
  addEventListener('resize', highlightChapter);
  addEventListener('load', highlightChapter);
  highlightChapter();

  const copy = one('button[class*="__shareButton"]');
  const label = copy.textContent;
  let reset;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(canonical);
      copy.textContent = 'Copied!';
      clearTimeout(reset);
      reset = setTimeout(() => { copy.textContent = label; }, 1800);
    } catch {
      window.prompt(label, canonical);
    }
  });

  // Header and footer dropdowns, including the resources submenu on narrow screens.
  let closeMenu;
  function bindMenu(trigger, panel, container, hover) {
    let timeout;
    const setOpen = open => {
      clearTimeout(timeout);
      if (open) closeMenu?.();
      trigger.setAttribute('aria-expanded', String(open));
      if (panel.matches('[role="menu"]')) {
        panel.inert = !open;
        panel.classList.toggle('Dropdown-module-scss-module__3qB1IG__contentOpen', open);
        if (open && hover) {
          panel.style.left = '';
          const overflow = panel.getBoundingClientRect().right - innerWidth + 16;
          if (overflow > 0) panel.style.left = -overflow + 'px';
        }
      } else {
        panel.hidden = !open;
      }
      closeMenu = open ? () => setOpen(false) : null;
    };
    trigger.addEventListener('click', event => {
      if (hover && event.pointerType === 'mouse') setOpen(true);
      else setOpen(trigger.getAttribute('aria-expanded') !== 'true');
    });
    if (hover) {
      container.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') setOpen(true);
      });
      container.addEventListener('pointerleave', () => {
        if (trigger.getAttribute('aria-expanded') === 'true') timeout = setTimeout(() => setOpen(false), 180);
      });
    }
    function dismiss(event) {
      if (!container.contains(event.target) && trigger.getAttribute('aria-expanded') === 'true') setOpen(false);
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    container.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.focus();
      }
    });
  }
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu?.();
  });
  for (const trigger of all('button[aria-haspopup="menu"]')) {
    const container = trigger.parentElement.parentElement;
    bindMenu(trigger, one('[role="menu"]', container), container, !!trigger.closest('header'));
  }
  const sub = one('nav[data-cta-section="subNav"]');
  const resourceToggle = one('[aria-controls]', sub);
  bindMenu(resourceToggle, document.getElementById(resourceToggle.getAttribute('aria-controls')), sub);

  // The mobile menu mirrors the desktop links so changes only need to be made once.
  const toggle = one('button[aria-label="Toggle menu"]');
  toggle.addEventListener('click', () => {
    const box = dialog('reader-menu theme-accent ' + mobile + 'panel ' + mobile + 'opening', 'Mobile navigation');
    toggle.setAttribute('aria-expanded', 'true');
    box.addEventListener('close', () => toggle.setAttribute('aria-expanded', 'false'));
    const top = add(box, 'div', 'container ' + mobile + 'header');
    const logo = one('header a[class*="__logo"]').cloneNode(true);
    logo.className = mobile + 'logo';
    const close = toggle.cloneNode(true);
    close.setAttribute('aria-label', 'Close menu');
    close.removeAttribute('aria-expanded');
    close.autofocus = true;
    close.onclick = () => box.close();
    top.append(logo, close);
    const menu = add(box, 'nav', 'container ' + mobile + 'content');
    const desktop = one('nav[aria-label="Main"]');
    for (const panel of all('[role="menu"]', desktop)) {
      const group = add(menu, 'details', mobile + 'section');
      group.name = 'main-menu';
      group.style.setProperty('--item-index', menu.children.length - 1);
      add(group, 'summary', mobile + 'sectionHeader text-body-2', panel.getAttribute('aria-label'));
      const links = add(group, 'div', mobile + 'sectionInner');
      let column = add(links, 'div', mobile + 'group');
      for (const item of all('div[class*="Title"], a', panel)) {
        if (item.tagName === 'A') {
          const link = item.cloneNode(true);
          link.className = mobile + 'item text-body-3';
          column.append(link);
        } else {
          if (column.childElementCount) column = add(links, 'div', mobile + 'group');
          add(column, 'p', mobile + 'groupTitle text-caption', item.textContent);
        }
      }
    }
    const login = one(':scope > a', desktop).cloneNode(true);
    login.className = mobile + 'sectionLink text-body-2';
    add(menu, 'div', mobile + 'section').append(login);
    box.style.setProperty('--item-count', menu.children.length);
    const footer = add(box, 'div', mobile + 'footer container');
    const buttons = add(footer, 'div', mobile + 'ctaButtons');
    for (const cta of all('header [class*="__ctaButtons"] a')) {
      const button = cta.cloneNode(true);
      button.className = button.className.replace('__size-medium', '__size-large').replace('text-body-3', 'text-body-2');
      button.classList.add(mobile + 'ctaButton');
      buttons.append(button);
    }
    box.showModal();
  });
  matchMedia('(min-width: 69em)').addEventListener('change', () => {
    one('.reader-menu')?.close();
    closeMenu?.();
  });

  // Local search never sends queries to Claude or an external search provider.
  function openSearch() {
    closeMenu?.();
    const box = dialog('reader-search theme-main ' + search + 'panel', 'Search resources');
    const row = add(box, 'form', search + 'inputRow');
    const magnifier = one('[aria-label="Search"] svg', sub).cloneNode(true);
    magnifier.setAttribute('width', '20');
    magnifier.setAttribute('height', '20');
    magnifier.classList.add(search + 'inputIcon');
    row.append(magnifier);
    const input = add(row, 'input', search + 'input text-body-2');
    input.type = 'search';
    input.placeholder = 'Search resources';
    input.setAttribute('aria-label', input.placeholder);
    input.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        box.close();
      }
    });
    const button = add(row, 'button', search + 'submit', '→');
    button.setAttribute('aria-label', 'Search');
    const area = add(box, 'div', search + 'resultsAreaInner');
    const status = add(area, 'p', search + 'groupLabel text-micro');
    status.setAttribute('role', 'status');
    const results = add(area, 'div', search + 'results');
    const icon = one('[class*="__relatedGrid"] [class*="__type"] svg');
    function render() {
      const query = input.value.trim().toLowerCase();
      results.replaceChildren();
      for (const article of window.articles) {
        const entries = query ? [article, ...article.headings] : [article];
        for (const entry of entries) {
          if (!entry.title.toLowerCase().includes(query)) continue;
          const link = add(results, 'a', search + 'row');
          link.href = entry.url;
          link.onclick = () => box.close();
          if (icon) add(link, 'span', search + 'rowIcon').append(icon.cloneNode(true));
          const body = add(link, 'span', search + 'rowBody');
          const title = add(body, 'span', search + 'rowTitle text-body-3');
          add(title, 'span', search + 'rowTitleText', entry.title);
          add(body, 'span', search + 'rowSubtitle text-caption', entry === article ? article.date : article.title);
          add(link, 'span', search + 'rowBadge text-micro', entry === article ? 'Article' : 'Section');
        }
      }
      status.textContent = results.childElementCount ? 'Local articles' : 'No results';
    }
    input.oninput = render;
    row.onsubmit = event => {
      event.preventDefault();
      results.firstElementChild?.click();
    };
    render();
    box.showModal();
  }
  all('button[data-cta-position="subNav"]', sub).forEach(button => button.onclick = openSearch);

  // Continue on the official site for services that require a backend.
  one('[data-cta-section="resourcesRelated"] button').onclick = () => location.assign('https://claude.com/resources/articles');
  all('footer button[lang]').forEach(button => button.onclick = () => {
    closeMenu?.();
    if (button.lang !== 'en') location.assign('https://claude.com/' + button.lang + new URL(canonical).pathname);
  });
  all('footer button[class*="__consentButton"]').forEach(button => button.onclick = () => location.assign('https://www.anthropic.com/legal/privacy'));
  const prompt = one('footer textarea');
  function resizePrompt() {
    prompt.style.height = 'auto';
    prompt.style.height = Math.min(160, prompt.scrollHeight) + 'px';
  }
  prompt.addEventListener('input', resizePrompt);
  document.fonts.ready.then(resizePrompt);
  for (const form of all('#newsletterDeveloper form, footer form')) {
    const destination = form.closest('footer') ? 'https://claude.ai/' : canonical + '#newsletterDeveloper';
    form.title = 'Continue on ' + new URL(destination).hostname;
    form.addEventListener('submit', event => {
      event.preventDefault();
      window.open(destination, '_blank', 'noopener,noreferrer');
    });
  }
})();
