// The research pages fold tall examples into a 300px scroll area.
(() => {
  const limit = 300;

  async function copySnippet(code) {
    try {
      await navigator.clipboard.writeText(code.textContent);
      return true;
    } catch {
      // A file:// preview or a denied clipboard permission may require manual copying.
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      if (!document.execCommand('copy')) return false;
      selection.removeAllRanges();
      return true;
    }
  }

  function addScrollThumb(area, viewport) {
    const track = document.createElement('div');
    track.className = 'PbWBnq_Scrollbar';
    track.style.cssText = 'position:absolute;inset:0 0 0 auto;touch-action:none;user-select:none';
    track.setAttribute('aria-hidden', 'true');
    const thumb = document.createElement('div');
    thumb.className = 'PbWBnq_Thumb';
    track.append(thumb);
    area.append(track);

    const sync = () => {
      const ratio = viewport.clientHeight / viewport.scrollHeight;
      track.style.display = ratio < 1 ? '' : 'none';
      thumb.style.height = ratio * 100 + '%';
      thumb.style.transform = 'translateY(' + viewport.scrollTop * track.clientHeight / viewport.scrollHeight + 'px)';
      viewport.tabIndex = ratio < 1 || viewport.scrollWidth > viewport.clientWidth ? 0 : -1;
    };

    let hideTimer;
    area.addEventListener('pointerenter', () => track.toggleAttribute('data-hovering', true));
    area.addEventListener('pointerleave', () => track.removeAttribute('data-hovering'));
    viewport.addEventListener('scroll', () => {
      sync();
      track.toggleAttribute('data-scrolling', true);
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => track.removeAttribute('data-scrolling'), 500);
    });
    let offset;
    const seek = event => {
      const top = event.clientY - track.getBoundingClientRect().top - offset;
      viewport.scrollTop = top * viewport.scrollHeight / track.clientHeight;
    };
    track.addEventListener('pointerdown', event => {
      event.preventDefault();
      track.setPointerCapture(event.pointerId);
      offset = event.target === thumb ? event.clientY - thumb.getBoundingClientRect().top : thumb.clientHeight / 2;
      seek(event);
    });
    track.addEventListener('pointermove', event => {
      if (track.hasPointerCapture(event.pointerId)) seek(event);
    });
    new ResizeObserver(sync).observe(viewport);
    return sync;
  }

  for (const block of document.querySelectorAll('.PbWBnq_code-container')) {
    const code = block.querySelector('code');
    const area = block.querySelector('.PbWBnq_ScrollArea');
    const viewport = area.querySelector('.PbWBnq_Viewport');
    const content = viewport.querySelector('.PbWBnq_Content');
    const copy = block.querySelector('button[aria-label="Copy code"]');
    // Plain text samples without a toolbar display at their natural height.
    if (!copy) continue;
    const toggle = copy.cloneNode(false);
    const sync = addScrollThumb(area, viewport);
    let timer;
    copy.querySelector('span').setAttribute('aria-live', 'polite');
    copy.addEventListener('click', async () => {
      const success = await copySnippet(code);
      const label = copy.querySelector('span');
      label.textContent = success ? 'Copied' : 'Select and copy';
      clearTimeout(timer);
      timer = setTimeout(() => { label.textContent = 'Copy'; }, 1800);
    });

    function setExpanded(expanded) {
      area.classList.toggle('PbWBnq_ScrollArea--expanded', expanded);
      const label = expanded ? 'Collapse' : 'Expand';
      const arrows = expanded ? 'M5.5 3l4.5 5 4.5-5M5.5 17l4.5-5 4.5 5' : 'M5.5 7.5l4.5-5 4.5 5M5.5 12.5l4.5 5 4.5-5';
      toggle.setAttribute('aria-expanded', String(expanded));
      toggle.setAttribute('aria-label', label + ' code');
      toggle.innerHTML = `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="${arrows}"/></svg><span>${label}</span>`;
    }
    setExpanded(false);
    toggle.addEventListener('click', () => setExpanded(toggle.getAttribute('aria-expanded') === 'false'));
    new ResizeObserver(() => {
      const height = content.getBoundingClientRect().height;
      if (height > limit) {
        area.style.setProperty('--height', limit + 'px');
        area.style.setProperty('--height-expanded', height + 'px');
        if (!toggle.isConnected) copy.after(toggle);
      } else {
        area.style.removeProperty('--height');
        area.style.removeProperty('--height-expanded');
        toggle.remove();
      }
      sync();
    }).observe(content);
  }
})();
