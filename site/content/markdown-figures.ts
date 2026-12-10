import { createHash } from 'node:crypto';
import { readFile, realpath } from 'node:fs/promises';
import path from 'node:path';
import type { Root } from 'mdast';
import { chapterNumber, type ChapterEntry } from './manifest.ts';
import { figureFilename } from './markdown-figure-path.ts';
import type { ReadingFigure } from './reading-figures.ts';

/** SHA-256 of the exact SVG bytes checked by the XML admission step. */
export type FigureProofs = Readonly<Record<string, string>>;
export type MarkdownFigure = { figure: ReadingFigure; captionIndex: number };

export async function loadMarkdownFigures(
  tree: Root, entry: ChapterEntry, root: string, verified: FigureProofs,
): Promise<ReadonlyMap<number, MarkdownFigure>> {
  const figures = new Map<number, MarkdownFigure>();
  const ordinal = chapterNumber(entry);
  const names = new Set<string>();
  for (const [index, block] of tree.children.entries()) {
    const image = block.type === 'paragraph' && block.children.length === 1 ? block.children[0] : undefined;
    if (image?.type !== 'image') continue;
    const name = figureFilename(image, entry.slug);
    const expected = Object.hasOwn(verified, image.url) ? verified[image.url] : undefined;
    if (!expected || !/^[0-9a-f]{64}$/.test(expected) || ordinal === undefined || names.has(name)) {
      throw new Error(`Missing or repeated XML-checked chapter figure: ${image.url}`);
    }
    const number = `${ordinal}-${figures.size + 1}`;
    const captionBlock = tree.children[index + 1];
    const emphasis = captionBlock?.type === 'paragraph' && captionBlock.children.length === 1 ? captionBlock.children[0] : undefined;
    const label = emphasis?.type === 'emphasis' && emphasis.children.length === 1 ? emphasis.children[0] : undefined;
    if (label?.type !== 'text' || !label.value.startsWith(`图 ${number}\u3000`) ||
      !label.value.slice(`图 ${number}\u3000`.length).trim()) {
      throw new Error(`Missing original caption for ${image.url} (图 ${number})`);
    }
    const asset = path.join(await realpath(root), 'site', 'public', 'figures', entry.slug, name);
    if (await realpath(asset) !== asset) throw new Error(`Figure resolves outside its approved path: ${image.url}`);
    const bytes = await readFile(asset);
    if (createHash('sha256').update(bytes).digest('hex') !== expected) {
      throw new Error(`XML-checked SVG bytes changed: ${image.url}`);
    }
    names.add(name);
    figures.set(index, { captionIndex: index + 1, figure: {
      url: image.url, svg: bytes.toString('utf8'), number, caption: label.value, alt: image.alt!, place: 'before',
    } });
  }
  return figures;
}
