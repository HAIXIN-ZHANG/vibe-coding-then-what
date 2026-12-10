import type { LoadedChapter } from '../../content/load-book.ts';
import { getMessages } from '../../config/i18n.ts';
import { chapterNumber } from '../../content/manifest.ts';
import type { chapterOpening } from '../../content/chapter-display.ts';
import { readingPartTitle } from '../../content/reading-parts.ts';
import { readingTimeMinutes } from '../../content/reading-time.ts';
import { MarkdownContent } from './markdown-content.tsx';
import type { SharingContext } from './sharing.ts';

export function ChapterOpener({ chapter, opening, sharing }: {
  chapter: LoadedChapter; opening: ReturnType<typeof chapterOpening>; sharing: SharingContext;
}) {
  const { lead, title } = opening;
  const { locale, part } = chapter.entry;
  const partLabel = readingPartTitle(part, locale);
  const number = chapterNumber(chapter.entry);
  const minuteCount = readingTimeMinutes(chapter.tree);
  const minutes = <p className="chapter-reading-time"><time dateTime={`PT${minuteCount}M`}>
    {locale === 'zh' ? `约 ${minuteCount} 分钟` : `${minuteCount} min read`}
  </time></p>;
  const existingLead = getMessages(locale).chapterBenefits[chapter.entry.id];
  return <header className="chapter-opener">
    {partLabel && <p className="chapter-part-label">{partLabel}</p>}
    {number !== undefined && <p className="chapter-number" aria-label={locale === 'zh' ? `第 ${number} 章` : `Chapter ${number}`}>{number}</p>}
    <MarkdownContent node={title} sharing={sharing} />
    {lead ? <div className="chapter-opening-grid">
      <p className="chapter-opening-passage" id={lead.paragraph.data?.passageId}
        data-passage-section={lead.paragraph.data?.sectionId} tabIndex={-1}>
        <span className="chapter-lead">{lead.introduction}</span>
        {lead.remainder && <span className="chapter-opening-rest">{lead.remainder}</span>}
      </p>
      {minutes}
    </div> : <>
      {existingLead && <p className="chapter-lead">{existingLead}</p>}
      {minutes}
    </>}
  </header>;
}
