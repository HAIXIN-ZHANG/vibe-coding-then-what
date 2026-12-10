import { localEnglishStatus } from './local-english-status.ts';

export const revisedEnglish = (id: string) => localEnglishStatus[id];
export const originalEnglishPath = (slug: string) => `/read/original-${slug}/`;

// Only these reviewed editions have English routes. The order follows the Chinese contents.
type EnglishEdition = { slug: string } & (
  { source: string; sha256: string; chineseSha256: string } |
  { source?: never; sha256?: never; chineseSha256?: never }
);
export const englishEditions: Readonly<Record<string, EnglishEdition>> = {
  opening: { slug: 'before-we-start', chineseSha256: '168aeecdb063085511e7807bc33d10fb266ce1b2d0757b4ded0c1455b3c5c891', source: 'book/adaptations/en/00-before-we-start.md', sha256: 'f0858676a396e5b39b37a37e0d375a69e80125d21e407c8dba6a6a285434c2de' },
  G01: { slug: 'a-page-and-a-system' },
  F01: { slug: 'browser-foundations', chineseSha256: '833d20da8d946635221af05e264d506cc9e5d5692c24b75fccb2812cd57b854d', source: 'book/adaptations/en/02-browser-foundations.md', sha256: 'e717bfd11b43dedeaa7529d274934fe98f6986b9455314da4ea19c890b369ab9' },
  P810: { slug: 'after-ai-finishes' },
};
export function hasOriginalEnglish(id: string): boolean {
  return Object.hasOwn(englishEditions, id);
}

export function hasEnglishEdition(id: string): boolean {
  return Boolean(revisedEnglish(id)) || hasOriginalEnglish(id);
}

export function englishChapterForSlug(slug: string) {
  const current = Object.entries(localEnglishStatus).find(([, entry]) => entry?.slug === slug);
  const original = Object.entries(englishEditions).find(([, entry]) => entry.slug === slug);
  const id = current?.[0] ?? original?.[0];
  return id ? { revised: current?.[1], original: original?.[1] } : undefined;
}
export function englishAvailability(id: string, original = false) {
  if (!original && revisedEnglish(id)) return id === 'opening' ? 'preface' : 'full';
  const edition = englishEditions[id];
  if (!edition) return 'unavailable';
  if (!edition.source) return 'overview';
  return id === 'opening' ? 'preface' : 'full';
}

export function englishEditionCounts(entries: readonly { id: string }[]) {
  const counts = { preface: 0, full: 0, overview: 0, unavailable: 0 };
  for (const entry of entries) counts[englishAvailability(entry.id)]++;
  return counts;
}

export function englishFullLabel(counts: Pick<ReturnType<typeof englishEditionCounts>, 'preface' | 'full'>): string {
  const chapters = `${counts.full} ${counts.full === 1 ? 'chapter' : 'chapters'}`;
  if (!counts.preface) return chapters;
  return counts.full ? `the preface and ${chapters}` : 'the preface';
}

export const englishOverviewLabel = (count: number) => `${count} English ${count === 1 ? 'overview' : 'overviews'}`;

export const englishOverviewStatus = 'Overview · Chinese original';
const englishLabels = {
  preface: 'Full preface in English',
  full: 'Full chapter in English',
  overview: englishOverviewStatus,
  unavailable: 'Chinese original',
};
export function englishStatus(id: string, original = false): string {
  return englishLabels[englishAvailability(id, original)];
}

// Callers must supply the current canonical published entry. A trial or an overview
// is not evidence that a retained English adaptation predates a published revision.
export function englishPredatesPublishedRevision(
  chapter: { id: string; sha256: string; revision?: 'first-edition' | 'revised'; localPreview?: boolean },
): boolean {
  const edition = englishEditions[chapter.id];
  return chapter.revision === 'revised' && !chapter.localPreview &&
    Boolean(edition?.source && edition.chineseSha256 && edition.chineseSha256 !== chapter.sha256);
}
