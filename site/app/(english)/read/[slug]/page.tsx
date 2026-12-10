import { Fragment } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getEnglishBook, getRevisedBook, getReaderEnglishBook, getReaderEnglishProofs } from '../../../../content/book.ts';
import { hasEnglishEdition, hasOriginalEnglish, englishAvailability, englishStatus, originalEnglishPath, revisedEnglish } from '../../../../content/english-edition.ts';
import { MarkdownContent } from '../../../../components/reading/markdown-content.tsx';
import { PassageSelectionReport } from '../../../../components/reading/passage-selection-report.tsx';
import { PassageLanding } from '../../../../components/reading/chapter-media.tsx';
import { ReadingProgress } from '../../../../components/reading/reading-progress.tsx';
import { readingLocator } from '../../../../content/reading-locator.ts';
import { ContinueReading } from '../../../../components/reading/continue-reading.tsx';
import { ChapterOpener } from '../../../../components/reading/chapter-opener.tsx';
import { chapterOpening } from '../../../../content/chapter-display.ts';
import { BookInfo } from '../../../../components/reading/book-info.tsx';
import { BookNavigation } from '../../../../components/reading/book-navigation.tsx';
import { OnThisPage } from '../../../../components/reading/on-this-page.tsx';
import { ReaderLayout } from '../../../../components/reading/reader-layout.tsx';
import { ReaderLandingHeader } from '../../../../components/reader-landing-header.tsx';
import { hasEnglishClosingNavigation } from '../../../../components/reading/english-closing-navigation.ts';
import { chapterLanguageOptions } from '../../../../components/reading/chapter-language-options.ts';
import { ReaderFooter } from '../../../../components/reader-footer.tsx';
import { ChapterPagination, chapterEndNext } from '../../../../components/reading/chapter-pagination.tsx';
import { ChapterFigure } from '../../../../components/reading/chapter-figure.tsx';
import { authoredCaption } from '../../../../components/reading/authored-caption.ts';
import { getMessages, localePath } from '../../../../config/i18n.ts';
import { chapterManifest, chapterNumber, chapterPath, chaptersForBook } from '../../../../content/manifest.ts';
import { readingMetadata } from '../../../../config/page-metadata.ts';

type OverviewProps = { params: Promise<{ slug: string }> };
const messages = getMessages('en');
const bookChapters = chaptersForBook(chapterManifest, 'work');
const chapters = bookChapters.filter(entry => hasEnglishEdition(entry.id));
const hasComparison = (id: string) => Boolean(revisedEnglish(id)) && hasOriginalEnglish(id);

export const dynamicParams = false;

export function generateStaticParams() {
  return chapters.flatMap(({ id, slug }) =>
    hasComparison(id) ? [{ slug }, { slug: `original-${slug}` }] : [{ slug }]);
}

async function getChapter(params: OverviewProps['params']) {
  const { slug } = await params;
  const comparison = slug.startsWith('original-');
  const chapter = chapters.find(entry => comparison ? `original-${entry.slug}` === slug : entry.slug === slug);
  if (!chapter || (comparison && !hasComparison(chapter.id))) notFound();
  return { chapter, comparison, route: comparison ? originalEnglishPath(chapter.slug) : chapterPath(chapter, 'en') };
}

export async function generateMetadata({ params }: OverviewProps): Promise<Metadata> {
  const { chapter, comparison, route } = await getChapter(params);
  const proof = comparison ? undefined : revisedEnglish(chapter.id);
  return {
    ...readingMetadata('en', chapter.bookId, { kind: englishAvailability(chapter.id, comparison) === 'overview' ? 'overview' : 'chapter',
      chapterId: chapter.id, route, title: `${proof ? proof.title : messages.chapterLabels[chapter.id]} | ${messages.title}`,
      alternate: comparison ? undefined : chapterPath(chapter, 'zh'),
      description: `${messages.chapterBenefits[chapter.id] ?? proof?.title ?? chapter.title} ${englishStatus(chapter.id, comparison)}.` }),
    ...(comparison ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function ChapterOverview({ params }: OverviewProps) {
  const { chapter, comparison, route } = await getChapter(params);
  const [english, originalEnglish, proofs, chinese] =
    await Promise.all([getReaderEnglishBook(), getEnglishBook(), getReaderEnglishProofs(), getRevisedBook()]);
  const proof = comparison ? undefined : proofs.find(item => item.body.entry.id === chapter.id);
  const body = (comparison ? originalEnglish : english).find(item => item.entry.id === chapter.id);
  const overviewTarget = !body && !comparison ? chinese.find(item => item.entry.id === chapter.id)?.entry : undefined;
  const pairedChinese = proof?.chineseHref ?? chapterPath({ ...(overviewTarget ?? chapter), archived: comparison ? true : undefined }, 'zh');
  const language = { ...chapterLanguageOptions(chapter, 'en'), href: pairedChinese, trial: body?.entry.localPreview,
    english: (body ? 'full' : 'overview') as 'full' | 'overview' };
  if (body) {
    const opening = chapterOpening(body);
    const sharing = {
      chapterId: chapter.id, chapterTitle: body.title, sourceHash: body.entry.sha256, locale: 'en' as const,
      bookId: chapter.bookId, chapterNumber: chapterNumber(chapter), publicPath: route,
    };
    const blocks = body.tree.children;
    const last = blocks.at(-1);
    const closingNavigation = hasEnglishClosingNavigation(last, bookChapters) ? last : undefined;
    const outline = body.headings.length > 0 && <OnThisPage label="On this page" headings={body.headings} />;
    const counterpart = proof ? 'Read the revised Chinese' : 'Read the original Chinese';
    return <ReaderLayout locale="en" chapter={{ title: body.title, sourceHash: body.entry.sha256, language,
      next: chapterEndNext('en', chapter, chapters, english) }}
      continuation={<ContinueReading locale="en" chapters={chinese.map(readingLocator)} english={english.map(readingLocator)} compact />}
      navigation={<BookNavigation chapters={chapters} currentId={chapter.id} locale="en" outline={outline} />}
      outline={outline} bookInfo={<BookInfo locale="en" />}>
      <article className="chapter-prose" data-chapter-id={chapter.id} data-source-sha256={body.entry.sha256}>
        <PassageLanding />
        <PassageSelectionReport context={sharing} />
        {!comparison && <ReadingProgress chapter={{ ...readingLocator(body), href: route }} locale="en" />}
        <aside className="reader-adaptation-note">
          {proof ? 'Paired with the current Chinese text. ' : 'Original English edition. '}
          <Link href={pairedChinese} hrefLang="zh">{counterpart}</Link>
          {comparison && <>{' · '}<Link href={chapterPath(chapter, 'en')}>Revised edition</Link></>}
        </aside>
        <ChapterOpener chapter={body} opening={opening} sharing={sharing} />
        {blocks.map((node,index) => {
          if (node === opening.title || node === opening.lead?.paragraph || node === closingNavigation ||
              proof?.consumedFigureCaptions.has(index)) return null;
          if (proof && index > 0 && authoredCaption(blocks[index-1], node)) return null;
          const figure = proof?.figures.get(index);
          if (figure) return <ChapterFigure figure={figure} locale="en" key={index} />;
          const caption = proof ? authoredCaption(node, blocks[index+1]) : undefined;
          const overlay = proof?.overlays.get(index);
          return <Fragment key={index}>
            <MarkdownContent node={node} sharing={sharing} caption={caption} />
            {overlay && <ChapterFigure figure={overlay} locale="en" />}
          </Fragment>;
        })}
      </article>
      <ChapterPagination locale="en" chapter={chapter} chapters={chapters} bodies={english} source={body} />
    </ReaderLayout>;
  }
  return <div className="english-chapter-overview">
    <ReaderLandingHeader locale="en" language={{ href: pairedChinese, label: 'Read the full chapter in Chinese' }} />
    <article className="chapter-overview" data-chapter-overview={chapter.id}>
    <h1>{messages.chapterLabels[chapter.id]}</h1>
    <p className="chapter-overview-benefit">{messages.chapterBenefits[chapter.id]}</p>
    <p className="chapter-overview-availability">{messages.chapterAvailability}.</p>
    <div className="chapter-overview-actions">
      <Link className="button" href={pairedChinese} hrefLang="zh">
        {comparison ? messages.readOriginal : 'Read the full chapter in Chinese'} <span aria-hidden="true">→</span>
      </Link>
      {comparison && revisedEnglish(chapter.id) && <Link href={chapterPath(chapter, 'en')}>Read the revised English chapter</Link>}
      <Link className="text-link" href={localePath('en', 'read/')}>{messages.contents}</Link>
    </div>
    <ChapterPagination locale="en" chapter={chapter} chapters={chapters} bodies={english} />
  </article><ReaderFooter locale="en" showLanguage={false} /></div>;
}
