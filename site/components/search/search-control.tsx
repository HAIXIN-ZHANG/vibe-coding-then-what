'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import type { MouseEvent } from 'react';
import type { Locale } from '../../config/i18n.ts';
import type { SearchEntry, SearchIndex } from '../../content/search.ts';
import { englishEditionCounts, englishFullLabel } from '../../content/english-edition.ts';
import { localePath } from '../../config/i18n.ts';
import { withBasePath } from '../../config/deployment.ts';
import { readSearchIndex, searchEntries, normalizeSearch, highlightSearch } from '../../content/search.ts';
import { Button } from '../ui/button.tsx';
import { searchMessages } from './messages.ts';
import { searchSource } from './search-source.ts';
import { keepReaderSearchOpen, startReaderSearchNavigation, takeReaderSearchAt } from './reader-search-navigation.ts';
import '../../styles/reader-recovery.css';
import '../../styles/reader-search.css';

export function SearchControl({ locale, dock = false }: { locale: Locale; dock?: boolean }) {
  const m = searchMessages(locale), id = useId();
  const { path, trial } = searchSource(locale);
  const scope = trial ? '搜索范围：第一册中文修订版' : locale === 'en' ? 'Search scope: full English texts in this edition' : m.scope;
  const browse = localePath(locale, 'read/');
  const dialog = useRef<HTMLDialogElement>(null), input = useRef<HTMLInputElement>(null), results = useRef<HTMLOListElement>(null);
  const incomingSearch = useRef(false);
  const returnFocus = useRef<HTMLElement | null>(null), chapterNavigation = useRef<(() => void) | null>(null);
  const [query, setQuery] = useState(''), [composing, setComposing] = useState(false);
  const [index, setIndex] = useState<SearchIndex | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const loadIndex = useCallback(async () => {
    setStatus('loading');
    try {
      const response = await fetch(withBasePath(path, process.env.NEXT_PUBLIC_BASE_PATH), { cache: 'no-store' });
      if (!response.ok) throw new Error('Search index unavailable');
      setIndex(readSearchIndex(await response.json(), locale, 'work', trial)); setStatus('ready');
    } catch { setStatus('error'); }
  }, [locale, path, trial]);
  const open = useCallback(() => {
    if (!dialog.current || dialog.current.open) return;
    const active = document.activeElement;
    const trigger = dialog.current.previousElementSibling as HTMLElement | null;
    const dockElement = dialog.current.closest('.reader-dock');
    const sheet = dockElement?.querySelector<HTMLDialogElement>('.reader-v4-sheet[open]');
    const disclosure = dockElement?.querySelector<HTMLDetailsElement>('.reader-contents details[open]');
    const appearance = dockElement?.querySelector<HTMLElement>('.appearance-panel:popover-open');
    const inDismissedPanel = [sheet, disclosure, appearance].some(panel => panel?.contains(active));
    const previousTrigger = sheet?.previousElementSibling ?? disclosure?.querySelector('summary') ?? appearance?.previousElementSibling;
    sheet?.close();
    if (disclosure) disclosure.open = false;
    appearance?.hidePopover();
    returnFocus.current = inDismissedPanel && previousTrigger instanceof HTMLElement
      ? previousTrigger : active instanceof HTMLElement && active !== document.body ? active : trigger;
    dialog.current.showModal(); input.current?.focus({ preventScroll: true });
    if (status === 'idle') void loadIndex();
  }, [loadIndex, status]);
  useEffect(() => {
    if (!dock) return;
    const frame = window.requestAnimationFrame(() => {
      const query = takeReaderSearchAt(window.location.href);
      if (query !== undefined) {
        setQuery(query);
        open();
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [dock, open]);
  useEffect(() => {
    if (incomingSearch.current || dock || locale !== 'zh' ||
        window.location.pathname !== withBasePath(browse, process.env.NEXT_PUBLIC_BASE_PATH)) return;
    const term = new URLSearchParams(window.location.search).get('search');
    if (!term) return;
    const frame = requestAnimationFrame(() => {
      incomingSearch.current = true;
      setQuery(term.slice(0, 160));
      open();
    });
    return () => cancelAnimationFrame(frame);
  }, [browse, dock, locale, open]);
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if (event.isComposing || event.altKey || !(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
      if (event.target instanceof HTMLElement && (event.target.isContentEditable || event.target.closest('input, textarea, select'))) return;
      if (!dock && document.querySelector('.reader-header')) return;
      if (!dock && !dialog.current?.previousElementSibling?.getClientRects().length) return;
      event.preventDefault(); open();
    };
    document.addEventListener('keydown', shortcut);
    return () => document.removeEventListener('keydown', shortcut);
  }, [dock, open]);
  const matches = index && !composing ? searchEntries(index, query, locale) : [];
  const highlight = (value: string) => highlightSearch(value, query).map((part, index) => part.matched
    ? <mark key={index}>{part.text}</mark> : part.text);
  function closeForNavigation() {
    // Native result anchors assign destination focus after the dialog's immediate restoration.
    returnFocus.current = null;
    chapterNavigation.current?.();
    dialog.current?.close();
  }
  function navigateChapter(event: MouseEvent<HTMLAnchorElement>, entry: SearchEntry) {
    closeForNavigation();
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const destination = new URL(event.currentTarget.href);
    const focusChapter = () => {
      if (window.location.href !== destination.href) return false;
      const title = document.querySelector<HTMLElement>(`article[data-chapter-id="${CSS.escape(entry.chapterId)}"] h1`);
      if (!title) return false;
      title.focus({ preventScroll: true }); title.scrollIntoView({ block: 'start', behavior: 'instant' });
      return true;
    };
    if (window.location.pathname === destination.pathname) {
      event.preventDefault(); window.history.pushState(null, '', destination.href); focusChapter();
    } else {
      // Focus belongs only to this exact navigation, not a later section URL or user action.
      const sourceURL = window.location.href, controller = new AbortController();
      startReaderSearchNavigation(sourceURL, destination.href);
      let expiry = 0;
      const observer = new MutationObserver(() => {
        if (window.location.href !== sourceURL && window.location.href !== destination.href || focusChapter()) cleanup();
      });
      const cleanup = () => {
        observer.disconnect(); controller.abort(); window.clearTimeout(expiry);
        if (chapterNavigation.current === cleanup) chapterNavigation.current = null;
      };
      observer.observe(document.getElementById('main') ?? document.body, { childList: true, subtree: true });
      chapterNavigation.current = cleanup;
      for (const type of ['pointerdown', 'keydown', 'wheel', 'touchstart', 'popstate', 'hashchange', 'pagehide']) {
        window.addEventListener(type, cleanup, { capture: true, passive: true, signal: controller.signal });
      }
      // A failed/abandoned route must not retain a focus observer indefinitely; this never retries navigation.
      expiry = window.setTimeout(cleanup, 10_000);
    }
  }
  const hasQuery = !!normalizeSearch(query);
  const emptyCorpus = status === 'ready' && !index?.entries.length;
  const noResults = status === 'ready' && hasQuery && !matches.length && !composing;
  const englishSearchCoverage = locale === 'en' && noResults && !emptyCorpus && index
    ? englishFullLabel(englishEditionCounts([...new Set(index.entries.map(entry => entry.chapterId))].map(id => ({ id }))))
    : null;
  const headline = emptyCorpus ? m.unavailable : status === 'loading' ? m.loading : status === 'error' ? m.failed
    : !hasQuery || composing ? (trial ? '搜索中文修订版' : m.ready)
      : locale === 'en' && matches.length === 1 ? '1 match · English chapters'
      : matches.length ? `${matches.length} ${trial ? '条匹配 · 修订版' : m.results}`
      : trial ? `没有找到“${query.trim()}”`
      : locale === 'en' && status === 'ready' ? `No results for “${query.trim()}” in English` : m.empty;
  return <>
    <Button visual="search" className={dock ? 'search-trigger reader-dock-action' : 'search-trigger'} aria-label={m.title} aria-haspopup="dialog" aria-controls={id}
      onClick={() => {
        keepReaderSearchOpen(window.location.href, query);
        open();
      }}>
      <span className="search-trigger-icon" aria-hidden="true" style={{ maskImage: `url("${withBasePath('/icons/reader/search.svg', process.env.NEXT_PUBLIC_BASE_PATH)}")` }} />
      <span className="search-trigger-label">{dock ? (locale === 'zh' ? '搜索' : 'Search') : m.title}</span>
      {!dock && <kbd aria-hidden="true">⌘ / Ctrl K</kbd>}
    </Button>
    <dialog ref={dialog} id={id} className="search-dialog" aria-labelledby={`${id}-title`} aria-describedby={`${id}-scope`} data-reader-search
      onCancel={event => { if (composing) event.preventDefault(); }}
      onClose={() => { if (returnFocus.current?.isConnected && returnFocus.current.getClientRects().length) returnFocus.current.focus({ preventScroll: true }); }}
      onClick={event => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.current?.close();
      }}
      onKeyDown={event => {
        if (composing || event.nativeEvent.isComposing || event.keyCode === 229) {
          if (event.key === 'Escape') event.preventDefault();
          return;
        }
        // Search inputs may consume Escape to clear text before the dialog sees a cancel event.
        if (event.key === 'Escape') { event.preventDefault(); dialog.current?.close(); return; }
        const links = [...(results.current?.querySelectorAll<HTMLAnchorElement>('a') || [])];
        const active = links.indexOf(document.activeElement as HTMLAnchorElement);
        if (event.key === 'ArrowDown' && links.length && (event.target === input.current || active >= 0)) {
          event.preventDefault(); links[Math.min(active + 1, links.length - 1)].focus();
        } else if (event.key === 'ArrowUp' && active >= 0) {
          event.preventDefault(); if (active === 0) input.current?.focus(); else links[active - 1].focus();
        } else if (event.key === 'Enter' && event.target === input.current && links.length) {
          event.preventDefault(); links[0].click();
        }
      }}>
      <h2 id={`${id}-title`} className="visually-hidden">{m.title}</h2>
      <div className="search-toolbar">
        <label className="visually-hidden" htmlFor={`${id}-input`}>{m.title}</label>
        <div className="search-field">
          <span className="search-trigger-icon" aria-hidden="true" style={{ maskImage: `url("${withBasePath('/icons/reader/search.svg', process.env.NEXT_PUBLIC_BASE_PATH)}")` }} />
          <input ref={input} id={`${id}-input`} type="search" value={query} maxLength={160} autoComplete="off" placeholder={m.placeholder}
            onChange={event => setQuery(event.target.value)} onCompositionStart={() => setComposing(true)} onCompositionEnd={() => setComposing(false)} />
          {query && <Button visual="quiet" className="search-clear" aria-label={m.clear} onClick={() => {
            setQuery(''); input.current?.focus();
          }}>×</Button>}
        </div>
        <Button visual="quiet" className="search-close" onClick={() => dialog.current?.close()}>{m.close}</Button>
      </div>
      <section className="search-feedback" aria-busy={status === 'loading'} data-empty={emptyCorpus || noResults || undefined}>
        <p className="search-status" role="status">{headline}</p>
        {status === 'error' ? <><p>{m.retryHint}</p><Button visual="quiet" onClick={() => void loadIndex()}>{m.retry}</Button>{' '}
          <Link href={browse} onClick={closeForNavigation}>{m.browse}</Link></>
          : emptyCorpus || noResults ? <>
            {englishSearchCoverage && <p>English search covers {englishSearchCoverage}. The full book is in Chinese.</p>}
            {locale === 'zh' && noResults && !emptyCorpus && <p>{m.fewer}</p>}
            {locale === 'en' && hasQuery && <Link className="reader-dialog-primary"
              href={`/zh/read/?${new URLSearchParams({ search: query.trim() })}`} onClick={closeForNavigation}>{m.searchChinese}</Link>}
            <Link href={browse} onClick={closeForNavigation}>{locale === 'en' ? 'Open contents' : m.browse}</Link>
          </> : status !== 'loading' && (!hasQuery || composing) ? <p>{m.hint}</p> : null}
        {status === 'ready' && !!matches.length ? <ol ref={results} className="search-results">{matches.map(({ entry, kind, href, excerpt }) => {
          const label = <><span>{trial && href.startsWith('/zh/read/preview-') && '修订版 · '}{kind === 'chapter' ? m.chapterResult : <>{m.sectionResult}{normalizeSearch(entry.headingTitle) !== normalizeSearch(entry.chapterTitle) ? <> · {highlight(entry.chapterTitle)}</> : null}</>}</span>
            <strong>{highlight(kind === 'chapter' ? entry.chapterTitle : entry.headingTitle)}</strong></>;
          return <li key={href} data-search-kind={kind}>
            {kind === 'chapter' ? <Link href={href} onClick={event => navigateChapter(event, entry)}>{label}</Link>
              : <a href={withBasePath(href, process.env.NEXT_PUBLIC_BASE_PATH)} onClick={closeForNavigation}>{label}</a>}
            {excerpt ? <p>{highlight(excerpt)}</p> : null}
          </li>;
        })}</ol> : null}
      </section>
      <footer className="search-palette-footer">
        <span aria-hidden="true">{locale === 'zh' ? '↑↓ 选择 · 回车打开 · Esc 关闭' : '↑↓ Select · Enter to open · Esc to close'}</span>
        <span className="search-scope" id={`${id}-scope`}>{scope}</span>
      </footer>
    </dialog>
  </>;
}
