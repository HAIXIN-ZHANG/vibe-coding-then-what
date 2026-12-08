import { createHash } from 'node:crypto';
import { readFile, realpath } from 'node:fs/promises';
import path from 'node:path';
import type { BookId } from '../config/books.ts';
import type { ChapterEntry } from './manifest.ts';
import type { ParsedMarkdown } from './markdown.ts';
import { chapterManifest, legacyHeadingAliases, validateManifest } from './manifest.ts';
import { applyLegacyHeadingAlias, parseMarkdown, walkMarkdown } from './markdown.ts';
import { loadMarkdownFigures, type FigureProofs, type MarkdownFigure } from './markdown-figures.ts';
import { resolveChapterLink } from './links.ts';

export type LoadedChapter = ParsedMarkdown & { entry: ChapterEntry; markdownFigures?: ReadonlyMap<number, MarkdownFigure> };

export function loadedChaptersForBook(chapters: readonly LoadedChapter[], bookId: BookId): LoadedChapter[] {
  return chapters.filter(chapter => chapter.entry.bookId === bookId);
}

export async function loadBook(
  root: string = process.cwd(), entries: readonly ChapterEntry[] = chapterManifest, figureProofs?: FigureProofs,
): Promise<LoadedChapter[]> {
  validateManifest(entries);
  const bookRoot = await realpath(path.join(root, 'book'));
  const chapters = await Promise.all(entries.map(async entry => {
    const source = await realpath(path.join(root, entry.source));
    if (!source.startsWith(`${bookRoot}${path.sep}`)) throw new Error(`Source escapes book/: ${entry.id}`);
    const bytes = await readFile(source);
    if (createHash('sha256').update(bytes).digest('hex') !== entry.sha256) throw new Error(`Reviewed source hash mismatch: ${entry.id}`);
    const parsed = parseMarkdown(bytes.toString('utf8'), figureProofs && entry.locale === 'zh' ? entry.slug : undefined, entry.localPreview);
    if (parsed.title !== entry.title) throw new Error(`Source H1 differs from reviewed title: ${entry.id}`);
    for (const alias of legacyHeadingAliases.filter(alias => alias.chapterId === entry.id)) {
      if (!entry.localPreview || (parsed.headingIds.includes(alias.headingId) && !parsed.headingIds.includes(alias.legacyId))) {
        applyLegacyHeadingAlias(parsed, alias.legacyId, alias.headingId);
      }
    }
    if (entry.localPreview && entry.id === 'p3-request') {
      applyLegacyHeadingAlias(parsed, '两张长得一样的收条', '三张长得一样的收条');
    }
    if (entry.localPreview && ['p7-restore', 'p8-handout-instructions'].includes(entry.id)) {
      const marker = parsed.tree.children.find(node => node.type === 'paragraph' &&
        node.children.length === 1 && node.children[0].type === 'emphasis' &&
        node.children[0].children[0]?.type === 'text' && node.children[0].children[0].value.startsWith('O1 打样'));
      if (marker?.type === 'paragraph') {
        marker.children = [{ type: 'emphasis', children: [{ type: 'text', value: '虚构演练' }] }];
      }
    }
    const markdownFigures = figureProofs ? await loadMarkdownFigures(parsed.tree, entry, root, figureProofs) : undefined;
    return { entry, ...parsed, markdownFigures };
  }));
  for (const chapter of chapters) walkMarkdown(chapter.tree, node => {
    if (node.type === 'paragraph' && chapter.entry.id === 'p8-handout-answer' && chapter.entry.localPreview) {
      node.children = node.children.flatMap(child =>
        child.type === 'link' && child.url === '../volume-one-o1-samples/p8-handout-instructions.md' ? child.children : [child]);
    }
    if (node.type === 'link') node.url = resolveChapterLink(node.url, chapter.entry, chapters);
  });
  return chapters;
}
