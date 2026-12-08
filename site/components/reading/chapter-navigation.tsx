import Link from 'next/link';
import type { ReactNode } from 'react';
import type { ChapterEntry } from '../../content/manifest.ts';
import { ChapterEdition } from './chapter-edition.tsx';
import { readingNavigation } from '../../styled-system/recipes/reading-navigation.js';

type AvailableChapter = { id: string; number?: number; title: string; availability: string; status: 'available'; href: string; lang?: string; current?: boolean; revision?: ChapterEntry['revision'] };
type PlannedChapter = { id: string; title: string; availability: string; status: 'planned'; href?: never; current?: never };
export type ChapterNavigationGroup = { id: string; title: string; chapters: readonly (AvailableChapter | PlannedChapter)[] };

export function ChapterNavigation({ label, groups, showAvailability = true, currentOutline }: {
  label: string; groups: readonly ChapterNavigationGroup[]; showAvailability?: boolean; currentOutline?: ReactNode;
}) {
  const c = readingNavigation();
  return <nav className={c.root} aria-label={label}>
    {groups.map(group => <section className={c.group} key={group.id} aria-label={group.title}>
      <p className={c.heading}>{group.title}</p>
      <ul className={c.list}>{group.chapters.map(chapter => {
        const editionId = chapter.status === 'available' && chapter.revision ? `chapter-edition-${chapter.id}` : undefined;
        return <li className={c.item} key={chapter.id}>
          {chapter.status === 'available'
            ? <Link className={c.link} href={chapter.href} lang={chapter.lang} aria-current={chapter.current ? 'page' : undefined}
                aria-label={editionId ? chapter.title : undefined} aria-describedby={editionId} data-numbered={chapter.number !== undefined || undefined}>
              {chapter.number !== undefined && <span className="reader-contents-number" aria-hidden="true">{chapter.number}</span>}
              <span className="reader-contents-title">{chapter.title}</span>{chapter.revision && <ChapterEdition id={editionId} revision={chapter.revision} />}
              {showAvailability ? <span className={c.availability}>{chapter.availability}</span> : null}
            </Link>
            : <span className={c.link} aria-disabled="true">{chapter.title}{showAvailability ? <span className={c.availability}>{chapter.availability}</span> : null}</span>}
          {chapter.current && currentOutline && <div className="reader-current-chapter-outline">{currentOutline}</div>}
        </li>;
      })}</ul>
    </section>)}
  </nav>;
}
