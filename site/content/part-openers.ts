import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { volumeParts, type VolumePart } from '../config/volume-map-paths.ts';
import { nodeText, parseMarkdown } from './markdown.ts';
import { readingPartTitle } from './reading-parts.ts';

const approvedSource = 'book/revisions/zh/volume-one-r3-depth/part-openers.md';
export const partOpenersSha256 = '44b2fe8e05e55a70527fd5386e282ab19cbd15880691b37c856fd426cc61b56b';
const partsByLayer = [[1, 2], [3], [4], [5], [6], [7], [8]] as const satisfies readonly (readonly VolumePart[])[];

export async function loadPartOpeners(root = process.cwd()) {
  const bytes = await readFile(path.join(root, approvedSource));
  if (createHash('sha256').update(bytes).digest('hex') !== partOpenersSha256) {
    throw new Error(`Part opener bytes differ from the approved source: ${approvedSource}`);
  }
  const { tree } = parseMarkdown(bytes.toString('utf8'));
  const sections = volumeParts.map((part, i) => {
    const title = readingPartTitle(part, 'zh');
    const [heading, paragraph] = tree.children.slice(1 + i * 2, 3 + i * 2);
    if (heading?.type !== 'heading' || heading.depth !== 2 || nodeText(heading) !== title ||
        paragraph?.type !== 'paragraph' || paragraph.children.some(child => child.type !== 'text')) {
      throw new Error(`Part opener does not match the reader's part ${part}`);
    }
    const [label, name] = title.split(' · ');
    return { part, label, name, title, introduction: nodeText(paragraph) };
  });
  const [mapHeading, intro, diagram, extra] = tree.children.slice(17);
  if (mapHeading?.type !== 'heading' || nodeText(mapHeading) !== '全书地图' || intro?.type !== 'paragraph' ||
    diagram?.type !== 'code' || diagram.lang !== 'text' || extra) throw new Error('Missing approved map structure');
  const rows = diagram.value.split('\n').flatMap(line => {
    const row = line.match(/^(\S.*?)\s{2,}(\S.*)$/);
    return row ? [[row[1], row[2]] as const] : [];
  });
  if (rows.length !== partsByLayer.length) throw new Error('Approved map must contain exactly seven layers');
  const layers = rows.map(([name, description], i) => {
    const parts = partsByLayer[i];
    const partLabel = parts.length === 2 ? '第一、二部分' : sections[parts[0] - 1].label;
    if (!description.startsWith(partLabel + '：')) throw new Error(`Map layer does not match ${partLabel}`);
    return { name, parts, description: description.slice(partLabel.length + 1) };
  });
  return { sections, layers, mapIntroduction: nodeText(intro) };
}

export type PartOpeners = Awaited<ReturnType<typeof loadPartOpeners>>;
