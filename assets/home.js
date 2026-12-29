(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const query = $('#query');
  const cards = $('#cards');
  const sort = $('#sort');
  const topics = all('[data-topic]');
  const views = all('[data-view]');
  const feature = $('#feature');
  const stories = all('.story');
  const about = $('#about');
  const normalize = value => value.normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
  const entries = all('.entry').map(node => {
    const texts = window.homeSearch[node.dataset.id];
    const tags = node.dataset.topics.split('|');
    const title = normalize(node.querySelector('.card-text').textContent);
    const heading = title + ' ' + normalize(tags.join(' '));
    return {node, tags, title, texts, index: heading + ' ' + normalize(texts.join(' '))};
  });
  let active = '';
  let slide = 0;
  let lastOrder = 'recent';
  let explicitOrder = '';

  function changeStory(step) {
    slide = (slide + step + stories.length) % stories.length;
    stories.forEach((link, i) => {
      link.inert = i !== slide;
      link.setAttribute('aria-hidden', String(i !== slide));
    });
    $('#current').textContent = String(slide + 1).padStart(2, '0');
  }
  $('.pager').hidden = stories.length < 2;
  $('#prev-story').onclick = () => changeStory(-1);
  $('#next-story').onclick = () => changeStory(1);

  function setLayout(value) {
    cards.dataset.layout = value;
    views.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === value)));
  }

  // Keep the search and selection on browser Back, including in file:// previews.
  function save() {
    const params = new URLSearchParams();
    if (query.value) params.set('q', query.value);
    if (active) params.set('topic', active);
    if (explicitOrder) params.set('order', explicitOrder);
    if (cards.dataset.layout === 'list') params.set('view', 'list');
    const fragment = params.toString();
    if (location.hash.slice(1) !== fragment) {
      history.replaceState(null, '', location.href.split('#')[0] + (fragment ? '#' + fragment : ''));
    }
  }

  function orderEntries(words) {
    const relevance = sort.querySelector('[value=relevance]');
    relevance.hidden = !words.length;
    const mode = explicitOrder || (words.length ? 'relevance' : 'recent');
    sort.value = mode;
    if (mode === lastOrder && mode !== 'relevance') return;
    lastOrder = mode;
    if (mode === 'relevance') {
      const phrase = words.join(' ');
      for (const article of entries) {
        // Prefer a title match over a passing reference in the body.
        article.rank = article.title.includes(phrase) ? 4 :
          words.every(word => article.title.includes(word)) ? 3 :
          article.index.includes(phrase) ? 2 : 1;
      }
    }
    entries.sort((first, second) => {
      if (mode === 'relevance' && first.rank !== second.rank) return second.rank - first.rank;
      const a = first.node, b = second.node;
      const byIndex = Number(a.dataset.id) - Number(b.dataset.id);
      if (lastOrder === 'original') return byIndex;
      const ad = a.dataset.date, bd = b.dataset.date;
      if (!ad || !bd) return Number(!ad) - Number(!bd) || byIndex;
      return ad.localeCompare(bd) * (lastOrder === 'oldest' ? 1 : -1) || byIndex;
    });
    cards.append(...entries.map(entry => entry.node));
  }

  function excerpt(entry, term) {
    const block = entry.node.querySelector('.excerpt');
    block.replaceChildren();
    block.hidden = true;
    if (!term) return;
    for (const text of entry.texts) {
      const at = text.toLowerCase().indexOf(term);
      if (at < 0) continue;
      const mark = document.createElement('mark');
      mark.textContent = text.slice(at, at + term.length);
      block.append((at > 16 ? '…' : '') + text.slice(Math.max(0,at-16),at),
        mark, text.slice(at + term.length, at + term.length + 64) + '…');
      block.hidden = false;
      break;
    }
  }

  function filter() {
    const words = normalize(query.value).split(' ').filter(Boolean);
    const filtered = Boolean(active || words.length);
    feature.hidden = filtered;
    $('#results').hidden = !filtered;
    $('#clear').hidden = !query.value;
    $('.search kbd').hidden = !!query.value;
    topics.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.topic === active)));
    orderEntries(words);
    let count = 0;
    for (const entry of entries) {
      const show = (!active || entry.tags.includes(active)) && words.every(word => entry.index.includes(word));
      entry.node.hidden = !show;
      if (!show) continue;
      count++;
      const phrase = words.join(' ');
      const matchedTopic = entry.tags.find(tag => words.includes(normalize(tag)));
      entry.node.querySelector('.card-meta span').textContent = active || matchedTopic || entry.tags[0];
      const inBody = words.find(word => !entry.title.includes(word));
      excerpt(entry, inBody && entry.index.includes(phrase) ? phrase : inBody);
    }
    $('#matches').textContent = '找到 ' + count + ' 篇文章';
    $('#empty').hidden = count !== 0;
    cards.hidden = !count;
  }

  function refresh() {
    filter();
    save();
  }
  function restore() {
    const params = new URLSearchParams(location.hash.slice(1));
    active = topics.find(button => button.dataset.topic === params.get('topic'))?.dataset.topic || '';
    query.value = params.get('q') || '';
    const order = params.get('order');
    explicitOrder = ['recent','oldest','original'].includes(order) ? order : '';
    setLayout(params.get('view') === 'list' ? 'list' : 'grid');
    filter();
  }
  restore();
  window.addEventListener('pageshow', event => { if (event.persisted) restore(); });
  window.addEventListener('hashchange', restore);
  query.addEventListener('input', refresh);
  sort.addEventListener('change', () => {
    explicitOrder = sort.value === 'relevance' ? '' : sort.value;
    refresh();
  });
  views.forEach(button => { button.onclick = () => { setLayout(button.dataset.view); save(); }; });
  topics.forEach(button => {
    button.onclick = () => {
      active = button.dataset.topic;
      refresh();
      // When bringing the featured article back, keep the filters within reach.
      if (feature.hidden) window.scrollTo(0,0);
      else if ($('#articles').getBoundingClientRect().top > innerHeight - 140) {
        $('#articles').scrollIntoView();
      }
    };
  });
  $('#reset').onclick = () => {
    active = '';
    query.value = '';
    refresh();
    topics[0].focus({preventScroll: true});
    window.scrollTo(0,0);
  };
  $('#clear').onclick = () => { query.value = ''; refresh(); query.focus(); };
  query.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      if (query.value) $('#clear').click();
      else query.blur();
    }
    if (event.key === 'Enter') $('.entry:not([hidden]) a')?.click();
  });
  document.addEventListener('keydown', event => {
    if (event.key === '/' && !about.open && !event.ctrlKey && !event.altKey && !event.metaKey &&
        document.activeElement !== query) {
      event.preventDefault();
      query.focus();
      query.select();
    }
  });
  $('footer a[href="#top"]').onclick = event => {
    event.preventDefault();
    window.scrollTo(0,0);
    $('#browse').focus({preventScroll:true});
  };
  $('#browse').onclick = event => {
    event.preventDefault();
    $('#articles').scrollIntoView();
    topics.find(button => button.dataset.topic === active).focus({preventScroll:true});
  };
  all('[data-about]').forEach(button => { button.onclick = () => about.showModal(); });
  about.addEventListener('click', event => {
    if (event.target !== about) return;
    const rect = about.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) about.close();
  });
})();
