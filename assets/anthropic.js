/* Local interactions shared by the archived research articles. */
(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const el = (tag, cls, label) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (label) node.textContent = label;
    return node;
  };
  const page = document.documentElement;
  const header = $('[data-site-nav]');
  const mobile = $('button[aria-label="Open menu"]', header);
  const articles = window.articles || [];
  const localLink = href => articles.find(a => href === '/research/' + a.url.replace(/\.html$/, ''))?.url
    || new URL(href, 'https://www.anthropic.com').href;
  const arrow = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor"><path d="M5.5 7.5 10 12.5 14.5 7.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const cross = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" stroke="currentColor"><path d="M4.5 4.5l11 11m0-11-11 11" stroke-linecap="round"/></svg>';
  function disclosure(button, panel, open) {
    button.setAttribute('aria-expanded', String(open));
    button.toggleAttribute('data-panel-open', open);
    panel.hidden = !open;
    panel.toggleAttribute('data-open', open);
  }

  const logo = $('.ZrbDXq_logo-lottie');
  const shortMark = $('.dU5k9q_logoAbbreviated');
  logo.append($('.dU5k9q_logoWordmark').cloneNode(true), shortMark.cloneNode(true));
  $('.ZrbDXq_logo-static')?.remove();
  const copyright = $('.dU5k9q_sidebarDetails > div');
  if (copyright.textContent.trim().endsWith('Anthropic PBC')) {
    copyright.append('. Services in the EU are provided by Anthropic Ireland Limited.');
  }

  const chapters = $('.otSNYa_Accordion');
  const trigger = chapters && $('.otSNYa_Trigger', chapters);
  const panel = el('div', 'otSNYa_Panel');
  panel.innerHTML = '<div class="otSNYa_PanelScroll"><nav aria-label="Table of contents"></nav></div>';
  panel.id = 'chapter-menu';
  trigger?.setAttribute('aria-controls', panel.id);
  const list = $('.F4VsqW_List')?.cloneNode(true) || el('ol');
  for (const n of [list, ...all('[class]', list)]) n.className = n.className.replaceAll('F4VsqW_', 'mHAjEq_');
  $('nav', panel).append(list);
  $('.otSNYa_Item')?.append(panel);
  const entries = all('a', list);
  const headings = entries.map(link => document.getElementById(link.hash.slice(1)));
  function toggleContents(open) {
    if (!trigger) return;
    disclosure(trigger, panel, open);
    if (open) $('.otSNYa_PanelScroll', panel).scrollTop = Math.max(0, entries[current].offsetTop - 48);
  }
  panel.hidden = true;
  toggleContents(false);
  trigger?.addEventListener('click', () => toggleContents(panel.hidden));
  document.addEventListener('click', event => {
    if (!panel.hidden && !trigger.contains(event.target)) toggleContents(false);
  });
  let current = -1;
  function followReading() {
    logo.classList.toggle('is-compact', scrollY > 60);
    if (!chapters || !entries.length) return;
    const hideBar = matchMedia('(min-width: 1440px)').matches &&
      ($('.F4VsqW_List')?.getBoundingClientRect().bottom ?? 0) > header.offsetHeight;
    chapters.toggleAttribute('data-hidden', hideBar);
    if (hideBar && !panel.hidden) toggleContents(false);
    const top = header.offsetHeight + chapters.offsetHeight + 28;
    const i = Math.max(0, headings.findLastIndex(h => h && h.getBoundingClientRect().top <= top));
    if (i === current) return;
    current = i;
    entries.forEach((link, index) => {
      link.classList.toggle('mHAjEq_Active', index === i);
      if (index === i) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    $('.otSNYa_TriggerNumber', trigger).textContent = $('.mHAjEq_Number', entries[i]).textContent;
    $('.t8BUuq_content', trigger).textContent = $('.mHAjEq_Text', entries[i]).textContent;
  }
  function resize() {
    page.style.setProperty('--site-header-width', header.offsetWidth + 'px');
    page.style.setProperty('--site-header-height', header.offsetHeight + 'px');
    page.style.setProperty('--toc-bar-height', (chapters?.offsetHeight || 0) + 'px');
    followReading();
  }
  resize();
  addEventListener('scroll', followReading, { passive: true });
  addEventListener('resize', resize);
  addEventListener('load', resize);
  document.fonts.ready.then(resize);

  $('.ZRjNxq_TopicSeeMore')?.addEventListener('click', event => {
    all('.ZRjNxq_HiddenTopic, .ZRjNxq_ThirdTopic').forEach(li => li.className = '');
    event.currentTarget.remove();
  });
  $('[aria-label="Play video"]')?.addEventListener('click', event => {
    const video = el('iframe');
    video.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    video.title = $('h1').textContent;
    const videoId = event.currentTarget.dataset.youtube || '2MJDdzSXL74';
    video.src = 'https://www.youtube-nocookie.com/embed/' + videoId + '?autoplay=1';
    event.currentTarget.closest('._BfwWW_cover').replaceWith(video);
  });

  // Preserve the reader's place when swapping the cover and the compact title.
  const focus = mobile.cloneNode(false);
  focus.classList.add('focus-toggle');
  focus.setAttribute('aria-label', 'Enter focus mode');
  focus.removeAttribute('aria-expanded');
  focus.removeAttribute('aria-haspopup');
  focus.innerHTML = '<span class="f9ZZrG_icon"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor"><path d="M2.75 9C6 3 14 3 17.25 9Q18 10 17.25 11C14 17 6 17 2.75 11Q2 10 2.75 9Z"/><circle cx="10" cy="10" r="2.5"/></svg></span>';
  mobile.before(focus);
  const exit = el('button', '_3I4tGq_focusLogo');
  exit.setAttribute('aria-label', 'Exit focus mode');
  exit.append(shortMark.cloneNode(true));
  $('.UTJ3Tq_start').append(exit);
  const original = $('.VYxBBq_Header');
  const simple = el('header', '_1OYs8W_Header');
  simple.innerHTML = '<div class="_1OYs8W_Container"><div class="_1OYs8W_Content"><h1 class="_1OYs8W_Title"></h1></div></div>';
  $('h1', simple).textContent = $('h1', original).textContent;
  function toggleFocus(enabled) {
    const content = $('.EaEYjq_ContentWrapper');
    const before = content.getBoundingClientRect().top;
    document.body.classList.toggle('read-focus', enabled);
    header.dataset.focusMode = String(enabled);
    focus.setAttribute('aria-label', (enabled ? 'Exit' : 'Enter') + ' focus mode');
    const next = enabled ? 'primary' : 'tertiary';
    focus.classList.replace('f9ZZrG_variant-' + focus.dataset.variant, 'f9ZZrG_variant-' + next);
    focus.dataset.variant = next;
    if (enabled) original.replaceWith(simple);
    else simple.replaceWith(original);
    if (before < 150) scrollBy(0, content.getBoundingClientRect().top - before);
    else scrollTo(0, 0);
    resize();
  }
  focus.onclick = () => toggleFocus(original.isConnected);
  exit.onclick = () => toggleFocus(false);
  matchMedia('(min-width:1280px)').addEventListener('change', e => {
    if (!e.matches && simple.isConnected) toggleFocus(false);
  });

  // Static navigation labels from the public pages.
  const groups = {
    "Research": [
      [
        [
          "Overview",
          "/research"
        ],
        [
          "Alignment",
          "/research/team/alignment"
        ],
        [
          "Interpretability",
          "/research/team/interpretability"
        ],
        [
          "Engineering",
          "/engineering"
        ],
        [
          "Science",
          "/science"
        ]
      ],
      [
        [
          "The Anthropic Institute",
          "/institute"
        ],
        [
          "Economics",
          "/research/team/economics"
        ],
        [
          "Frontier Red Team",
          "/research/team/frontier-red-team"
        ],
        [
          "Societal Impacts",
          "/research/team/societal-impacts"
        ]
      ]
    ],
    "Policy": [
      [
        [
          "Overview",
          "/policy"
        ],
        [
          "Policy on the AI Exponential",
          "/policy-on-the-ai-exponential"
        ]
      ]
    ],
    "Commitments": [
      [
        [
          "Claude’s Constitution",
          "/constitution"
        ],
        [
          "Beneficial Deployments",
          "/beneficial-deployments"
        ],
        [
          "Responsible Scaling Policy",
          "/responsible-scaling-policy"
        ],
        [
          "Frontier Safety Roadmap",
          "/responsible-scaling-policy/roadmap"
        ]
      ],
      [
        [
          "Transparency",
          "/transparency"
        ],
        [
          "Threat Intelligence",
          "/threat-intelligence"
        ]
      ]
    ],
    "Company": [
      [
        [
          "About us",
          "/company"
        ],
        [
          "Leadership",
          "/company/leadership"
        ],
        [
          "Public benefit report",
          "/public-benefit-report"
        ],
        [
          "Customers",
          "https://claude.com/customers"
        ],
        [
          "Inside Anthropic",
          "/podcast"
        ]
      ],
      [
        [
          "Careers",
          "/careers"
        ],
        [
          "Events",
          "/events"
        ]
      ],
      [
        [
          "Claude Corps",
          "/claude-corps"
        ],
        [
          "Economic Futures",
          "/economic-futures"
        ]
      ]
    ],
    "Products": [
      [
        [
          "Claude",
          "https://claude.com/product/overview"
        ],
        [
          "Claude Code",
          "https://claude.com/product/claude-code"
        ],
        [
          "Claude Code Enterprise",
          "https://claude.com/product/claude-code/enterprise"
        ],
        [
          "Claude Cowork",
          "https://claude.com/product/cowork"
        ],
        [
          "@Claude",
          "https://claude.com/product/tag"
        ],
        [
          "Claude Design",
          "https://claude.com/product/design"
        ],
        [
          "Claude Duet",
          "https://claude.com/product/claude-duet"
        ],
        [
          "Claude Science",
          "https://claude.com/product/claude-science"
        ],
        [
          "Claude Security",
          "https://claude.com/product/claude-security"
        ],
        [
          "Claude for Chrome",
          "https://claude.com/claude-for-chrome"
        ],
        [
          "Claude for Microsoft 365",
          "https://claude.com/claude-for-microsoft-365"
        ],
        [
          "Skills",
          "https://www.claude.com/skills"
        ],
        [
          "Pricing",
          "https://claude.com/pricing#api"
        ],
        [
          "Claude Platform",
          "https://claude.com/platform/api"
        ]
      ]
    ],
    "Models": [
      [
        [
          "Mythos",
          "/claude/mythos"
        ],
        [
          "Fable",
          "/claude/fable"
        ],
        [
          "Opus",
          "/claude/opus"
        ],
        [
          "Sonnet",
          "/claude/sonnet"
        ],
        [
          "Haiku",
          "/claude/haiku"
        ]
      ]
    ],
    "Solutions": [
      [
        [
          "AI agents",
          "https://claude.com/solutions/agents"
        ],
        [
          "Code modernization",
          "https://claude.com/solutions/code-modernization"
        ],
        [
          "Coding",
          "https://claude.com/solutions/coding"
        ],
        [
          "Customer support",
          "https://claude.com/solutions/customer-support"
        ],
        [
          "Cybersecurity",
          "https://claude.com/solutions/cybersecurity"
        ],
        [
          "Enterprise",
          "https://claude.com/solutions/enterprise"
        ],
        [
          "Financial advisors",
          "https://claude.com/solutions/financial-advisors"
        ],
        [
          "Financial services",
          "https://claude.com/solutions/financial-services"
        ],
        [
          "Government",
          "https://claude.com/solutions/government"
        ],
        [
          "Healthcare",
          "https://claude.com/solutions/healthcare"
        ],
        [
          "Higher education",
          "https://claude.com/solutions/education"
        ],
        [
          "K-12 teachers",
          "https://claude.com/solutions/teachers"
        ],
        [
          "Legal",
          "https://claude.com/solutions/legal"
        ],
        [
          "Life sciences",
          "https://claude.com/solutions/life-sciences"
        ],
        [
          "Nonprofits",
          "https://claude.com/solutions/nonprofits"
        ],
        [
          "Sales",
          "https://claude.com/solutions/sales"
        ],
        [
          "Small business",
          "https://claude.com/solutions/small-business"
        ]
      ]
    ],
    "Help and security": [
      [
        [
          "Availability",
          "/legal/supported-regions"
        ],
        [
          "Check files",
          "https://claude.com/check-files"
        ],
        [
          "Regional compliance",
          "https://claude.com/regional-compliance"
        ],
        [
          "Report abuse",
          "https://claude.com/form/anthropic-content-reporting"
        ]
      ],
      [
        [
          "Security and compliance",
          "https://trust.anthropic.com/"
        ],
        [
          "Status",
          "https://status.anthropic.com/"
        ],
        [
          "Support center",
          "https://support.claude.com/en/"
        ]
      ]
    ],
    "Terms and policies": [
      [
        [
          "Privacy policy",
          "/legal/privacy"
        ],
        [
          "Responsible disclosure policy",
          "/responsible-disclosure-policy"
        ],
        [
          "Terms of service: Consumer",
          "/legal/consumer-terms"
        ],
        [
          "Terms of service: Commercial",
          "/legal/commercial-terms"
        ]
      ],
      [
        [
          "Legal center",
          "/legal"
        ],
        [
          "Consumer health data privacy policy",
          "/legal/consumer-health-data-privacy-policy"
        ],
        [
          "Usage policy",
          "/legal/aup"
        ],
        [
          "Terms of service: US K-12",
          "/legal/k12-terms"
        ]
      ]
    ],
    "Try Claude": [
      [
        [
          "Claude AI",
          "https://claude.ai/"
        ],
        [
          "Console",
          "https://platform.claude.com/login?returnTo=%2F%3F"
        ]
      ]
    ]
  };
  const featured = [
    [
      "Tools for building a golden library for all of mathematics",
      "/research/tools-for-a-golden-library",
      "Dec 23, 2026",
      "15.webp",
      3
    ],
    [
      "Will Claude discover dark matter? No, but it can help (a lot)",
      "/research/will-claude-discover-dark-matter",
      "Dec 22, 2026",
      "16.webp",
      3
    ],
    [
      "OSS Scanner: Early results and updates",
      "/research/oss-scanner-dec-2026",
      "Dec 22, 2026",
      "17.webp",
      3
    ],
    [
      "How AI is changing AI research",
      "/research/ai-changing-ai-research",
      "Dec 21, 2026",
      "18.webp",
      3
    ],
    [
      "Introducing Claude Opus 5.6 and Claude Sonnet 5.6",
      "/claude-opus-5-6-and-sonnet-5-6",
      "Dec 21, 2026",
      "19.webp",
      5
    ]
  ];
  const asset = name => 'assets/anthropic-nav/' + name;
  const diagram = $('._74-EFW_container');
  if (diagram) {
    // Use the source SVG and its links, including localized paths in the Chinese edition.
    const card = $('.yApI1G_card');
    const nodes = all('a[data-credits]', diagram);
    const images = all('image', diagram).slice(1);
    function preview(node, index) {
      const link = $('a', card);
      link.textContent = node.getAttribute('aria-label');
      link.href = node.getAttribute('href');
      $('header > div', card).replaceChildren(...node.dataset.credits.split('|').map(t => el('p', '', t)));
      images.forEach((image, i) => image.parentNode.classList.toggle('related-active', i === index));
    }
    nodes.forEach((node, i) => {
      node.onfocus = node.onmouseenter = () => preview(node, i);
    });
    const panel = $('.yApI1G_panel');
    panel.onmouseleave = () => preview(nodes[0], -1);
    panel.onfocusout = event => {
      if (!panel.contains(event.relatedTarget)) preview(nodes[0], -1);
    };
  }

  function anchor(name, path, cls) {
    const link = el('a', cls, name);
    link.href = localLink(path);
    return link;
  }
  all('.dU5k9q_trigger').forEach((btn, i) => {
    const group = Object.values(groups)[i];
    const panel = el('div', 'dU5k9q_panel');
    panel.id = 'footer-links-' + i;
    btn.setAttribute('aria-controls', panel.id);
    const list = el('ul', 'dU5k9q_subsections');
    group.flat().forEach(([name, path]) => {
      const li = el('li', 'dU5k9q_subsection');
      const link = anchor(name, path);
      if (path === '/research') link.textContent = 'Research';
      li.append(link);
      list.append(li);
    });
    panel.append(list);
    btn.closest('.dU5k9q_accordionItem').append(panel);
    disclosure(btn, panel, false);
    btn.onclick = () => disclosure(btn, panel, panel.hidden);
  });

  // Header popovers and keyboard navigation.
  const popover = el('div', '_4mzI4G_positioner');
  let active, timer;
  function closePopup() {
    clearTimeout(timer);
    popover.remove();
    active?.removeAttribute('data-popup-open');
    active?.setAttribute('aria-expanded', 'false');
    active = null;
  }
  function delayClose() { timer = setTimeout(closePopup, 165); }
  function showPopup(button, group, takeFocus) {
    closePopup();
    active = button;
    button.setAttribute('data-popup-open', '');
    button.setAttribute('aria-expanded', 'true');
    const box = el('div', '_4mzI4G_popup');
    box.setAttribute('role', 'menu');
    box.setAttribute('aria-labelledby', button.id);
    box.style.setProperty('--nav-dropdown-columns', group.length);
    group.forEach((column, i) => {
      const col = el('div', '_4mzI4G_column');
      if (group === groups.Company) col.append(el('div', 'tOQyXa_caption-1 _4mzI4G_columnHeading',
        ['Who we are', 'Join us', 'Programs'][i]));
      for (const [label, href] of column) {
        const a = anchor('', href, '_4mzI4G_item');
        a.setAttribute('role', 'menuitem');
        a.append(el('span', 'tOQyXa_caption-1 _4mzI4G_itemLabel', label));
        col.append(a);
      }
      box.append(col);
    });
    popover.replaceChildren(box);
    document.body.append(popover);
    const r = button.getBoundingClientRect();
    const x = r.x < innerWidth / 2 ? r.left - 8 : r.right - box.offsetWidth + 8;
    popover.style.left = Math.max(8, Math.min(x, page.clientWidth - box.offsetWidth - 8)) + 'px';
    popover.style.top = r.bottom + 'px';
    if (takeFocus) $('a', box).focus();
  }
  const headerGroups = [groups.Research, groups.Policy, groups.Commitments, groups.Company, groups['Try Claude']];
  all('._4mzI4G_trigger', header).forEach((button, i) => {
    const open = focus => showPopup(button, headerGroups[i], focus);
    button.onpointerenter = e => { if (e.pointerType === 'mouse') open(false); };
    button.onpointerleave = delayClose;
    button.onclick = event => open(!event.detail);
    button.onkeydown = event => {
      if (event.key === 'ArrowDown') { event.preventDefault(); open(true); }
    };
  });
  popover.onpointerenter = () => clearTimeout(timer);
  popover.onpointerleave = delayClose;
  popover.onkeydown = event => {
    if (!['ArrowDown','ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    const links = all('a', popover);
    const i = links.indexOf(document.activeElement);
    links[(i + (event.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length].focus();
  };
  document.addEventListener('pointerdown', e => {
    if (active && !active.contains(e.target) && !popover.contains(e.target)) closePopup();
  });
  addEventListener('resize', closePopup);
  addEventListener('scroll', closePopup, { passive: true });

  function menuGroup(title, columns, kind) {
    const item = el('div', kind === 'more' ? 'OU0HOa_moreGroup' : '');
    const head = el('h3', 'OU0HOa_header');
    const button = el('button', 'OU0HOa_' + kind + 'Trigger');
    button.append(el('span', 'OU0HOa_' + kind + 'Label', title));
    button.insertAdjacentHTML('beforeend', arrow);
    const content = el('div', 'OU0HOa_panel');
    const panel = el('div', 'bBp9FW_root OU0HOa_' + (kind === 'more' ? 'moreContent' : 'mainGroup'));
    const cols = el('div', 'bBp9FW_columns');
    cols.style.setProperty('--menu-group-columns', columns.length);
    for (const column of columns) {
      const col = el('div', 'bBp9FW_column');
      const list = el('ul', 'bBp9FW_links');
      for (const [text, url] of column) {
        const li = el('li', 'bBp9FW_item');
        li.append(anchor(text, url, 'bBp9FW_link tOQyXa_caption-1'));
        list.append(li);
      }
      col.append(list);
      cols.append(col);
    }
    panel.append(cols);
    content.append(panel);
    head.append(button);
    item.append(head, content);
    disclosure(button, content, false);
    button.onclick = () => disclosure(button, content, content.hidden);
    return item;
  }
  const menu = el('div', 'A1YAyq_popup theme-slate');
  menu.setAttribute('role', 'dialog');
  menu.setAttribute('aria-modal', 'true');
  menu.setAttribute('aria-label', 'Menu');
  function closeMenu() {
    menu.remove();
    for (const node of [header, $('main'), $('footer')]) node.inert = false;
    document.body.style.overflow = '';
    mobile.setAttribute('aria-expanded', 'false');
    mobile.focus({ preventScroll: true });
  }
  mobile.onclick = () => {
    closePopup();
    toggleContents(false);
    menu.innerHTML = `<div class="A1YAyq_bar"><a class="A1YAyq_logo" aria-label="Anthropic" href="https://www.anthropic.com/"></a></div>
      <div class="A1YAyq_scrollArea"><div class="A1YAyq_viewport"><div class="A1YAyq_content">
        <div class="OU0HOa_root OU0HOa_withFeatured"><nav class="OU0HOa_nav" aria-label="Menu">
          <div class="OU0HOa_main"></div>
          <section aria-label="Featured" class="HhA2_a_root OU0HOa_featured" data-kind="articles"><div class="HhA2_a_viewport"><div class="HhA2_a_track"></div></div></section>
          <div class="OU0HOa_end"><div class="OU0HOa_more"></div><div class="OU0HOa_footer"><div class="OU0HOa_ctas"></div></div></div>
        </nav></div>
      </div></div></div>`;
    $('.A1YAyq_logo', menu).append(shortMark.cloneNode(true));
    const close = mobile.cloneNode(false);
    close.setAttribute('aria-label', 'Close menu');
    close.removeAttribute('aria-expanded');
    close.removeAttribute('aria-haspopup');
    close.innerHTML = cross;
    close.onclick = closeMenu;
    $('.A1YAyq_bar', menu).append(close);
    const main = $('.OU0HOa_main', menu);
    for (const [name, path] of [['Home','/'],['News','/news']]) {
      const a = anchor('', path, 'OU0HOa_mainLink');
      a.append(el('span', 'OU0HOa_mainLabel', name));
      main.append(a);
    }
    Object.entries(groups).slice(0, 9).forEach(([label, columns], i) => {
      const target = i < 4 ? main : $('.OU0HOa_more', menu);
      target.append(menuGroup(label, columns, i < 4 ? 'main' : 'more'));
    });
    for (const [title, href, date, img, span] of featured) {
      const slide = el('div', 'HhA2_a_slide');
      slide.style.setProperty('--menu-featured-span', span);
      const card = anchor('', href, 'HhA2_a_card');
      const picture = el('span', 'HhA2_a_picture');
      const image = el('img', 'HhA2_a_image');
      image.alt = '';
      image.src = asset(img);
      picture.append(image);
      card.append(el('span','tOQyXa_caption-1 HhA2_a_meta', date), picture, el('span','tOQyXa_headline-6 HhA2_a_title', title));
      slide.append(card);
      $('.HhA2_a_track', menu).append(slide);
    }
    for (const [label, path] of [['Try Claude','https://claude.ai/'],['Contact Sales','https://claude.com/contact-sales'],['Download app','https://claude.com/download']]) {
      $('.OU0HOa_ctas', menu).append(anchor(label, path, 'f9ZZrG_button f9ZZrG_corner-full f9ZZrG_variant-tertiary f9ZZrG_size-small'));
    }
    const socials = $('.dU5k9q_socialIcons').cloneNode(true);
    socials.className = 'OU0HOa_socials';
    $('.OU0HOa_footer', menu).append(socials);
    document.body.append(menu);
    document.body.style.overflow = 'hidden';
    mobile.setAttribute('aria-expanded', 'true');
    close.focus();
    for (const node of [header, $('main'), $('footer')]) node.inert = true;
  };

  // The local search index contains only the archived articles and headings.
  const search = $('a[aria-label="Search"]', header);
  const lens = search.innerHTML;
  const input = $('input[name=q]', header);
  const results = el('div', 'article-search');
  const resultsList = el('div', 'tOQyXa_caption-1');
  results.append(resultsList);
  function filterArticles() {
    const query = input.value.toLocaleLowerCase().trim();
    resultsList.replaceChildren();
    for (const article of articles) {
      for (const item of query ? [article, ...article.headings] : [article]) {
        if (!item.title.toLocaleLowerCase().includes(query)) continue;
        const a = el('a', 'tOQyXa_headline-6', item.title);
        a.href = item.url;
        a.append(el('small', 'tOQyXa_caption-1', item === article ? article.date : article.title));
        resultsList.append(a);
      }
    }
    resultsList.prepend(el('p', '', resultsList.childElementCount ? 'Articles' : 'No results'));
  }
  function toggleSearch(open) {
    closePopup();
    $('.Z2kMRa_root', header).dataset.open = String(open);
    $('.Z2kMRa_idle', header).inert = open;
    $('.Z2kMRa_search', header).inert = !open;
    search.innerHTML = open ? cross : lens;
    search.setAttribute('aria-label', open ? 'Close search' : 'Search');
    input.value = '';
    input.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) {
      document.body.append(results);
      filterArticles();
      input.focus();
    } else {
      results.remove();
      search.focus({ preventScroll: true });
    }
  }
  search.onclick = e => { e.preventDefault(); toggleSearch(!results.isConnected); };
  input.oninput = filterArticles;
  input.onkeydown = e => {
    if (e.key === 'Enter') $('a', results)?.click();
    if (e.key === 'ArrowDown') $('a', results)?.focus();
  };
  results.onclick = e => { if (e.target.closest('a')) toggleSearch(false); };
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (menu.isConnected) closeMenu();
    else if (results.isConnected) toggleSearch(false);
    else if (active) { active.focus(); closePopup(); }
    else if (!panel.hidden) { toggleContents(false); trigger.focus(); }
    else if (simple.isConnected) toggleFocus(false);
  });
})();
