import { getRevisedBook } from '../../../content/book.ts';
import { readingLocator } from '../../../content/reading-locator.ts';
import { ChineseReaderHome } from '../../../components/chinese-reader-home.tsx';
import { bookCatalog } from '../../../config/books.ts';
import { readingMetadata } from '../../../config/page-metadata.ts';

export const metadata = {
  ...readingMetadata('zh', 'work', { kind: 'home', route: bookCatalog.work.editions.zh.home }),

};

export default async function Home() {
  const revisedChapters = (await getRevisedBook()).map(readingLocator);
  return <ChineseReaderHome revisedChapters={revisedChapters} />;
}
