import { FirstEditionLinks } from './first-edition-links.tsx';
import { mapFromChapter } from '../../config/volume-map-paths.ts';
import { VolumeMapLink } from './volume-map-link.tsx';
import { Fragment } from 'react';
import { chapterNumber, chapterPath } from '../../content/manifest.ts';
import { PassageSelectionReport } from './passage-selection-report.tsx';
import { ChapterPagination, chapterEndNext } from './chapter-pagination.tsx';
import { chapterLanguageOptions } from './chapter-language-options.ts';
import { ChapterAudio, PassageLanding } from './chapter-media.tsx';
import { CaseIndex } from './case-index.tsx';
import { BrowserShortReadingLink, browserShortReadingSection } from './browser-short-reading.tsx';
import { findRecording } from '../../content/chapter-recordings.ts';
import { loadReadingFigures } from '../../content/reading-figures.ts';
import { ChapterFigure } from './chapter-figure.tsx';
import { EnrolmentFigure } from './enrolment-figure.tsx';
import type { LoadedChapter } from '../../content/load-book.ts';
import { BookNavigation } from './book-navigation.tsx';
import { OnThisPage } from './on-this-page.tsx';
import { authoredCaption } from './authored-caption.ts';
import { MarkdownContent } from './markdown-content.tsx';
import { ReaderLayout } from './reader-layout.tsx';
import { readingLocator } from '../../content/reading-locator.ts';
import { chapterOpening } from '../../content/chapter-display.ts';
import { ChapterOpener } from './chapter-opener.tsx';
import { ReadingProgress } from './reading-progress.tsx';
import { ContinueReading } from './continue-reading.tsx';
import { BookInfo } from './book-info.tsx';

// F01's existing annotation is paired with the desktop Figma reading frame.
const browserNote = '“开始时禁用”是我们为这个例子选择的产品行为，方便用户看出它还没准备好。它不代表所有网站、所有按钮都必须如此设计。';

export async function ChapterReader({ chapter, book, navigationBook = book }: {
  chapter: LoadedChapter; book: readonly LoadedChapter[]; navigationBook?: readonly LoadedChapter[];
}) {
  const chapters = book.map(item => item.entry);
  const outline = chapter.headings.length > 0 && <OnThisPage label="本章目录" headings={chapter.headings} />;
  const bookNavigation = <BookNavigation chapters={navigationBook.map(item => item.entry)} currentId={chapter.entry.id} locale="zh" outline={outline} />;
  const blocks = chapter.tree.children;
  const opening = chapterOpening(chapter);
  const figures = await loadReadingFigures(chapter);
  const imageCaptions = new Set([...chapter.markdownFigures?.values() ?? []].map(item => item.captionIndex));
  const noteIndex = chapter.entry.id === 'F01' ? blocks.findIndex((node, index) => {
    const previous = blocks[index - 1];
    return node.type === 'paragraph' && node.children.length === 1 && node.children[0].type === 'text' &&
      node.children[0].value.startsWith(browserNote) && previous?.type === 'paragraph' &&
      previous.children.some(child => child.type === 'inlineCode' && child.value === 'type="button"');
  }) : -1;
  const diagram = chapter.entry.id === 'G01' && !chapter.entry.localPreview ? blocks.find(node =>
    node.type === 'code' && node.data?.sectionTitle === '先画一张够用的图') : undefined;
  const audio = findRecording(chapter.entry.id, 'zh', chapter.entry.sha256);
  const sharing = {
    chapterId: chapter.entry.id, chapterTitle: chapter.title, sourceHash: chapter.entry.sha256,
    bookId: chapter.entry.bookId, chapterNumber: chapterNumber(chapter.entry),
    publicPath: chapterPath(chapter.entry),
  };
  const revisedMap = !chapter.entry.archived &&
    <VolumeMapLink path={mapFromChapter(chapterPath(chapter.entry), chapter.entry.part)} />;
  return <ReaderLayout locale="zh" mapLink={revisedMap || undefined} chapter={{ title: chapter.title, sourceHash: chapter.entry.sha256, language: chapterLanguageOptions(chapter.entry, 'zh'),
    next: chapterEndNext('zh', chapter.entry, chapters, book) }}
    continuation={<ContinueReading locale="zh" chapters={navigationBook.map(readingLocator)} compact />} navigation={bookNavigation} outline={outline} bookInfo={<BookInfo locale="zh" />}>
      <article className="chapter-prose" data-chapter-id={chapter.entry.id} data-source-sha256={chapter.entry.sha256}>
        <PassageLanding />
        <PassageSelectionReport context={sharing} />
        {!chapter.entry.archived && <ReadingProgress chapter={readingLocator(chapter)} />}
        <ChapterOpener chapter={chapter} opening={opening} sharing={sharing} />
        <FirstEditionLinks chapter={chapter.entry} />
        {audio && <ChapterAudio recording={audio} />}
        {blocks.map((node, index) => {
          if (index === noteIndex || node === opening.title || node === opening.lead?.paragraph) return null;
          if (noteIndex > 0 && index === noteIndex - 1) return <div className="chapter-note-pair" key={index}>
            <MarkdownContent node={node} sharing={sharing} />
            <MarkdownContent node={blocks[noteIndex]} sharing={sharing} noteLead={browserNote} />
          </div>;
          if (imageCaptions.has(index) || (chapter.entry.localPreview && index > 0 && authoredCaption(blocks[index - 1], node))) return null;
          const caption = chapter.entry.localPreview ? authoredCaption(node, blocks[index + 1]) : undefined;
          const authored = chapter.markdownFigures?.get(index);
          if (authored) return <ChapterFigure figure={authored.figure} key={index} />;
          const figure = figures.get(index);
          return <Fragment key={index}>
            {node === diagram ? <EnrolmentFigure /> : null}
            {figure?.place === 'before' && <ChapterFigure figure={figure} />}
            {figure?.place === 'before' ? <details className="chapter-figure-original">
              <summary>{figure.originalLabel ?? '查看原文文字图'}</summary>
              <MarkdownContent node={node} sharing={sharing} caption={caption} />
            </details> : <MarkdownContent node={node} sharing={sharing} caption={caption} />}
            {figure?.place === 'after' && <ChapterFigure figure={figure} />}
            {chapter.entry.id === 'F01' && node.type === 'heading' && node.data?.id === browserShortReadingSection &&
              <p><BrowserShortReadingLink locale="zh" returning trial={chapter.entry.localPreview} /></p>}
          </Fragment>;
        })}
      </article>
      {chapter.entry.id === 'opening' && <CaseIndex trial={chapter.entry.localPreview} />}
      <ChapterPagination locale="zh" chapter={chapter.entry} chapters={chapters} bodies={book} source={chapter} />
  </ReaderLayout>;
}
