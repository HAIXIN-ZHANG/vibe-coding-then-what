(() => {
  const { document, window } = globalThis;
  const layout = document.querySelector('.chapter-layout');
  const root = document.documentElement;
  const theme = document.querySelector('.trial-theme');
  const themeTrigger = theme.querySelector('.trial-theme-trigger');
  const currentSwatch = themeTrigger.querySelector('.trial-swatch');
  const currentName = themeTrigger.querySelector('.trial-theme-name');
  const palette = theme.querySelector('.trial-palette');
  const choices = [...palette.querySelectorAll('[role=radio]')];
  const key = 'vctw.two-chapter.theme';
  const tones = ['paper', 'mist', 'grey'];
  let selected = choices[0];
  let temporary = false;

  function applyTheme(choice) {
    const value = choice.dataset.value;
    if (value === 'system') delete root.dataset.theme;
    else root.dataset.theme = value === 'dark' ? 'dark' : 'light';
    layout.dataset.readerTone = tones.includes(value) ? value : 'white';
    currentSwatch.dataset.swatch = value;
    currentName.textContent = choice.querySelector('span + span').textContent;
    for (const option of choices) option.setAttribute('aria-checked', String(option === choice));
    selected = choice;
  }

  function chooseTheme(choice) {
    applyTheme(choice);
    try {
      window.localStorage.setItem(key, choice.dataset.value);
      temporary = false;
    } catch { temporary = true; }
  }

  function restoreTheme() {
    if (temporary) return;
    try {
      const saved = window.localStorage.getItem(key);
      applyTheme(choices.find(choice => choice.dataset.value === saved) ?? choices[0]);
    } catch { /* Keep the current choice available in this document. */ }
  }

  function closePalette(restoreFocus) {
    themeTrigger.setAttribute('aria-expanded', 'false');
    if (restoreFocus) themeTrigger.focus();
    for (const choice of choices) choice.tabIndex = -1;
    palette.hidden = true;
  }

  function focusChoice(choice) {
    for (const option of choices) option.tabIndex = option === choice ? 0 : -1;
    choice.focus();
  }

  restoreTheme();
  theme.hidden = false;
  window.addEventListener('pageshow', () => window.setTimeout(restoreTheme, 0));
  themeTrigger.addEventListener('click', () => {
    if (!palette.hidden) {
      closePalette(false);
      return;
    }
    themeTrigger.setAttribute('aria-expanded', 'true');
    palette.hidden = false;
    focusChoice(selected);
  });

  palette.addEventListener('click', event => {
    const choice = event.target.closest('[role=radio]');
    if (!choice) return;
    chooseTheme(choice);
    closePalette(true);
  });

  theme.addEventListener('keydown', event => {
    if (palette.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closePalette(true);
      return;
    }
    const index = choices.indexOf(selected);
    const last = choices.length - 1;
    let next;
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowRight':
        next = (index + 1) % choices.length;
        break;
      case 'ArrowUp':
      case 'ArrowLeft':
        next = index <= 0 ? last : index - 1;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = last;
        break;
      default:
        return;
    }
    event.preventDefault();
    const choice = choices[next];
    chooseTheme(choice);
    focusChoice(choice);
  });

  document.addEventListener('focusin', event => {
    if (!palette.hidden && !theme.contains(event.target)) closePalette(false);
  });
  document.addEventListener('click', event => {
    if (!palette.hidden && !theme.contains(event.target)) {
      closePalette(palette.contains(document.activeElement) || document.activeElement === document.body);
    }
  });

  const dialog = document.querySelector('.chapter-figure-dialog');
  if (typeof dialog.showModal !== 'function') return;
  const viewport = dialog.querySelector('.chapter-figure-dialog-scroll');
  const artSlot = dialog.querySelector('.trial-dialog-art');
  const title = dialog.querySelector('h2');
  const caption = dialog.querySelector('.trial-dialog-caption');
  const zoom = dialog.querySelector('.trial-zoom');
  let trigger;
  let openingPosition;
  const pageTop = link => link.getBoundingClientRect().top + window.scrollY;

  function setZoom(active) {
    dialog.toggleAttribute('data-zoomed', active);
    zoom.setAttribute('aria-pressed', String(active));
    zoom.setAttribute('aria-label', active ? dialog.dataset.zoomOut : dialog.dataset.zoomIn);
    if (!active) viewport.scrollLeft = 0;
  }

  document.querySelectorAll('.chapter-figure-trigger').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.button || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const figure = link.closest('figure');
      const art = figure.querySelector('.chapter-figure-art');
      trigger = link;
      openingPosition = {
        width: window.innerWidth, height: window.innerHeight, scroll: window.scrollY, triggerTop: pageTop(link),
      };
      artSlot.replaceChildren(art.cloneNode(true));
      caption.replaceChildren(...[...figure.querySelector('figcaption').childNodes].map(node => node.cloneNode(true)));
      title.textContent = dialog.dataset.titleTemplate.replace('{number}', figure.dataset.chapterFigure);
      setZoom(false);
      dialog.showModal();
      viewport.scrollTop = 0;
      event.preventDefault();
    });
  });

  zoom.addEventListener('click', () => setZoom(!dialog.hasAttribute('data-zoomed')));
  dialog.addEventListener('close', () => {
    if (!trigger) return;
    trigger.focus({ preventScroll: true });
    const sameLayout = window.innerWidth === openingPosition.width && window.innerHeight === openingPosition.height &&
      Math.abs(pageTop(trigger) - openingPosition.triggerTop) <= 1;
    if (!sameLayout) trigger.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
    else if (window.scrollY !== openingPosition.scroll) window.scrollTo({ top: openingPosition.scroll, behavior: 'instant' });
    artSlot.replaceChildren();
    caption.replaceChildren();
    trigger = undefined;
  });
})();
