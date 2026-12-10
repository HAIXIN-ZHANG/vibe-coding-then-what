import Link from 'next/link';
import { getRevisedBook } from '../../../../content/book.ts';
import { ReaderLandingHeader } from '../../../../components/reader-landing-header.tsx';
import { ReaderFooter } from '../../../../components/reader-footer.tsx';
import { AppearanceControl } from '../../../../components/ui/appearance-control.tsx';
import { ReadingIndex } from '../../../../components/reading-index.tsx';
import { bookCatalog } from '../../../../config/books.ts';
import { getMessages } from '../../../../config/i18n.ts';
import { readingMetadata } from '../../../../config/page-metadata.ts';

const messages = getMessages('zh');
export const metadata = {
  ...readingMetadata('zh', 'work', { kind: 'directory', route: bookCatalog.work.editions.zh.entry,
    title: `${messages.contents} | ${messages.title}` }),

};

export default async function Chapters() {
  return <div className="v4-zh-directory">
    <ReaderLandingHeader locale="zh" directory />
    <ReadingIndex locale="zh" localChapters={await getRevisedBook()} mapLink={<Link href="/zh/read/map/">全书地图</Link>} />
    <ReaderFooter locale="zh" languageHref="/read/" roomyCredits showFeedback extra={<><Link href="/zh/#books">选书</Link><AppearanceControl locale="zh" /></>} />
  </div>;
}
