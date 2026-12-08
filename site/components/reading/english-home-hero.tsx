'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { bookCatalog } from '../../config/books.ts';
import { withBasePath } from '../../config/deployment.ts';
import { getMessages } from '../../config/i18n.ts';
import type { ReadingLocator } from '../../reading-progress/model.ts';
import { englishOverviewLabel, type englishEditionCounts } from '../../content/english-edition.ts';
import { TypographicCover } from '../typographic-cover.tsx';
import { useLastPosition } from './continue-reading.tsx';

export function EnglishHomeHero({ chinese, english, availability, actions }: {
  chinese: readonly ReadingLocator[]; english: readonly ReadingLocator[]; availability: ReturnType<typeof englishEditionCounts>; actions: ReactNode;
}) {
  const published = bookCatalog.work.editions;
  const saved = useLastPosition('en', chinese, english);
  const copy = getMessages('en');
  const first = english[0]?.href ?? published.en.entry;
  return <section className="v4-home-hero" data-returning={Boolean(saved)} aria-labelledby="book-title">
    <TypographicCover locale="en" title={published.en.title} alternateTitle={published.zh.title}
      author="Jar & Prince" compact={Boolean(saved)} />
    <div className="v4-home-introduction">
      <h1 id="book-title">{published.en.title.split(/(?<=\.)\s+/).map(line => <span key={line}>{line}{' '}</span>)}</h1>
      <p>{published.en.description}</p>
      <p className="v4-english-availability">Available in English: <strong>the preface and Chapters 1–{availability.full}</strong>.
        Also available: {englishOverviewLabel(availability.overview)}. <Link href="/read/">See all chapters</Link>.</p>
    </div>
    <div className="v4-home-reading" id="start-reading">
      {saved && <div className="v4-home-resume">
        <p>Last read · Saved only on this device</p>
        <strong id="v4-last-chapter">{saved.chapter.title}</strong>
        {saved.stale ? <span id="v4-last-section">{copy.continueReading.fallback}</span>
          : saved.heading && <span id="v4-last-section">{saved.heading.title}</span>}
      </div>}
      <a className="v4-home-primary" href={withBasePath(saved?.href ?? first, process.env.NEXT_PUBLIC_BASE_PATH)}
        hrefLang="en" aria-describedby={saved ? `v4-last-chapter${saved.heading || saved.stale ? ' v4-last-section' : ''}` : undefined}>
        {saved ? saved.stale ? copy.continueReading.restart : 'Continue reading' : copy.startReading}
      </a>
      {saved && <Link className="v4-home-restart" href={first} hrefLang="en">Start from the beginning</Link>}
      {actions}
    </div>
  </section>;
}
