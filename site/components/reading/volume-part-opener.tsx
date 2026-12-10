import Link from 'next/link';
import { bookCatalog } from '../../config/books.ts';
import { mapFromPart } from '../../config/volume-map-paths.ts';
import { chapterNumber, chapterPath, type ChapterEntry } from '../../content/manifest.ts';
import type { PartOpeners } from '../../content/part-openers.ts';
import { VolumePartSurface } from './volume-book-map.tsx';

const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

export function VolumePartOpener({ source, chapters }: {
  source: PartOpeners['sections'][number];
  chapters: readonly ChapterEntry[];
}) {
  return <VolumePartSurface>
    <header className="volume-map-header">
      <Link className="volume-pane-close" href="/zh/read/" aria-label="返回目录" title="返回目录"><span aria-hidden="true">‹</span></Link>
      <Link className="volume-part-book" href={bookCatalog.work.editions.zh.home}>{bookCatalog.work.editions.zh.title}</Link>
      <Link className="volume-part-map-icon" href={mapFromPart(source.part)} aria-label="全书地图" title="全书地图">
        <span aria-hidden="true">☰</span>
      </Link>
    </header>
    <article className="volume-part-body" aria-labelledby="volume-part-title">
      <header className="volume-part-start">
        <p className="volume-part-number" aria-label={source.label}>{roman[source.part - 1]}</p>
        <h1 id="volume-part-title">{source.name}</h1>
      </header>
      <p className="volume-part-intro">{source.introduction}</p>
      <nav aria-label={`${source.label}章节`}>
        <ol className="volume-part-chapters">
          {chapters.map(chapter => <li key={chapter.id}>
            <Link href={chapterPath(chapter)}>
              <span className="volume-part-chapter-number" aria-hidden="true">{chapterNumber(chapter)}</span>
              <span>{chapter.title}</span>
            </Link>
          </li>)}
        </ol>
      </nav>
      <Link className="volume-part-map-link" href={mapFromPart(source.part)}>看全书地图 <span aria-hidden="true">→</span></Link>
      <p><Link className="text-link" href="/read/" hrefLang="en" aria-label="打开英文目录">英文目录</Link></p>
    </article>
  </VolumePartSurface>;
}
