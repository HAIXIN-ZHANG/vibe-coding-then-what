import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getOriginalBook, getRevisedBook } from '../../../../../content/book.ts';
import { hasEnglishEdition } from '../../../../../content/english-edition.ts';
import { ChapterReader } from '../../../../../components/reading/chapter-reader.tsx';
import { chapterPath } from '../../../../../content/manifest.ts';
import { getMessages } from '../../../../../config/i18n.ts';
import { readingMetadata } from '../../../../../config/page-metadata.ts';

type ChapterPageProps = { params: Promise<{ slug: string }> };
const originalPrefix = 'original-';
export const dynamicParams = false;

export async function generateStaticParams() {
  const [original, revised] = await Promise.all([getOriginalBook(), getRevisedBook()]);
  return [...revised.map(({ entry }) => ({ slug: entry.slug })),
    ...original.map(({ entry }) => ({ slug: originalPrefix + entry.slug }))];
}

async function requestedChapter(params: ChapterPageProps['params']) {
  const { slug } = await params;
  const archived = slug.startsWith(originalPrefix);
  const revised = await getRevisedBook();
  const chapters = archived ? await getOriginalBook() : revised;
  const chapter = chapters.find(({ entry }) => entry.slug === (archived ? slug.slice(originalPrefix.length) : slug));
  if (!chapter) notFound();
  return { chapter, chapters, revised };
}

export async function generateMetadata({ params }: ChapterPageProps): Promise<Metadata> {
  const { chapter } = await requestedChapter(params);
  const { entry } = chapter;
  const alternate = !entry.archived && hasEnglishEdition(entry.id) ? chapterPath(entry, 'en') : undefined;
  return {
    ...readingMetadata('zh', entry.bookId, { kind: 'chapter', chapterId: entry.id, route: chapterPath(entry),
      alternate, title: `${chapter.title} | ${getMessages('zh').title}`, description: `${chapter.title} · 中文全卷。` }),
    ...(entry.archived ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function ChapterPage({ params }: ChapterPageProps) {
  const { chapter, chapters, revised } = await requestedChapter(params);
  return <ChapterReader chapter={chapter} book={chapters} navigationBook={revised} />;
}
