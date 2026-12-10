import Link from 'next/link';
import fragments from '../../content/first-edition-fragments.json';
import { chapterPath, type ChapterEntry } from '../../content/manifest.ts';
import '../../styles/first-edition-links.css';

const inactiveFragments: Readonly<Partial<Record<string, readonly string[]>>> = fragments;

export function FirstEditionLinks({ chapter }: { chapter: ChapterEntry }) {
  const original = chapterPath({ ...chapter, archived: true });
  if (chapter.archived) {
    return <aside className="reader-adaptation-note" aria-label="版本说明">
      <strong>初版</strong><span aria-hidden="true"> · </span>
      <Link href={chapterPath({ ...chapter, archived: undefined })}>查看修订版</Link>
    </aside>;
  }
  return <aside className="chapter-edition-reference" aria-label="版本说明">
    <details id="edition-note">
      <summary>版本说明</summary>
      <p><Link href={original}>查看本章初版</Link></p>
    </details>
    {inactiveFragments[chapter.slug]?.map(id =>
      <div key={id} id={id} tabIndex={-1} role="group" aria-label="这一段来自初版"
        className="first-edition-fragment reader-adaptation-note">
        <p>这一段来自初版。<Link href={original + '#' + encodeURIComponent(id)}>查看初版这一段</Link></p>
      </div>)}
  </aside>;
}
