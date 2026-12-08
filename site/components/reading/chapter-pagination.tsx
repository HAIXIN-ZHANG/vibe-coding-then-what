import Link from 'next/link';
import { bookCatalog } from '../../config/books.ts';
import { getMessages, type Locale } from '../../config/i18n.ts';
import { chapterNeighbors, chapterNumber, chapterPath, type ChapterEntry } from '../../content/manifest.ts';
import type { LoadedChapter } from '../../content/load-book.ts';
import { firstChapterSentence } from '../../content/chapter-display.ts';
import { englishStatus, revisedEnglish } from '../../content/english-edition.ts';
import { nodeText } from '../../content/markdown.ts';
import { SectionLinkActions } from './section-link-actions.tsx';
import '../../styles/chapter-opener-end.css';

type Props = {
  locale: Locale;
  chapter: ChapterEntry;
  chapters: readonly ChapterEntry[];
  bodies: readonly LoadedChapter[];
  source?: LoadedChapter;
};

export function chapterEndNext(locale: Locale, chapter: ChapterEntry, chapters: readonly ChapterEntry[], bodies: readonly LoadedChapter[]) {
  const { next } = chapterNeighbors(chapters, chapter);
  if (!next) return undefined;
  const body = bodies.find(item => item.entry.id === next.id && item.entry.locale === locale);
  return {
    id: next.id,
    href: chapterPath(next, locale),
    title: body?.title ?? getMessages(locale).chapterLabels[next.id] ?? next.title,
    number: chapterNumber(next),
    overview: locale === 'en' && !body,
    excerpt: body && firstChapterSentence(body.tree, locale),
  };
}

export function ChapterPagination({ locale, chapter, chapters, bodies, source }: Props) {
  const messages = getMessages(locale);
  const zh = locale === 'zh';
  const labels = messages.pagination;
  const { previous } = chapterNeighbors(chapters, chapter);
  const next = chapterEndNext(locale, chapter, chapters, bodies);
  const position = zh ? labels.next : 'Next in English';
  const nextLabel = next?.number === undefined ? position : `${position} · ${zh ? next.number : `Chapter ${next.number}`}`;
  const heading = source?.tree.children.findLast(block => block.type === 'heading');
  const headingId = heading?.data?.id;

  const previousLink = previous && <Link href={chapterPath(previous, locale)} rel="prev" className="chapter-end-prev">
    <span aria-hidden="true">‹</span>{zh ? labels.previous : 'Previous'}
    <span className="visually-hidden"> · {(zh ? undefined : revisedEnglish(previous.id)?.title) ?? messages.chapterLabels[previous.id] ?? previous.title}</span>
  </Link>;
  const nextLink = next && <Link href={next.href} className="chapter-end-next">
    {zh ? labels.next : next.overview ? 'Read overview' : 'Next chapter'}<span aria-hidden="true">›</span>
    <span className="visually-hidden"> · {next.title}</span>
  </Link>;

  return <>
    {next && <div className="chapter-end-marker" data-reader-end-marker aria-hidden="true" />}
    <nav className="chapter-pagination chapter-end" aria-label={labels.label}>
      {next ? <Link href={next.href} rel="next" className="chapter-next">
        <span className="chapter-next-label">{nextLabel}</span>
        <strong className="chapter-next-title">{next.title}</strong>
        {next.excerpt && <span className="chapter-next-excerpt">{next.excerpt}</span>}
        {next.overview && <span className="chapter-next-availability">{englishStatus(next.id)}</span>}
      </Link> : <Link href={bookCatalog[chapter.bookId].editions[locale].entry} className="pagination-index chapter-next">
        <span className="chapter-next-label">{labels.last}</span>
        <strong className="chapter-next-title">{labels.directory}</strong>
      </Link>}
      {source && heading && headingId
        ? <SectionLinkActions chapterEnd={{ previous: previousLink, next: nextLink }} headingId={headingId} headingTitle={nodeText(heading)}
            context={{ chapterId: source.entry.id, chapterTitle: source.title, sourceHash: source.entry.sha256, locale,
              bookId: chapter.bookId, chapterNumber: chapterNumber(chapter), publicPath: chapterPath(chapter, locale) }} />
        : <><div className="chapter-end-actions">{previousLink}{nextLink}</div></>}
    </nav>
  </>;
}
