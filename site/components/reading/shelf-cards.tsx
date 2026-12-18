'use client';

import Link from 'next/link';
import { bookCatalog, readingRoot, type BookId } from '../../config/books.ts';
import { withBasePath } from '../../config/deployment.ts';
import { getMessages, type Locale } from '../../config/i18n.ts';
import type { ReadingLocator } from '../../reading-progress/model.ts';
import { ReaderBookCover } from '../reader-book-cover.tsx';
import { RecoveredSectionLink, useLastPosition } from './continue-reading.tsx';

export type ShelfItem = { id: BookId; home: string | null; chapters: ReadingLocator[] };
type Props = { item: ShelfItem; locale: Locale };
const local = (href: string) => withBasePath(href, process.env.NEXT_PUBLIC_BASE_PATH);

function shelfScope(id: BookId, locale: Locale, available: boolean) {
  const zh = locale === 'zh';
  if (id === 'life') return zh ? '序、52 篇与尾声' : 'Preface, 52 essays and afterword';
  if (id === 'work') return zh ? '中英文全本' : 'Chinese and English';
  return available ? '中文 beta · 序、第 1–17 章' : zh ? '写作中' : 'In progress · No English edition';
}

function usePlace({ item, locale }: Props) {
  const zh = locale === 'zh';
  const saved = useLastPosition(locale, zh ? item.chapters : [], zh ? [] : item.chapters, [], item.id);
  const number = saved && item.chapters.indexOf(saved.chapter);
  const label = number && !(item.id !== 'guide' && number === item.chapters.length - 1)
    ? zh ? '第 ' + number + (item.id === 'life' ? ' 篇' : ' 章')
      : (item.id === 'life' ? 'Essay ' : 'Chapter ') + number
    : number ? (zh ? '尾声' : item.id === 'work' ? 'Closing' : 'Afterword') : (zh ? '序' : 'Preface');
  const last = (zh ? '上次读到 · ' : 'Last read · ') + label;
  const copy = getMessages(locale).continueReading;
  return { saved, last, fallback: saved?.stale ? copy.fallback : null,
    action: saved?.stale ? copy.restart : saved ? zh ? '继续阅读' : 'Continue' : zh ? '开始阅读' : 'Start reading' };
}

export function BookEntry({ item, locale, quote }: Props & { quote: string }) {
  const { saved, last, fallback, action } = usePlace({ item, locale });
  const zh = locale === 'zh';
  const title = bookCatalog[item.id].editions[locale].title;
  const start = item.chapters[0].href;
  // Keep the opening and contents links identifiable if progress arrives after keyboard focus.
  const opening = <a key="opening" className={saved ? undefined : 'entry-primary'} href={local(start)}>
    {saved ? zh ? '从头读' : 'Start again' : action}
  </a>;
  return <header className="entry-hero" data-resume={!!saved}>
    <div className="entry-cover"><ReaderBookCover book={item.id} locale={locale} eager alt={title} /></div>
    <div className="entry-intro">
      <small>{item.id === 'guide' ? '制作指南 · 中文' : zh ? '第二册 · 十辑' : 'Volume II · Ten parts'}</small>
      <h1>{item.id === 'life' && zh ? title.split(/(?<=，)/).map(part => <span key={part}>{part}</span>) : title}</h1>
    </div>
    <div className="entry-next">
      {saved ? <div className="entry-last" id="last-read">
        <small>{last}</small>
        <strong>{saved.chapter.title}</strong>
        {saved.nearby && <small>{zh ? '回到上次读到的附近' : 'Resume near where you left off'}</small>}
        {fallback && <small>{fallback}</small>}
        <RecoveredSectionLink locale={locale} result={saved} />
      </div> : <blockquote>{quote}</blockquote>}
      <div className="entry-buttons">
        {saved ? <a key="resume" className="entry-primary" href={local(saved.href)} aria-describedby="last-read">
          {!fallback && !zh ? 'Continue reading' : action}
        </a> : opening}
        <Link key="contents" prefetch={false} href={readingRoot(item.id, locale)}>{zh ? '目录' : 'Contents'}</Link>
        {saved && opening}
      </div>
      <small>{shelfScope(item.id, locale, true)}</small>
    </div>
  </header>;
}

export function EditionActions({ item, locale, inline = false }: Props & { inline?: boolean }) {
  const { saved, last, fallback, action } = usePlace({ item, locale });
  const start = item.chapters[0].href;
  const title = bookCatalog[item.id].editions[locale].title;
  const startLabel = saved ? locale === 'zh' ? '从头读' : 'Start again' : action;
  return <>
    {(!inline || saved) && <small>{saved ? last : shelfScope(item.id, locale, true)}</small>}
    {saved?.nearby && <small>{locale === 'zh' ? '回到上次读到的附近' : 'Resume near where you left off'}</small>}
    {fallback && <small>{fallback}</small>}
    <div className="entry-actions">
      {/* Keep a focused start link pointing to the opening when saved progress arrives. */}
      {saved && <a href={local(saved.href)} aria-label={action + ' · ' + title}>{action}</a>}
      <a href={local(start)} aria-label={startLabel + ' · ' + title}>{startLabel}</a>
    </div>
    <RecoveredSectionLink locale={locale} result={saved} />
  </>;
}

export function ShelfCards({ items, locale, current }: { items: ShelfItem[]; locale: Locale; current?: BookId }) {
  const zh = locale === 'zh';
  const books = zh ? { work: '第一册', life: '第二册', guide: '制作指南' }
    : { work: 'Volume I', life: 'Volume II', guide: 'Production guide' };
  return <nav id="books" className={current ? 'entry-strip' : 'entry-list'} aria-label={zh ? '三本书' : 'Three books'}>
    <ul>{items.map(item => {
      const title = bookCatalog[item.id].editions[locale].title;
      const active = item.id === current;
      return <li key={item.id} data-edition={item.id} aria-label={title}>
        <ReaderBookCover book={item.id} locale={locale} />
        <div>
          {!current && <small>{books[item.id]}</small>}
          <h2>{item.home ? <Link prefetch={false} href={item.home} aria-current={active ? 'page' : undefined}>{title}</Link> : title}</h2>
          {active ? <small>{zh ? '当前这本' : 'Current book'}</small> : item.home
            ? <EditionActions item={item} locale={locale} /> : <small>{shelfScope(item.id, locale, false)}</small>}
        </div>
      </li>;
    })}</ul>
  </nav>;
}
