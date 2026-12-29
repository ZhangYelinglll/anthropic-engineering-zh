(() => {
  for (const pair of document.querySelectorAll('.doc-table')) {
    const [zh, en] = pair.querySelectorAll('table');
    if (zh.rows.length !== en.rows.length) continue;
    pair.style.setProperty('--rows', zh.rows.length);
    pair.dataset.aligned = '';
  }
  for (const button of document.querySelectorAll('.doc-example button')) {
    let timer;
    function label() {
      button.textContent = document.documentElement.dataset.view === 'en' ? 'Copy code' : '复制代码';
      button.setAttribute('aria-label', button.textContent);
    }
    button.addEventListener('click', async () => {
      const code = button.closest('figure').querySelector('code');
      let copied;
      try {
        await navigator.clipboard.writeText(code.textContent);
        copied = true;
      } catch {
        const selection = getSelection();
        selection.selectAllChildren(code);
        copied = document.execCommand('copy');
        if (copied) selection.removeAllRanges();
      }
      button.textContent = document.documentElement.dataset.view === 'en'
        ? (copied ? 'Copied' : 'Copy selected text')
        : (copied ? '已复制' : '请复制所选文本');
      clearTimeout(timer);
      timer = setTimeout(label, 1500);
    });
    for (const mode of document.querySelectorAll('[data-mode]')) mode.addEventListener('click', label);
  }
})();
