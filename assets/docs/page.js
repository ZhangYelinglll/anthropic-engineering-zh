// The archived documentation has no network-backed search, feedback or chat.
(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const html = document.documentElement;
  const text = (en, zh) => html.lang === 'en' ? en : zh;
  const original = $('link[rel=canonical]').href;
  const toc = $('#table-of-contents-content');
  const links = all('a', toc);
  const headings = links.map(a => document.getElementById(a.hash.slice(1)));
  const trigger = $('#toc-collapse-toggle');
  const system = matchMedia('(prefers-color-scheme: dark)');

  function theme(value) {
    html.dataset.themePreference = value;
    const dark = value === 'dark' || (value === 'system' && system.matches);
    html.classList.toggle('dark', dark);
    html.classList.toggle('light', !dark);
    try { localStorage.setItem('reader.docs.theme', value); } catch {}
  }
  let preference;
  try { preference = localStorage.getItem('reader.docs.theme'); } catch {}
  theme(preference || 'system');
  system.addEventListener('change', () => theme(html.dataset.themePreference));

  let active;
  function follow() {
    const top = $('#navbar').getBoundingClientRect().bottom + 56;
    const current = Math.max(0, headings.findLastIndex(h => h.getBoundingClientRect().top <= top));
    if (active === current) return;
    active = current;
    links.forEach((link, index) => {
      const match = current === index;
      for (const cls of ['text-primary', 'dark:text-primary-light']) link.classList.toggle(cls, match);
      if (match) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
      for (const node of [link, link.parentElement]) {
        if (match) node.dataset.active = 'true';
        else delete node.dataset.active;
      }
      if (match) link.parentElement.dataset.activeDeepest = 'true';
      else delete link.parentElement.dataset.activeDeepest;
    });
    const target = links[current].getBoundingClientRect();
    const box = $('#table-of-contents [data-component-part="scroll-area-viewport"]');
    if (target.top < top || target.bottom > innerHeight - 40) {
      box.scrollTop += target.top - top - 80;
    }
  }
  addEventListener('scroll', follow, {passive:true});
  addEventListener('resize', follow);
  addEventListener('load', follow);
  headings.forEach(h => h.addEventListener('click', () => { location.hash = h.id; }));
  trigger.onclick = () => {
    const anchor = headings[active];
    const y = anchor.getBoundingClientRect().top;
    const hidden = html.classList.toggle('toc-collapsed');
    trigger.setAttribute('aria-expanded', String(!hidden));
    trigger.title = hidden ? text('Show table of contents', '显示目录') : text('Hide table of contents', '隐藏目录');
    trigger.setAttribute('aria-label', trigger.title);
    if (scrollY) scrollBy(0, anchor.getBoundingClientRect().top - y);
  };
  $('#table-of-contents button').onclick = () => scrollTo(0, 0);

  const popup = document.createElement('div');
  popup.className = 'docs-menu';
  popup.hidden = true;
  document.body.append(popup);
  let opener;
  function close() {
    popup.hidden = true;
    if (opener) opener.setAttribute('aria-expanded', 'false');
    opener = null;
  }
  function entry(parent, tag, label) {
    const child = document.createElement(tag);
    child.textContent = label;
    parent.append(child);
    return child;
  }
  function row(parent, label, action, detail) {
    const item = entry(parent, typeof action === 'function' ? 'button' : 'a', label);
    if (detail) entry(item, 'small', detail);
    if (typeof action === 'string') item.href = action;
    item.onclick = () => {
      close();
      if (typeof action === 'function') action();
    };
  }
  function menu(button, entries) {
    button.addEventListener('click', () => {
      if (button === opener) return close();
      close();
      opener = button;
      opener.setAttribute('aria-expanded', 'true');
      popup.replaceChildren();
      for (const [label, action, detail] of entries) {
        if (action) row(popup, label, action, detail);
        else entry(popup, 'strong', label);
      }
      const rect = button.getBoundingClientRect();
      popup.hidden = false;
      popup.style.left = Math.max(12, Math.min(rect.left, innerWidth - popup.offsetWidth - 12)) + 'px';
      popup.style.top = Math.max(8, Math.min(rect.bottom + 5, innerHeight - popup.offsetHeight - 12)) + 'px';
    });
  }
  document.addEventListener('pointerdown', e => {
    if (!popup.contains(e.target) && !opener?.contains(e.target)) close();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && opener) { opener.focus(); close(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); search(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'i') { e.preventDefault(); service(); }
  });
  addEventListener('resize', close);
  addEventListener('scroll', close, {passive:true});
  const langs = [['English', 'best-practices.html'], ['简体中文', 'best-practices.zh.html'], ['中英对照', 'best-practices.dual.html']];
  const themes = [[text('System', '跟随系统'), () => theme('system')], [text('Light', '浅色'), () => theme('light')], [text('Dark', '深色'), () => theme('dark')]];
  menu($('#localization-select-trigger'), langs);
  menu($('#theme-preference-menu-trigger'), themes);
  menu($('#navbar button:not([id])[aria-label]'), [...langs, ...themes, [text('Open Claude Code', '打开 Claude Code'), 'https://claude.ai/code']]);
  all('button[data-links]').forEach(button => menu(button, JSON.parse(button.dataset.links)));
  const sidebar = all('#sidebar [data-nav-href], #sidebar a[href]');
  for (const button of all('#sidebar button[data-nav-href]')) button.onclick = () => location.assign(button.dataset.navHref);
  menu($('#navbar button:not([id]):not([aria-label])'), [
    [text('On this page', '在此页面')],
    ...headings.map(h => [h.textContent, '#' + h.id]),
    [text('Documentation', '文档')],
    ...sidebar.map(el => [el.textContent, el.getAttribute('href') || el.dataset.navHref])
  ]);

  function modal(label) {
    close();
    const box = document.createElement('dialog');
    box.className = 'docs-menu';
    box.setAttribute('aria-label', label);
    document.body.append(box);
    box.addEventListener('close', () => box.remove());
    box.addEventListener('click', e => {
      if (e.target.closest('a')) box.close();
      if (e.target !== box) return;
      const r = box.getBoundingClientRect();
      if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) box.close();
    });
    return box;
  }
  function search() {
    const label = text('Search this page', '搜索本页');
    const box = modal(label);
    const input = entry(box, 'input', '');
    input.type = 'search';
    input.setAttribute('aria-label', label);
    input.placeholder = label;
    const results = entry(box, 'div', '');
    const areas = [$('#header'), ...headings];
    const sections = areas.map((el, i) => {
      let content = '';
      for (let node = i ? el.nextElementSibling : $('#content').firstElementChild;
           node && node !== areas[i+1]; node = node.nextElementSibling) content += node.textContent + ' ';
      return {id:el.id, label:i ? el.textContent : $('h1').textContent, content};
    });
    function update() {
      results.replaceChildren();
      const query = input.value.toLowerCase().trim();
      for (const {id,label,content} of sections) {
        const pos = content.toLowerCase().indexOf(query);
        if (pos < 0 && !label.toLowerCase().includes(query)) continue;
        row(results, label, '#' + id, query && pos >= 0 ? content.slice(Math.max(0, pos - 28), pos + 84) : '');
      }
      if (!results.childElementCount) entry(results, 'small', text('No results', '没有匹配项'));
    }
    input.oninput = update;
    input.onkeydown = e => {
      if (e.key === 'Enter') $('a', results)?.click();
      if (e.key === 'ArrowDown') $('a', results)?.focus();
    };
    update();
    box.showModal();
  }
  $('#search-bar-entry').onclick = $('#search-bar-entry-mobile').onclick = search;

  // Keep text local. Online services are opened only after the visitor follows a link.
  function service() {
    const label = text('Continue on Claude Code Docs', '前往 Claude Code 官方文档');
    const box = modal(label);
    entry(box, 'small', text('Assistant and feedback are available on the live site. Your text stays on this device.', '助手和反馈功能由官网提供。这里输入的内容只留在本机。'));
    row(box, label + ' ↗', original);
    row(box, text('Cancel', '取消'), () => box.close());
    box.showModal();
  }
  for (const button of all('#assistant-entry, #assistant-entry-mobile, [data-local-control=ask-assistant-code-block-button], [data-local-control=code-snippet-feedback-button]')) button.onclick = service;
  const question = $('[data-assistant-bar] textarea');
  const send = $('[data-assistant-bar] button');
  question.oninput = () => { send.disabled = !question.value.trim(); };
  question.onkeydown = event => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing && !send.disabled) {
      event.preventDefault();
      service();
    }
  };
  send.onclick = service;

  async function copy(value) {
    let ok;
    try {
      await navigator.clipboard.writeText(value);
      ok = true;
    } catch {
      const field = entry(document.body, 'textarea', value);
      field.style.cssText = 'position:fixed;top:0;left:-5000px';
      field.select();
      ok = document.execCommand('copy');
      field.remove();
    }
    const status = entry(document.body, 'div', ok ? text('Copied', '已复制') : text('Copy failed', '复制失败'));
    status.className = 'docs-status';
    status.setAttribute('role', 'status');
    setTimeout(() => status.remove(), 1500);
  }
  for (const block of all('.code-block')) {
    const button = $('button:not([data-local-control])', block);
    button.onclick = () => copy($('pre', block).textContent);
  }
  for (const group of all('[data-local-control=page-context-menu]')) {
    const button = $('[data-local-control=page-context-menu-button]', group);
    button.onclick = () => copy([$('h1').textContent, $('#header .prose').textContent, $('#content').innerText].join('\n\n'));
    menu($('button:not([data-local-control])', group), [
      [text('Copy link', '复制链接'), () => copy(original)],
      [text('Read side by side', '中英对照'), 'best-practices.dual.html'],
      [text('View as Markdown', '查看 Markdown'), original + '.md']
    ]);
  }
})();
