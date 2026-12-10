'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import type { Locale } from '../../config/i18n.ts';
import { changeBookmark, loadBookmarks, sameBookmark, subscribeBookmarks } from './bookmark-store.ts';
import type { Bookmark } from './passage-model.ts';
import { passageUrl } from './passage-model.ts';
import { ReaderSheet } from './reader-sheet.tsx';
import { ReaderIcon } from './reader-icon.tsx';

type Toast = 'added' | 'removed' | 'failed' | 'undone';
type Undo = { mark: Bookmark; added: boolean };
type Chapter = { title: string; sourceHash: string };

function currentBookmark(layout: HTMLElement | null, chapter: Chapter): Bookmark | null {
  const article = layout?.querySelector('article.chapter-prose');
  const title = article?.querySelector<HTMLElement>('h1[id]');
  if (!article || !title) return null;
  const top = layout?.querySelector('.reader-header')?.getBoundingClientRect().bottom ?? 0;
  const line = top + 32;
  const headings = Array.from(article.querySelectorAll<HTMLElement>('h1[id],h2[id],h3[id],h4[id],h5[id],h6[id]'));
  let fragmentId = '';
  try { fragmentId = decodeURIComponent(window.location.hash.slice(1)); } catch { /* An invalid link has no selected heading. */ }
  const landed = headings.find(element => {
    if (element.id !== fragmentId) return false;
    const bounds = element.getBoundingClientRect();
    const margin = Number.parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
    return bounds.top >= top - 1 && bounds.top <= Math.max(line, margin + 2);
  });
  const heading = landed ?? headings.findLast(element => element.getBoundingClientRect().top <= line) ?? title;
  const section = heading.id;
  const paragraph = Array.from(article.querySelectorAll<HTMLElement>('p[id][data-passage-section]')).find(p => {
    const rect = p.getBoundingClientRect();
    return p.dataset.passageSection === section && rect.top <= line && rect.bottom > line;
  });
  const url = new URL(passageUrl(window.location.href, section, paragraph?.id ?? '', chapter.sourceHash));
  return { href: url.pathname + url.search + url.hash, title: chapter.title,
    label: paragraph?.textContent?.trim().slice(0, 72) || heading.querySelector('.heading-link')?.textContent || chapter.title };
}

export function useChapterBookmarks(layout: RefObject<HTMLElement | null>, chapter: Chapter) {
  const [marks, setMarks] = useState<Bookmark[] | null>(null);
  const [active, setActive] = useState<Bookmark | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [undo, setUndo] = useState<Undo | null>(null);
  const timer = useRef(0);
  useEffect(() => {
    let frame = 0;
    const refresh = () => setMarks(loadBookmarks());
    const locate = () => {
      frame = 0;
      const current = currentBookmark(layout.current, chapter);
      setActive(previous => previous?.href === current?.href ? previous : current);
    };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(locate); };
    refresh(); locate();
    const release = subscribeBookmarks(refresh);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('hashchange', onScroll);
    return () => {
      release(); window.cancelAnimationFrame(frame); window.clearTimeout(timer.current);
      window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll);
      window.removeEventListener('hashchange', onScroll);
    };
  }, [layout, chapter]);

  function announce(result: Toast) {
    window.clearTimeout(timer.current);
    setToast(result);
    timer.current = window.setTimeout(() => setToast(null), 2000);
  }

  function mutate(mark: Bookmark, add: boolean) {
    const next = changeBookmark(mark, add);
    if (!next) { announce('failed'); return; }
    setMarks(next);
    setUndo({ mark, added: add });
    announce(add ? 'added' : 'removed');
  }

  function toggle() {
    const mark = currentBookmark(layout.current, chapter);
    if (!mark) return;
    setActive(mark);
    const existing = loadBookmarks()?.find(item => sameBookmark(item, mark));
    mutate(existing ?? mark, !existing);
  }

  function undoChange() {
    if (!undo) return;
    const current = loadBookmarks();
    const item = current?.find(mark => sameBookmark(mark, undo.mark));
    // Never overwrite a different action committed after the change being undone.
    if (!current || Boolean(item) !== undo.added || item && (item.label !== undo.mark.label || item.title !== undo.mark.title)) {
      announce('failed');
      return;
    }
    const next = changeBookmark(undo.mark, !undo.added);
    if (!next) { announce('failed'); return; }
    setMarks(next); setUndo(null); announce('undone');
  }

  return { marks, toast, undo, mutate, toggle, undoChange, refresh: () => setMarks(loadBookmarks()),
    saved: active !== null && marks?.some(mark => sameBookmark(mark, active)) === true };
}
type BookmarkApi = ReturnType<typeof useChapterBookmarks>;

export function ReaderBookmarkList({ locale, bookmarks, continuation, sheet = false }: {
  locale: Locale; bookmarks: BookmarkApi; continuation: ReactNode; sheet?: boolean;
}) {
  const zh = locale === 'zh';
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const leaving = useRef(false);
  const [editing, setEditing] = useState(false);
  const label = zh ? '书签' : 'Bookmarks';
  function refresh() {
    leaving.current = false;
    bookmarks.refresh();
    setEditing(false);
  }
  const edit = Boolean(bookmarks.marks?.length) && <button type="button" aria-pressed={editing} onClick={() => setEditing(!editing)}>
    {editing ? (zh ? '退出编辑' : 'Done editing') : (zh ? '编辑' : 'Edit')}
  </button>;
  const content = <div className="reader-bookmarks-content">
      {bookmarks.toast && <p role="status">{toastText(zh, bookmarks.toast)}</p>}
      {bookmarks.marks === null ? <p>{zh ? '无法读取此浏览器的书签。' : 'Bookmarks could not be read in this browser.'}</p>
        : bookmarks.marks.length === 0 ? <p>{zh ? '还没有书签。' : 'No bookmarks yet.'}</p>
        : <ul className="reader-bookmarks-list">{bookmarks.marks.map(mark => {
          const pathname = new URL(mark.href, window.location.origin).pathname;
          const target = pathname.includes('/zh/read/') ? 'zh' : 'en';
          const original = /\/read\/original-[^/]+\/$/.test(pathname);
          return <li key={mark.href}>
            <a href={mark.href} hrefLang={target}>
              <span>{mark.label}</span><small>{mark.title}{original && (zh ? ' · 初版' : ' · First edition')}{target !== locale ? (target === 'zh' ? ' · 中文原文 / Chinese' : ' · English / 英文') : ''}</small>
            </a>
            {editing && <button type="button" onClick={() => bookmarks.mutate(mark, false)}>{zh ? '移除' : 'Remove'}</button>}
          </li>;
        })}</ul>}
      {bookmarks.undo && <button type="button" onClick={bookmarks.undoChange}>{zh ? '撤销上一次书签操作' : 'Undo last bookmark change'}</button>}
      {continuation}
      <p className="reader-bookmarks-caption">{zh ? '书签只保存在这台设备上。清除浏览器数据会移除它们。' : 'Bookmarks are saved on this device. Clearing your browser data removes them.'}</p>
  </div>;
  if (sheet) return <ReaderSheet kind="bookmarks" triggerLabel={label} title={label} done={zh ? '关闭' : 'Close'}
    icon={<ReaderIcon name="bookmark" />} actions={edit} onOpen={refresh}>{content}</ReaderSheet>;
  return <>
    <button ref={trigger} className="reader-dock-action" type="button" aria-haspopup="dialog" aria-controls={id} onClick={() => {
      refresh(); dialog.current?.showModal();
    }}><ReaderIcon name="bookmark" /><span>{label}</span></button>
    <dialog ref={dialog} id={id} className="reader-bookmarks" aria-label={label} onClose={() => { if (!leaving.current) trigger.current?.focus({ preventScroll: true }); }}
      onClick={event => {
        if (event.target instanceof Element && event.target.closest('a')) {
          leaving.current = true; dialog.current?.close(); return;
        }
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.current?.close();
      }}>
      <div className="reader-bookmarks-heading">
        <h2>{label}</h2>
        <div>{edit}<button type="button" onClick={() => dialog.current?.close()}>{zh ? '关闭' : 'Close'}</button></div>
      </div>
      {content}
    </dialog>
  </>;
}

export function toastText(zh: boolean, toast: Toast) {
  const labels = zh
    ? { added:'书签已保存 · 只保存在这台设备上', removed:'已移除书签', failed:'无法保存书签 · 可复制本节链接留存', undone:'已撤销书签操作' }
    : { added:'Bookmark saved · On this device', removed:'Bookmark removed', failed:'Bookmark could not be saved · You can copy the section link', undone:'Bookmark change undone' };
  return labels[toast];
}
