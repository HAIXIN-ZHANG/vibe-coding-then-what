'use client';

import type { ReactNode } from 'react';
import { useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { Locale } from '../../config/i18n.ts';
import { getMessages } from '../../config/i18n.ts';
import { useTheme } from '../../theme/use-theme.ts';
import { useReaderTone } from '../../theme/use-reader-tone.ts';
import { takeBookReturn } from './book-return.ts';
import { ReaderChrome, ReaderContentsLinks } from './reader-chrome.tsx';
import { useReaderContentsPreference } from './reader-contents-preference.ts';
import { ReaderWideContents } from './reader-wide-contents.tsx';
import type { ReaderChapter } from './reader-chrome.tsx';
import '../../styles/reader-chrome.css';
import '../../styles/reader-sheets.css';
import '../../styles/reader-wide-contents.css';
import '../../styles/chapter-edition.css';
import '../../styles/chapter-opener-end.css';
import '../../styles/reader-recovery.css';
import { ReaderFooter } from '../reader-footer.tsx';
import '../../styles/reader-editions.css';
import { preserveReadingViewport } from './reading-viewport.ts';

const subscribeReady = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

type ReaderLayoutProps = {
  locale: Locale;
  chapter: ReaderChapter;
  continuation: ReactNode;
  navigation: ReactNode;
  outline: ReactNode;
  bookInfo: ReactNode;
  mapLink?: ReactNode;
  children: ReactNode;
};

export function ReaderLayout({ locale, chapter, continuation, navigation, outline, bookInfo, mapLink, children }: ReaderLayoutProps) {
  const root = useRef<HTMLDivElement>(null);
  const ready = useSyncExternalStore(subscribeReady, clientReady, serverReady);
  const zh = locale === 'zh';
  const railId = useId();
  const { wide, pinned, setPinned } = useReaderContentsPreference();
  const [movedSection, setMovedSection] = useState(false);
  const [openedChapter, setOpenedChapter] = useState<string | null>(null);
  const contentsOpen = wide && (pinned || openedChapter === chapter.sourceHash);
  const focusContentsOnOpen = useRef(false);
  function closeContents() {
    focusContentsOnOpen.current = false;
    setOpenedChapter(null);
    if (pinned) setPinned(false);
    root.current?.querySelector<HTMLElement>('[data-wide-contents-trigger]')?.focus({ preventScroll: true });
  }
  function toggleContents() {
    if (contentsOpen) closeContents();
    else {
      focusContentsOnOpen.current = true;
      setOpenedChapter(chapter.sourceHash);
    }
  }
  useLayoutEffect(() => {
    if (!contentsOpen || !focusContentsOnOpen.current) return;
    focusContentsOnOpen.current = false;
    root.current?.querySelector<HTMLElement>('[data-contents-pin]')?.focus({ preventScroll: true });
  }, [contentsOpen]);
  const { tone } = useReaderTone();
  const { accent } = useTheme();
  const readerAccent = accent === 'graphite' || accent === 'purple' ? accent : 'blue';
  useLayoutEffect(() => {
    const header = root.current?.querySelector<HTMLElement>('.reader-header');
    const measureHeader = () => root.current?.style.setProperty('--reader-header-height', `${header?.getBoundingClientRect().height ?? 68}px`);
    const observer = new ResizeObserver(measureHeader);
    if (header) observer.observe(header);
    measureHeader();
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    const layout = root.current;
    if (!ready || !layout) return;
    const releaseViewport = preserveReadingViewport(layout);
    const header = layout.querySelector<HTMLElement>('.reader-header');
    const returnPlace = takeBookReturn();
    let pendingHash = returnPlace === undefined ? window.location.hash : '';
    let frame = 0;
    let returnFrame = 0;
    const correctFragment = () => {
      frame = 0;
      if (!pendingHash || pendingHash !== window.location.hash) return;
      let target: HTMLElement | null = null;
      try { target = document.getElementById(decodeURIComponent(pendingHash.slice(1))); }
      catch { /* A malformed fragment has no target. */ }
      if (!target) {
        if (pendingHash.toLowerCase() === '#top' || /^#passage-[a-f0-9]{24}(?:-\d+)?$/.test(pendingHash)) return;
        pendingHash = '';
        setMovedSection(true);
        const chapterStart = new URL(window.location.href);
        chapterStart.hash = '';
        window.history.replaceState(window.history.state, '', chapterStart);
        layout.querySelector<HTMLElement>('.chapter-prose h1')?.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: 'instant' });
        return;
      }
      if (!layout.contains(target)) return;
      if (target.matches('.first-edition-fragment:target') && document.activeElement !== target) {
        target.focus({ preventScroll: true });
      }
      if (document.activeElement !== target) return;
      // Native fragment navigation can precede the measurement of the sticky tools.
      layout.style.setProperty('--reader-header-height', `${header?.getBoundingClientRect().height ?? 68}px`);
      const clearance = Number.parseFloat(getComputedStyle(target).scrollMarginTop);
      if (Math.abs(target.getBoundingClientRect().top - clearance) > 1) target.scrollIntoView({ block: 'start', behavior: 'instant' });
    };
    const schedule = () => { if (!frame && pendingHash) frame = window.requestAnimationFrame(correctFragment); };
    const navigate = () => {
      if (!returnFrame) { setMovedSection(false); pendingHash = window.location.hash; schedule(); }
    };
    const repeatFragment = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
      const link = event.target.closest('a[href]');
      if (!(link instanceof HTMLAnchorElement) || !layout.contains(link) || link.hasAttribute('download') || link.target && link.target.toLowerCase() !== '_self') return;
      const href = link.href, hash = link.hash;
      if (!hash || href !== window.location.href) return;
      try {
        const target = document.getElementById(decodeURIComponent(hash.slice(1)));
        if (!target || !layout.contains(target)) return;
      } catch { return; }
      // Repeating a native fragment does not emit hashchange. Re-arm after all click handlers,
      // without replacing the browser's focus/scroll or overriding a canceled navigation.
      queueMicrotask(() => {
        if (event.defaultPrevented || !link.isConnected || href !== window.location.href) return;
        pendingHash = hash; schedule();
      });
    };
    // A fragment owns its landing only until the reader deliberately scrolls or interacts again.
    const relinquish = () => { pendingHash = ''; window.cancelAnimationFrame(returnFrame); returnFrame = 0; };
    const observer = new ResizeObserver(schedule);
    for (const element of [header, layout.querySelector('.reader-body')]) if (element) observer.observe(element);
    window.addEventListener('hashchange', navigate);
    window.addEventListener('click', repeatFragment);
    const intents = ['pointerdown', 'wheel', 'touchstart', 'keydown'] as const;
    for (const type of intents) window.addEventListener(type, relinquish, { capture: true, passive: true });
    if (returnPlace === undefined) schedule();
    else returnFrame = window.requestAnimationFrame(() => {
      returnFrame = 0;
      window.scrollTo({ top: returnPlace.top, behavior: 'instant' });
      const selector = returnPlace.focus === 'map'
        ? '.reader-header .reader-contents .reader-dock-action, .reader-header .reader-progress-pill'
        : '.reader-header .books-link';
      Array.from(layout.querySelectorAll<HTMLElement>(selector)).find(control => control.getClientRects().length)
        ?.focus({ preventScroll: true });
    });
    return () => {
      releaseViewport();
      window.cancelAnimationFrame(frame); window.cancelAnimationFrame(returnFrame); observer.disconnect(); window.removeEventListener('hashchange', navigate);
      window.removeEventListener('click', repeatFragment);
      for (const type of intents) window.removeEventListener(type, relinquish, true);
    };
  }, [ready]);


  useLayoutEffect(() => {
    if (!movedSection) return;
    const dismiss = () => { if (window.scrollY > 72) setMovedSection(false); };
    window.addEventListener('scroll', dismiss, { passive: true });
    return () => window.removeEventListener('scroll', dismiss);
  }, [movedSection]);

  return <div ref={root} className="chapter-layout" data-reader-locale={locale} data-enhanced={ready}
    data-reader-tone={tone} data-reader-accent={readerAccent} data-wide-contents={contentsOpen ? 'open' : undefined}>
    <ReaderChrome locale={locale} chapter={chapter} layout={root} navigation={navigation}
      outline={outline} bookInfo={bookInfo} continuation={continuation} mapLink={mapLink}
      wideContents={wide ? { id: railId, open: contentsOpen, toggle: toggleContents } : undefined} />
    {wide && <ReaderWideContents id={railId} open={contentsOpen} pinned={pinned} locale={locale} chapterHash={chapter.sourceHash}
      togglePin={() => {
        setOpenedChapter(chapter.sourceHash);
        setPinned(!pinned);
      }} dismiss={closeContents}>
      {navigation}
      {bookInfo}
      <ReaderContentsLinks locale={locale} />
      {mapLink}
    </ReaderWideContents>}
    <div className="reader-body">
      <div className="chapter-column">
        {zh && <p className="chapter-context visually-hidden">{getMessages(locale).chineseEdition}</p>}
        {movedSection && <p className="reader-recovery-notice" role="status">{zh
          ? '你分享的那一节已经换了位置，先帮你打开这一章的开头。'
          : 'That section has moved. You’re at the start of this chapter.'}</p>}
        {children}
      </div>
    </div>
    <ReaderFooter locale={locale} languageHref={chapter.language?.href} mapLink={mapLink} showLanguage={zh} />
  </div>;
}
