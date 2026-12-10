import Link from 'next/link';
import { bookCatalog } from '../config/books.ts';
import { englishEditionCounts, englishFullLabel, englishOverviewLabel } from '../content/english-edition.ts';
import { getRevisedBook, getReaderEnglishBook } from '../content/book.ts';
import { readingLocator } from '../content/reading-locator.ts';
import { BookChoiceAnchor } from './book-choice-anchor.tsx';
import { EnglishHomeHero } from './reading/english-home-hero.tsx';
import { ReaderLandingHeader } from './reader-landing-header.tsx';
import { VolumeOneDownload } from './volume-one-download.tsx';
import { ReaderFooter } from './reader-footer.tsx';
import { ReaderBookCover } from './reader-book-cover.tsx';
import '../styles/chinese-reader-home.css';
import '../styles/reader-editions.css';

export async function HomePage() {
  const [chinese, english] = await Promise.all([getRevisedBook(), getReaderEnglishBook()]);
  const work = bookCatalog.work.editions.en;
  const life = bookCatalog.life.editions.en;
  const availability = englishEditionCounts(chinese.map(chapter => chapter.entry));
  return <div className="v4-en-home">
    <ReaderLandingHeader locale="en" />
    <div className="v4-home-body">
      <EnglishHomeHero chinese={chinese.map(readingLocator)} english={english.map(readingLocator)} availability={availability}
        actions={<div className="v4-home-secondary">
          <Link href={work.entry}>Contents</Link>
          <VolumeOneDownload locale="en" />
        </div>} />
      <nav className="v4-home-shelf" id="books" aria-labelledby="v4-books-title">
        <BookChoiceAnchor />
        <h2 id="v4-books-title">Three books</h2>
        <ul>
          <li><Link href={work.home} aria-current="page">
            <ReaderBookCover book="work" locale="en" className="v4-shelf-cover" />
            <span><strong>{work.title}</strong>
              <small>{chinese.length} pieces in Chinese · {englishFullLabel(availability)} in full in English · {englishOverviewLabel(availability.overview)}</small></span>
          </Link></li>
          <li><Link href={life.entry}>
            <ReaderBookCover book="life" locale="en" className="v4-shelf-cover" />
            <span><strong>{life.title}</strong><small>In development</small></span>
          </Link></li>
          <li><div className="v4-shelf-unavailable">
            <ReaderBookCover book="guide" locale="en" className="v4-shelf-cover" />
            <span><strong>Leave It to the Agents. I’m Going Fishing.</strong><small>In development</small></span>
          </div></li>
        </ul>
      </nav>
    </div>
    <ReaderFooter locale="en" roomyCredits showFeedback />
  </div>;
}
