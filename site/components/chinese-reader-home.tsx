import Link from 'next/link';
import { bookCatalog } from '../config/books.ts';
import { getMessages } from '../config/i18n.ts';
import { site } from '../config/site.ts';
import { getBook } from '../content/book.ts';
import { englishEditionCounts } from '../content/english-edition.ts';
import { readingLocator } from '../content/reading-locator.ts';
import type { ReadingLocator } from '../reading-progress/model.ts';
import { BookChoiceAnchor } from './book-choice-anchor.tsx';
import { ChineseHomeHero } from './reading/chinese-home-hero.tsx';
import { ReaderLandingHeader } from './reader-landing-header.tsx';
import { AppearanceControl } from './ui/appearance-control.tsx';
import { VolumeOneDownload } from './volume-one-download.tsx';
import { ReaderFooter } from './reader-footer.tsx';
import '../styles/chinese-reader-home.css';
import '../styles/reader-editions.css';

const guide = '活交给 AI，我去钓会儿鱼';

export async function ChineseReaderHome({ revisedChapters }: {
  revisedChapters?: readonly ReadingLocator[];
}) {
  const m = getMessages('zh');
  const work = bookCatalog.work.editions.zh;
  const life = bookCatalog.life.editions.zh;
  const chapters = await getBook();
  const availability = englishEditionCounts(chapters.map(chapter => chapter.entry));
  const reading = revisedChapters?.length ? revisedChapters : chapters.map(readingLocator);
  return <div className="v4-zh-home">
    <ReaderLandingHeader locale="zh" />
    <div className="v4-home-body">
      <ChineseHomeHero title={work.title} englishTitle={bookCatalog.work.editions.en.title}
        author={m.authorName} description={work.description} chapters={reading}
        actions={<div className="v4-home-secondary">
          <Link href={work.entry}>目录 · {reading.length} 篇</Link>
          <VolumeOneDownload shortLabel />
        </div>} />
      <nav className="v4-home-shelf" id="books" aria-labelledby="v4-books-title">
        <BookChoiceAnchor />
        <h2 id="v4-books-title">三本书</h2>
        <ul>
          <li>
            <Link href={work.home} aria-current="page">
              <span className="v4-shelf-cover" data-book="work" aria-hidden="true" />
              <span><strong>{work.title}</strong>
                <small>中文 {reading.length} 篇 · 英文全文 {availability.preface + availability.full} 篇</small></span>
            </Link>
          </li>
          <li>
            <Link href={life.entry}>
              <span className="v4-shelf-cover" data-book="life" aria-hidden="true" />
              <span><strong>{life.title}</strong><small>{life.status}</small></span>
            </Link>
          </li>
          <li>
            <div className="v4-shelf-unavailable">
              <span className="v4-shelf-cover" data-book="guide" aria-hidden="true" />
              <span><strong>{guide}</strong><small>在开发中</small></span>
            </div>
          </li>
        </ul>
      </nav>
      <div className="v4-home-utilities">
        <AppearanceControl locale="zh" />
        <a href={site.repository} lang="en">GitHub ↗</a>
      </div>
    </div>
    <ReaderFooter locale="zh" roomyCredits showFeedback />
  </div>;
}
