(() => {
  const { document, window } = globalThis;
  const layout = document.querySelector('.chapter-layout');
  const root = document.documentElement;
  const theme = document.querySelector('.trial-theme');
  const select = theme.querySelector('select');
  const key = 'vctw.two-chapter.theme';
  const tones = ['paper', 'mist', 'grey'];
  const options = ['system', 'white', ...tones, 'dark'];
  let preference = 'system';
  let temporary = false;

  function applyTheme(value) {
    if (value === 'system') delete root.dataset.theme;
    else root.dataset.theme = value === 'dark' ? 'dark' : 'light';
    layout.dataset.readerTone = tones.includes(value) ? value : 'white';
  }

  function restoreTheme() {
    if (!temporary) {
      try {
        const saved = window.localStorage.getItem(key);
        preference = options.includes(saved) ? saved : 'system';
      } catch { /* Keep the choice available in this document. */ }
    }
    select.value = preference;
    applyTheme(preference);
  }

  restoreTheme();
  theme.hidden = false;
  // Browser history can restore form values after pageshow, including on a cached page.
  window.addEventListener('pageshow', () => window.setTimeout(restoreTheme, 0));
  select.addEventListener('change', () => {
    preference = select.value;
    applyTheme(preference);
    try {
      window.localStorage.setItem(key, preference);
      temporary = false;
    } catch { temporary = true; }
  });

  const dialog = document.querySelector('.chapter-figure-dialog');
  if (typeof dialog.showModal !== 'function') return;
  const viewport = dialog.querySelector('.chapter-figure-dialog-scroll');
  const title = dialog.querySelector('h2');
  const caption = dialog.querySelector('.trial-dialog-caption');
  const zoom = dialog.querySelector('.trial-zoom');
  let trigger;
  let openingPosition;
  const pageTop = link => link.getBoundingClientRect().top + window.scrollY;
  function setZoom(active) {
    dialog.toggleAttribute('data-zoomed', active);
    zoom.setAttribute('aria-pressed', String(active));
    zoom.textContent = active ? dialog.dataset.zoomOut : dialog.dataset.zoomIn;
    if (!active) viewport.scrollTo(0, 0);
  }

  document.querySelectorAll('.chapter-figure-trigger').forEach(link => link.addEventListener('click', event => {
    if (event.button || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const figure = link.closest('figure');
    const art = figure.querySelector('.chapter-figure-art');
    trigger = link;
    openingPosition = {
      width: window.innerWidth, height: window.innerHeight, scroll: window.scrollY, triggerTop: pageTop(link),
    };
    viewport.replaceChildren(art.cloneNode(true));
    caption.textContent = figure.querySelector('figcaption').textContent;
    title.textContent = dialog.dataset.titleTemplate.replace('{number}', figure.dataset.chapterFigure);
    setZoom(false);
    dialog.showModal();
    event.preventDefault();
  }));

  zoom.addEventListener('click', () => setZoom(!dialog.hasAttribute('data-zoomed')));
  dialog.addEventListener('close', () => {
    if (!trigger) return;
    trigger.focus({ preventScroll: true });
    const sameLayout = window.innerWidth === openingPosition.width && window.innerHeight === openingPosition.height &&
      Math.abs(pageTop(trigger) - openingPosition.triggerTop) <= 1;
    if (!sameLayout) trigger.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
    else if (window.scrollY !== openingPosition.scroll) window.scrollTo({ top: openingPosition.scroll, behavior: 'instant' });
    viewport.replaceChildren();
    trigger = undefined;
  });
})();
