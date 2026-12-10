import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getRevisedBook } from '../../../../../../content/book.ts';
import { volumePart, volumeParts } from '../../../../../../config/volume-map-paths.ts';
import { loadPartOpeners } from '../../../../../../content/part-openers.ts';
import { readingParts } from '../../../../../../content/reading-parts.ts';
import { VolumePartOpener } from '../../../../../../components/reading/volume-part-opener.tsx';

type Props = { params: Promise<{ part: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return volumeParts.map(part => ({ part: String(part) })); }

async function resolvePart(params: Props['params']) {
  const { part } = await params;
  const selected = volumePart(Number(part));
  if (!selected || String(selected) !== part) notFound();
  return selected;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const part = await resolvePart(params);
  const source = await loadPartOpeners();
  return {
    title: { absolute: source.sections[part - 1].title },

  };
}

export default async function LocalPartPage({ params }: Props) {
  const part = await resolvePart(params);
  const [book, source] = await Promise.all([getRevisedBook(), loadPartOpeners()]);
  const group = readingParts(book.map(chapter => chapter.entry), 'zh').find(group => group.id === `part-${part}`);
  if (!group) notFound();
  return <VolumePartOpener source={source.sections[part - 1]} chapters={group.entries} />;
}
