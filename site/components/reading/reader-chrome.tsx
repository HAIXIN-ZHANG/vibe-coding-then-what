'use client';

import Link from 'next/link';
import type { CSSProperties, ReactNode, RefObject } from 'react';
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { Locale } from '../../config/i18n.ts';
import { getMessages, localePath } from '../../config/i18n.ts';
import { withBasePath } from '../../config/deployment.ts';
import { site } from '../../config/site.ts';
import { BooksLink } from '../books-link.tsx';
import { LanguageSwitch } from '../language-switch.tsx';
import { AppearanceControl } from '../ui/appearance-control.tsx';
import { SearchControl } from '../search/search-control.tsx';
import { ReadingDisclosure } from './reading-disclosure.tsx';
import { ChapterLanguageSwitch, type ChapterLanguage } from './chapter-language.tsx';
import { ReaderSheet } from './reader-sheet.tsx';
import { ReaderTextSettings } from './reader-text-settings.tsx';
import { ReaderIcon } from './reader-icon.tsx';
import { useChapterEndDock } from './use-chapter-end-dock.ts';
import { ReaderBookmarkList, toastText, useChapterBookmarks } from './reader-bookmarks.tsx';

const mobileQuery = '(width < 600px)';
const readMobile = () => window.matchMedia(mobileQuery).matches;
const serverMobile = () => false;
function subscribeMobile(listener: () => void) {
  const query = window.matchMedia(mobileQuery);
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
}

export type ReaderChapter = {
  title: string;
  sourceHash: string;
  language?: ChapterLanguage;
  next?: { href: string; title: string; number: number | undefined; overview: boolean };
};
type Props = {
  locale: Locale;
  layout: RefObject<HTMLDivElement | null>;
  chapter: ReaderChapter;
  navigation: ReactNode;
  outline: ReactNode;
  bookInfo: ReactNode;
  mapLink?: ReactNode;
  continuation: ReactNode;
  wideContents?: { id: string; open: boolean; toggle: () => void };
};

export function ReaderContentsLinks({ locale }: { locale: Locale }) {
  return <div className="reader-contents-links">
    <LanguageSwitch locale={locale} />
    <a href={site.repository}>GitHub ↗</a>
  </div>;
}

export function ReaderChrome({ locale, layout, chapter, navigation, outline, bookInfo, continuation, mapLink, wideContents }: Props) {
  const zh = locale === 'zh';
  const messages = getMessages(locale);
  const header = useRef<HTMLElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const dockShell = useRef<HTMLDivElement>(null);
  const contentsControl = useRef<HTMLDivElement>(null);
  const settingsControl = useRef<HTMLDivElement>(null);
  const hadContentsFocus = useRef(false);
  const hadSettingsFocus = useRef(false);
  const [keepNativeContents, setKeepNativeContents] = useState(false);
  const mobile = useSyncExternalStore(subscribeMobile, readMobile, serverMobile);
  const [collapsed, setCollapsed] = useState(false);
  const [progress, setProgress] = useState(0);
  const bookmarks = useChapterBookmarks(layout, chapter);
  const next = chapter.next;
  const { showNext, restoreTools } = useChapterEndDock(layout, dockShell, mobile && Boolean(next), chapter.sourceHash);
  const nextNumber = next?.number === undefined ? undefined : zh ? `第 ${next.number} 章` : `Chapter ${next.number}`;
  const nextAction = zh ? '继续读' : next?.overview ? 'Read overview' : 'Continue reading';
  const nextName = next && [nextAction, nextNumber, next.title].filter(Boolean).join(' · ');
  const contentsMode = wideContents ? 'wide' : mobile && !keepNativeContents ? 'sheet' : 'native';

  useLayoutEffect(() => {
    // Preserve a disclosure the reader opened using native HTML while scripts loaded.
    const details = contentsControl.current?.querySelector('details');
    hadContentsFocus.current = contentsControl.current?.contains(document.activeElement) ?? false;
    if (readMobile() && (details?.open || hadContentsFocus.current)) setKeepNativeContents(true);
    function releaseContentsFocus(event: PointerEvent) {
      if (!(event.target instanceof Node)) return;
      if (!contentsControl.current?.contains(event.target)) {
        hadContentsFocus.current = false;
        setKeepNativeContents(false);
      }
      if (!settingsControl.current?.contains(event.target)) hadSettingsFocus.current = false;
    }
    document.addEventListener('pointerdown', releaseContentsFocus, { capture: true, passive: true });
    return () => document.removeEventListener('pointerdown', releaseContentsFocus, true);
  }, []);

  useLayoutEffect(() => {
    const control = contentsControl.current;
    if (control && hadContentsFocus.current && document.activeElement === document.body) {
      control.querySelector<HTMLElement>('.reader-dock-action')?.focus({ preventScroll: true });
    }
  }, [contentsMode]);

  useLayoutEffect(() => {
    if (hadSettingsFocus.current && document.activeElement === document.body) {
      settingsControl.current?.querySelector<HTMLElement>('.reader-dock-action')?.focus({ preventScroll: true });
    }
  }, [mobile]);

  useEffect(() => {
    const element = header.current;
    if (!element) return;
    let frame = 0;
    let previous = window.scrollY;
    let scrollIntentUntil = 0;
    function measure(source: 'scroll' | 'layout') {
      const article = layout.current?.querySelector('.chapter-prose');
      if (!article || !element) return;
      const y = Math.max(0, window.scrollY);
      const head = element.getBoundingClientRect().height;
      const rect = article.getBoundingClientRect();
      const mobile = readMobile();
      const readable = window.innerHeight - head - (mobile ? 76 : 0);
      const percent = Math.round(100 * Math.max(0, Math.min(1, (head - rect.top) / Math.max(1, rect.height - readable))));
      const lift = Math.min(y / 56, 1);
      setProgress(percent);
      element.style.setProperty('--reader-lift', String(lift));
      layout.current?.style.setProperty('--reader-lift', String(lift));
      if (!mobile || y < 120 || percent >= 97) setCollapsed(false);
      else if (source === 'scroll' && performance.now() <= scrollIntentUntil && Math.abs(y - previous) >= 4) {
        const focus = document.activeElement;
        const protectedControl = focus?.matches(':focus-visible') && dock.current?.contains(focus) ||
          element.querySelector('dialog[open], .appearance-panel:popover-open, details[open]');
        if (y < previous) setCollapsed(false);
        else if (!protectedControl) setCollapsed(true);
      }
      previous = y;
    }
    function scroll() {
      if (!frame) frame = window.requestAnimationFrame(() => { frame = 0; measure('scroll'); });
    }
    const resize = () => measure('layout');
    function readerIntent(event: Event) {
      if (event.isTrusted) scrollIntentUntil = performance.now() + 600;
    }
    function keyboardIntent(event: KeyboardEvent) {
      if (event.target instanceof Element && event.target.closest('input, textarea, select, button, summary, [contenteditable]')) return;
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) readerIntent(event);
    }
    const observer = new ResizeObserver(resize);
    if (layout.current) observer.observe(layout.current);
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', resize);
    window.addEventListener('wheel', readerIntent, { passive: true });
    window.addEventListener('touchmove', readerIntent, { passive: true });
    window.addEventListener('keydown', keyboardIntent);
    resize();
    return () => {
      window.cancelAnimationFrame(frame); observer.disconnect();
      window.removeEventListener('scroll', scroll); window.removeEventListener('resize', resize);
      window.removeEventListener('wheel', readerIntent); window.removeEventListener('touchmove', readerIntent);
      window.removeEventListener('keydown', keyboardIntent);
    };
  }, [layout]);

  const contents = <>
    {zh && outline && <div className="reader-outline">{outline}</div>}
    <div className="reader-book-navigation">
      <div id="reader-book-navigation">{navigation}</div>
      {bookInfo}
    </div>
    <ReaderContentsLinks locale={locale} />
  </>;
  const contentsLabel = zh ? '目录' : 'Contents';
  const done = zh ? '完成' : 'Done';
  const contentsIcon = <span className="reading-disclosure-icon" aria-hidden="true"
    style={{ maskImage: `url("${withBasePath('/icons/reader/section-list.svg', process.env.NEXT_PUBLIC_BASE_PATH)}")` }} />;
  return <header ref={header} className="site-header reader-header">
    <div className="reader-header-books"><BooksLink locale={locale}>
      <ReaderIcon name="back" /><span>{messages.books}</span>
    </BooksLink></div>
    <Link className="reader-header-title" href={localePath(locale)} aria-label={`${messages.title} · ${messages.home}`}>
      <span className="reader-book-title">{messages.title}</span>
      <span className="reader-current-title" aria-hidden="true">{chapter.title}</span>
    </Link>
    <div ref={dockShell} className="reader-dock" data-collapsed={collapsed && !showNext} data-next-mode={showNext}>
      <div ref={dock} className="reading-tools reader-dock-controls" role="navigation" aria-label={zh ? '阅读工具' : 'Reading tools'} inert={collapsed || showNext}>
        <div ref={contentsControl} className="reader-contents"
          onFocusCapture={() => { hadContentsFocus.current = true; }}
          onBlurCapture={event => {
            if (event.relatedTarget && event.relatedTarget !== document.body && !event.currentTarget.contains(event.relatedTarget)) {
              hadContentsFocus.current = false;
              setKeepNativeContents(false);
            }
          }}>
          {wideContents ? <button type="button" data-wide-contents-trigger className="reader-dock-action"
            aria-expanded={wideContents.open} aria-controls={wideContents.id} onClick={wideContents.toggle}
            onKeyDown={event => {
              if (event.key !== 'Escape' || !wideContents.open) return;
              event.preventDefault();
              wideContents.toggle();
            }}>
            {contentsIcon}<span>{contentsLabel}</span>
          </button> : contentsMode === 'sheet' ? <ReaderSheet kind="contents" triggerLabel={contentsLabel} title={contentsLabel} done={done}
            icon={contentsIcon} actions={mapLink}>{contents}</ReaderSheet> :
            <ReadingDisclosure label={contentsLabel} dock>{mapLink}{contents}</ReadingDisclosure>}
        </div>
        <SearchControl locale={locale} dock />
        <div ref={settingsControl} onFocusCapture={() => { hadSettingsFocus.current = true; }}
          onBlurCapture={event => {
            if (event.relatedTarget && event.relatedTarget !== document.body && !event.currentTarget.contains(event.relatedTarget)) {
              hadSettingsFocus.current = false;
            }
          }}>
          {mobile ? <ReaderSheet kind="text" triggerLabel={zh ? '字号' : 'Text'} title={zh ? '阅读设置' : 'Text settings'}
            done={done} icon={<span className="reader-aa" aria-hidden="true">Aa</span>}>
            <ReaderTextSettings locale={locale} />
          </ReaderSheet> : <AppearanceControl locale={locale} dock />}
        </div>
        <ReaderBookmarkList locale={locale} bookmarks={bookmarks} continuation={continuation} sheet={mobile} />
      </div>
      {next && <div className="reader-end-dock" inert={!showNext}>
        <button type="button" className="reader-end-tools" aria-label={zh ? '显示阅读工具' : 'Show reading tools'} onClick={event => {
          setCollapsed(false);
          restoreTools();
          if (event.detail === 0) {
            window.requestAnimationFrame(() => dock.current?.querySelector<HTMLElement>('.reader-contents .reader-dock-action')?.focus({ preventScroll: true }));
          }
        }}><ReaderIcon name="grid" /></button>
        <a className="reader-end-go" href={withBasePath(next.href, process.env.NEXT_PUBLIC_BASE_PATH)} aria-label={nextName}>
          <span>{nextAction}{nextNumber && ` · ${nextNumber}`}</span><span aria-hidden="true">›</span>
        </a>
      </div>}
      {collapsed && !showNext && <button type="button" className="reader-progress-pill"
        aria-label={zh ? `展开阅读工具 · ${progress}%` : `Expand reading tools · ${progress}%`}
        onClick={event => {
          setCollapsed(false);
          if (event.detail === 0) window.requestAnimationFrame(() => dock.current?.querySelector<HTMLElement>('.reader-contents .reader-dock-action')?.focus({ preventScroll: true }));
        }}><span className="reader-progress-ring" aria-hidden="true" style={{ '--reader-percent': `${progress}%` } as CSSProperties} />
        {progress}%</button>}
    </div>
    <div className="reader-header-actions">
      {chapter.language && <ChapterLanguageSwitch locale={locale} chapter={chapter.language} />}
      <button type="button" className="reader-save-bookmark"
      aria-label={bookmarks.saved ? (zh ? '移除当前书签' : 'Remove current bookmark') : (zh ? '保存当前书签' : 'Save current bookmark')}
      aria-pressed={bookmarks.saved} data-bookmark-effect={bookmarks.toast === 'added' || bookmarks.toast === 'removed' ? bookmarks.toast : undefined}
      onClick={bookmarks.toggle}><ReaderIcon name="bookmark" filled={bookmarks.saved} /></button>
    </div>
    <div className="reader-progress-track" aria-hidden="true"><div style={{ width: `${progress}%` }} /></div>
    {bookmarks.toast === 'added' && <span className="reader-bookmark-ribbon" aria-hidden="true" />}
    <div className="reader-bookmark-toast" data-visible={bookmarks.toast !== null}>
      <span role="status">{bookmarks.toast ? toastText(zh, bookmarks.toast) : ''}</span>
      {(bookmarks.toast === 'added' || bookmarks.toast === 'removed') && bookmarks.undo &&
        <button type="button" onClick={bookmarks.undoChange}>{zh ? '撤销' : 'Undo'}</button>}
    </div>
  </header>;
}
