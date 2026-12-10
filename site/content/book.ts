import { loadLocalEnglish } from './local-english-intake.ts';
import { localEnglishPairs } from './local-english-pairs.ts';
import { localEntries, localFigureProofs } from './local-edition.ts';
import { loadEnglishBook } from './load-english.ts';
import { cache } from 'react';
import type { BookId } from '../config/books.ts';
import { loadBook, loadedChaptersForBook } from './load-book.ts';
import { chapterManifest } from './manifest.ts';

// Deduplicate source validation/parsing within a server-rendering pass; no browser fetch.
export type ReadingBook = Awaited<ReturnType<typeof loadBook>>;
const getChapters = cache(() => loadBook());

export const getBook = cache(async (bookId: BookId = 'work') =>
  loadedChaptersForBook(await getChapters(), bookId));

export const getEnglishBook = cache(async () => loadEnglishBook(await getChapters()));

export const getOriginalBook = cache(() =>
  loadBook(process.cwd(), chapterManifest.map(entry => ({ ...entry, archived: true }))));
export const getRevisedBook = cache(() => loadBook(process.cwd(), localEntries, localFigureProofs));

export const getReaderEnglishProofs = cache(async () =>
  loadLocalEnglish(await getRevisedBook(), localEnglishPairs));

export const getReaderEnglishBook = cache(async () => {
  const [chinese, original, revised] = await Promise.all([getBook(), getEnglishBook(), getReaderEnglishProofs()]);
  return chinese.flatMap(chapter => {
    const body = revised.find(item => item.body.entry.id === chapter.entry.id)?.body
      ?? original.find(item => item.entry.id === chapter.entry.id);
    return body ? [body] : [];
  });
});
