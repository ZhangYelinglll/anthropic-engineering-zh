(() => {
  const root = document.documentElement;
  const bar = document.querySelector('.bar');
  const progress = bar.querySelector('.progress');
  const menus = Array.from(bar.querySelectorAll('details'));
  const sectionLinks = Array.from(bar.querySelectorAll('.chapters a'));
  const headings = sectionLinks.map(link => document.getElementById(link.hash.slice(1)));
  const modes = Array.from(bar.querySelectorAll('[data-mode]'));

  function closeMenus(except) {
    for (const menu of menus) if (menu !== except) menu.open = false;
  }
  for (const menu of menus) {
    menu.addEventListener('toggle', () => { if (menu.open) closeMenus(menu); });
    menu.querySelector('nav').addEventListener('click', event => { if (event.target.closest('a')) closeMenus(); });
  }
  document.addEventListener('click', event => closeMenus(event.target.closest('details')));
  document.addEventListener('focusin', event => closeMenus(event.target.closest('details')));
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    menus.find(menu => menu.open)?.querySelector('summary').focus();
    closeMenus();
  });

  const library = document.querySelector('.library');
  const search = library.querySelector('input');
  const books = Array.from(library.querySelectorAll('a'));
  function filterLibrary() {
    const terms = search.value.toLowerCase().trim().split(/\s+/);
    books.forEach(book => {
      const title = book.textContent.toLowerCase();
      book.hidden = !terms.every(term => title.includes(term));
    });
    library.querySelector('.no-results').hidden = books.some(book => !book.hidden);
    library.scrollTop = 0;
  }
  search.addEventListener('input', filterLibrary);
  search.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing) {
      event.preventDefault();
      books.find(book => !book.hidden)?.click();
    }
  });
  library.parentElement.addEventListener('toggle', () => {
    if (!library.parentElement.open) {
      search.value = '';
      filterLibrary();
    }
  });

  function showProgress() {
    bar.classList.toggle('scrolled', scrollY > 0);
    const total = Math.max(1, root.scrollHeight - innerHeight);
    progress.style.transform = 'scaleX(' + Math.max(0, Math.min(1, scrollY / total)) + ')';
    const current = headings.findLastIndex(h => h.getBoundingClientRect().top <= bar.offsetHeight + 44);
    sectionLinks.forEach((link, index) => {
      if (index === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll', showProgress, {passive:true});
  addEventListener('resize', showProgress);
  addEventListener('load', showProgress);
  showProgress();

  // A pair always owns both translations, preserving the active passage across mode changes.
  const blocks = document.querySelectorAll('.reading .pair:not(.column-names,.table-header), .reading figure, .PbWBnq_container');
  function selectMode(view) {
    if (root.dataset.view === view) return;
    const top = bar.offsetHeight;
    const anchor = Array.from(blocks).find(block => block.getBoundingClientRect().bottom > top);
    const before = anchor?.getBoundingClientRect().top;
    root.dataset.view = view;
    for (const button of modes) button.setAttribute('aria-pressed', String(button.dataset.mode === view));
    if (anchor && before < innerHeight && scrollY > top) {
      scrollBy(0, anchor.getBoundingClientRect().top - before);
    }
    showProgress();
  }
  modes.forEach(button => button.addEventListener('click', () => selectMode(button.dataset.mode)));

  const dialog = document.querySelector('#lightbox');
  const photo = dialog.querySelector('img');
  dialog.addEventListener('click', event => {
    if (event.target === photo) photo.classList.toggle('full');
    else dialog.close();
  });
  document.querySelectorAll('.zoom').forEach(button => button.addEventListener('click', () => {
    const img = button.querySelector('img');
    photo.className = '';
    photo.src = img.src;
    photo.alt = img.alt;
    dialog.showModal();
  }));

  document.querySelector('.video button')?.addEventListener('click', event => {
    const frame = document.createElement('iframe');
    const videoId = event.currentTarget.dataset.youtube;
    frame.title = document.title;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.src = 'https://www.youtube-nocookie.com/embed/' + videoId + '?autoplay=1';
    const link = document.createElement('a');
    link.textContent = '在 YouTube 上观看 ↗';
    link.href = 'https://www.youtube.com/watch?v=' + videoId;
    link.target = '_blank';
    link.rel = 'noopener';
    event.currentTarget.parentElement.replaceChildren(frame, link);
  });
})();
