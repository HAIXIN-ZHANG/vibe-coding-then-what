import type { RootContent } from 'mdast';
import { chapterPath, type ChapterEntry } from '../../content/manifest.ts';
import { nodeText } from '../../content/markdown.ts';

// The translation can keep its print navigation. When its last block is only
// chapter navigation, the reader already provides those links in the end card.
export function hasEnglishClosingNavigation(node: RootContent | undefined, chapters: readonly ChapterEntry[]): boolean {
  if (node?.type !== 'paragraph' || !node.children.some(child => child.type === 'link')) return false;
  const chapterRoutes = new Set(chapters.flatMap(entry => [
    chapterPath(entry, 'en'),
    chapterPath(entry, 'zh'),
    chapterPath({ ...entry, archived: true }, 'zh'),
  ]));
  return node.children.every(child => {
    if (child.type === 'text') return /^[ ·•|–—]*$/u.test(child.value);
    return child.type === 'link' && chapterRoutes.has(child.url) &&
      /^(?:back to |next(?::| chapter)|start with |continue in |read |revisit )/iu.test(nodeText(child).trim());
  });
}
