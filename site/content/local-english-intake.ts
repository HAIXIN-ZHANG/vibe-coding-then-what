import { createHash } from 'node:crypto';
import { readFile, realpath } from 'node:fs/promises';
import path from 'node:path';
import type { LoadedChapter } from './load-book.ts';
import { resolveChapterLink } from './links.ts';
import { chapterNumber, chapterPath } from './manifest.ts';
import { nodeText, parseMarkdown, walkMarkdown } from './markdown.ts';
import type { ReadingFigure } from './reading-figures.ts';

type FigureProof = { url: string; sha256: string };
type OverlayProof = FigureProof & { line: number; starts: string; caption: string; alt: string };
export type LocalEnglishPair = {
  id: string;
  slug: string;
  source: string;
  sha256: string;
  chineseSha256: string;
  figures: Readonly<Record<string, FigureProof>>;
  overlays?: readonly OverlayProof[];
  chineseLinks?: Readonly<Record<string, string>>;
};

export type LocalEnglishChapter = {
  body: LoadedChapter;
  chineseHref: string;
  figures: ReadonlyMap<number, ReadingFigure>;
  overlays: ReadonlyMap<number, ReadingFigure>;
  consumedFigureCaptions: ReadonlySet<number>;
};

async function verifiedFile(root: string, relative: string, expected: string, label: string) {
  if (!/^[a-f0-9]{64}$/u.test(expected)) throw new Error(`Missing exact SHA-256 for ${label}`);
  const file = path.join(root, relative);
  if (await realpath(file) !== file) throw new Error(`Unexpected resolved path for ${label}`);
  const bytes = await readFile(file);
  if (createHash('sha256').update(bytes).digest('hex') !== expected) {
    throw new Error(`Changed local English intake bytes: ${label}`);
  }
  return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
}

// This loader is for the isolated revised local corpus only. The canonical
// English loader and its publication-side hash checks remain independent.
export async function loadLocalEnglish(
  chinese: readonly LoadedChapter[], pairs: readonly LocalEnglishPair[], root = process.cwd(),
): Promise<readonly LocalEnglishChapter[]> {
  // The already-reviewed preface and Chapters 1–2 remain the minimum cohort.
  // Additional approved entries follow their actual positions in the book.
  if (pairs.length < 3 || pairs.some((pair, index) => pair.id !== chinese[index]?.entry.id)) {
    throw new Error('Approved English entries must form the continuous reader order');
  }
  const nativeRoot = await realpath(root);
  const inputDir = await realpath(path.join(nativeRoot, 'book/adaptations/en'));
  const publicDir = await realpath(path.join(nativeRoot, 'site/public'));
  if (inputDir !== path.join(nativeRoot, 'book/adaptations/en') || publicDir !== path.join(nativeRoot, 'site/public')) {
    throw new Error('Local English source directories must stay within this checkout');
  }

  const results: LocalEnglishChapter[] = [];
  const uniqueSources = new Set<string>();
  for (const [index, pair] of pairs.entries()) {
    const current = chinese[index];
    if (!current?.entry.localPreview || current.entry.locale !== 'zh' ||
        pair.chineseSha256 !== current.entry.sha256 || pair.slug !== current.entry.slug) {
      throw new Error(`Unmatched local adaptation: ${pair.id}`);
    }
    const sourcePath = /^book\/adaptations\/en\/([\w-]+(?:\/[\w-]+)*\.md)$/u.exec(pair.source)?.[1];
    if (!sourcePath || uniqueSources.has(pair.source)) throw new Error(`Unexpected local English source: ${pair.id}`);
    uniqueSources.add(pair.source);
    const ordinal = chapterNumber(current.entry);
    const imageProofs = pair.figures;
    const proofCount = Object.keys(imageProofs).length;
    if (ordinal === undefined && (proofCount || pair.overlays?.length)) {
      throw new Error(`Illustration numbering needs a numbered chapter: ${pair.id}`);
    }
    const expectedFilename = new RegExp(`^/figures/${pair.slug}/[a-z0-9-]+-en\\.svg$`, 'u');

    const text = await verifiedFile(inputDir, sourcePath, pair.sha256, pair.id);
    const parsed = parseMarkdown(text, proofCount ? pair.slug : undefined, false, url => {
      if (!Object.hasOwn(imageProofs, url)) throw new Error(`Unapproved English figure link: ${url}`);
      return imageProofs[url].url;
    });
    const figures = new Map<number, ReadingFigure>();
    const consumedFigureCaptions = new Set<number>();
    const used = new Set<string>();
    for (const [index, block] of parsed.tree.children.entries()) {
      const image = block.type === 'paragraph' && block.children.length === 1 ? block.children[0] : undefined;
      if (image?.type !== 'image') continue;
      const item = Object.values(imageProofs).find(proof => proof.url === image.url);
      if (!item || !image.alt?.trim() || !expectedFilename.test(item.url) || used.has(item.url)) {
        throw new Error(`Unapproved or repeated figure in ${pair.id}: ${image.url}`);
      }
      const number = `${ordinal}-${figures.size + 1}`;
      const captionBlock = parsed.tree.children[index + 1];
      const caption = captionBlock?.type === 'paragraph' ? nodeText(captionBlock) : '';
      if (!caption.startsWith(`Figure ${number}. `) || !caption.slice(`Figure ${number}. `.length).trim()) {
        throw new Error(`Missing English source caption: Figure ${number}`);
      }
      const svg = await verifiedFile(publicDir, item.url.slice(1), item.sha256, item.url);
      figures.set(index, { url: item.url, number, caption, alt: image.alt, svg, place: 'after' });
      used.add(item.url);
      consumedFigureCaptions.add(index + 1);
    }
    if (figures.size !== proofCount) throw new Error(`A reviewed English figure was not used: ${pair.id}`);
    const overlays = new Map<number, ReadingFigure>();
    for (const item of pair.overlays ?? []) {
      const matches = parsed.tree.children.flatMap((node,index) =>
        node.type === 'paragraph' && nodeText(node).startsWith(item.starts) ? [index] : []);
      const [index] = matches;
      const number = `${ordinal}-${figures.size + overlays.size + 1}`;
      if (matches.length !== 1 || parsed.tree.children[index].position?.start.line !== item.line ||
          !expectedFilename.test(item.url) || used.has(item.url) || overlays.has(index) || figures.has(index) ||
          !item.alt.trim() || !item.caption.startsWith(`Figure ${number}. `) ||
          !item.caption.slice(`Figure ${number}. `.length).trim()) {
        throw new Error(`Unmatched English figure overlay: ${item.url}`);
      }
      const svg = await verifiedFile(publicDir, item.url.slice(1), item.sha256, item.url);
      used.add(item.url);
      overlays.set(index, { url: item.url, number, caption: item.caption, alt: item.alt, svg, place: 'after' });
    }
    const readingOrder = [...figures, ...overlays].sort(([a], [b]) => a - b);
    if (readingOrder.some(([,figure],index) => figure.number !== `${ordinal}-${index+1}`)) {
      throw new Error(`English figures do not follow the reviewed reading order: ${pair.id}`);
    }

    const body: LoadedChapter = { ...parsed, entry: {
      ...current.entry, title: parsed.title, source: pair.source, sha256: pair.sha256, locale: 'en',
    } };
    results.push({ body, chineseHref: chapterPath(current.entry), figures, overlays, consumedFigureCaptions });
  }

  const targets = [...results.map(result => result.body), ...chinese];
  for (const [index, { body }] of results.entries()) {
    const fallback = pairs[index].chineseLinks ?? {};
    const used = new Set<string>();
    walkMarkdown(body.tree, node => {
      if (node.type !== 'link') return;
      if (!Object.hasOwn(fallback, node.url)) {
        node.url = resolveChapterLink(node.url, body.entry, targets);
        return;
      }
      const target = chinese.find(chapter => chapter.entry.id === fallback[node.url]);
      if (!target || node.url !== `./${target.entry.slug}.md` ||
          results.some(result => result.body.entry.id === target.entry.id) || used.has(node.url)) {
        throw new Error(`Unmatched Chinese fallback link in ${body.entry.id}: ${node.url}`);
      }
      used.add(node.url);
      node.url = chapterPath(target.entry);
      node.children.push({ type: 'text', value: ' (in Chinese)' });
    });
    if (used.size !== Object.keys(fallback).length) throw new Error(`Unused Chinese fallback link in ${body.entry.id}`);
  }
  return results;
}
