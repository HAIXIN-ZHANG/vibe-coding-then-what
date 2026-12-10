'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import type { Locale } from '../../config/i18n.ts';

export function ReaderWideContents({ id, locale, open, pinned, togglePin, dismiss, chapterHash, children }: {
  id: string;
  locale: Locale;
  open: boolean;
  pinned: boolean;
  togglePin: () => void;
  dismiss: () => void;
  chapterHash: string;
  children: ReactNode;
}) {
  const panel = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const zh = locale === 'zh';
  useEffect(() => {
    if (!open || !panel.current || !scroller.current) return;
    const scroll = scroller.current;
    const layout = panel.current.closest('.chapter-layout');
    const header = layout?.querySelector('.reader-header');
    const article = layout?.querySelector('.chapter-prose');
    const title = article?.querySelector('h1');
    const links = Array.from(scroll.querySelectorAll<HTMLAnchorElement>('.reader-current-chapter-outline a[href^="#"]'));
    const sections = links.flatMap(link => {
      const heading = document.getElementById(decodeURIComponent(link.hash.slice(1)));
      return heading && article?.contains(heading) ? [{ link, heading }] : [];
    });
    const chapter = scroll.querySelector('[aria-current="page"]');
    if (chapter) {
      const top = scroll.getBoundingClientRect().top;
      const groupTop = chapter.closest('section')?.getBoundingClientRect().top ?? top;
      scroll.scrollTop += Math.max(groupTop - top - 8, chapter.getBoundingClientRect().top - top - 116);
    }
    let frame = 0;
    function assignSection() {
      frame = 0;
      const readingLine = (header?.getBoundingClientRect().bottom ?? 0) + 32;
      const current = title && title.getBoundingClientRect().bottom >= readingLine
        ? undefined : sections.findLast(section => section.heading.getBoundingClientRect().top <= readingLine);
      for (const section of sections) {
        if (section === current) section.link.setAttribute('aria-current', 'location');
        else section.link.removeAttribute('aria-current');
      }
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(assignSection); }
    assignSection();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('hashchange', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('hashchange', schedule);
      cancelAnimationFrame(frame);
    };
  }, [open, chapterHash]);

  return <aside ref={panel} id={id} className="reader-wide-contents" data-open={open}
    aria-labelledby={id + '-title'} aria-hidden={!open} inert={!open}
    onKeyDown={event => {
      if (event.key === 'Escape') { event.preventDefault(); dismiss(); }
    }}>
    <div className="reader-wide-contents-heading">
      <h2 id={id + '-title'}>{zh ? '目录' : 'Contents'}</h2>
      <button type="button" data-contents-pin aria-pressed={pinned} onClick={togglePin}>
        {pinned ? (zh ? '取消固定' : 'Unpin') : (zh ? '固定' : 'Pin')}
      </button>
    </div>
    <div ref={scroller} className="reader-wide-contents-scroll">{children}</div>
  </aside>;
}
