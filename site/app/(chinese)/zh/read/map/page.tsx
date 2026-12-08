import type { Metadata } from 'next';
import { getRevisedBook } from '../../../../../content/book.ts';
import { chapterNumber, chapterPath } from '../../../../../content/manifest.ts';
import { loadPartOpeners } from '../../../../../content/part-openers.ts';
import { VolumeBookMap } from '../../../../../components/reading/volume-book-map.tsx';

export const metadata: Metadata = {
  title: { absolute: '全书地图 | AI 写完了，能跑，然后呢？' },

};

export default async function LocalMapPage() {
  const [draft, source] = await Promise.all([getRevisedBook(), loadPartOpeners()]);
  const chapters = draft.map(({ entry }) => ({
    path: chapterPath(entry), title: entry.title, number: chapterNumber(entry), part: entry.part,
  }));
  return <VolumeBookMap source={source} chapters={chapters} />;
}
