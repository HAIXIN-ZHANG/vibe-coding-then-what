import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Locale } from '../../config/i18n.ts';
import { getMessages, localePath } from '../../config/i18n.ts';
import type { ChapterEntry } from '../../content/manifest.ts';
import { chapterManifest, chapterNumber, chapterPath } from '../../content/manifest.ts';
import { readingParts } from '../../content/reading-parts.ts';
import { englishAvailability, englishEditionCounts, revisedEnglish } from '../../content/english-edition.ts';
import { ChapterNavigation } from './chapter-navigation.tsx';

export function EnglishOriginals({ count }: { count: number }) {
  if (!count) return null;
  return <section className="english-originals" aria-label="In Chinese only">
    <p>In Chinese only</p>
    <Link href={localePath('zh', 'read/')} hrefLang="zh">
      <span className="english-originals-copy">
        <span>{count} more pieces across eight parts</span>
        <small>Opens the Chinese edition’s contents</small>
      </span>
      <strong lang="zh-CN">中文目录</strong>
    </Link>
  </section>;
}

export function BookNavigation({ chapters, currentId, locale, outline }: {
  chapters: readonly ChapterEntry[]; currentId: string; locale: Locale; outline?: ReactNode;
}) {
  const messages = getMessages(locale);
  if (locale === 'en') {
    const { unavailable } = englishEditionCounts(chapterManifest.filter(chapter => chapter.bookId === 'work'));
    return <div className="english-chapter-navigation">
      <ChapterNavigation label="Book navigation" currentOutline={outline} groups={[{
        id: 'english', title: 'In English', chapters: chapters.map(chapter => ({
          id: chapter.id, number: chapterNumber(chapter),
          title: revisedEnglish(chapter.id)?.title ?? messages.chapterLabels[chapter.id],
          availability: englishAvailability(chapter.id) === 'overview' ? 'Overview' : 'Full text',
          status: 'available', current: chapter.id === currentId, href: chapterPath(chapter, locale),
        })),
      }]} />
      <EnglishOriginals count={unavailable} />
    </div>;
  }
  const groups = readingParts(chapters, locale).map(part => ({
    id: part.id,
    title: part.title,
    chapters: part.entries.map(chapter => ({
      id: chapter.id, number: chapterNumber(chapter), title: chapter.title, status: 'available' as const, href: chapterPath(chapter, locale),
      current: chapter.id === currentId, availability: '',
    })),
  }));
  return <>
    <Link className="book-overview" href={localePath(locale)}>本书首页</Link>
    <ChapterNavigation label="全书导航" groups={groups} showAvailability={false} currentOutline={outline} />
  </>;
}
