import type { Heading, Paragraph, Root } from 'mdast';
import type { Locale } from '../config/i18n.ts';
import type { LoadedChapter } from './load-book.ts';
import { nodeText } from './markdown.ts';

const sentences = {
  en: new Intl.Segmenter('en', { granularity: 'sentence' }),
  zh: new Intl.Segmenter('zh', { granularity: 'sentence' }),
};

function openingParagraph(tree: Root): Paragraph | undefined {
  return tree.children.find(block => block.type === 'paragraph');
}

export function firstChapterSentence(tree: Root, locale: Locale): string | undefined {
  const paragraph = openingParagraph(tree);
  if (paragraph) {
    const [first] = sentences[locale].segment(nodeText(paragraph).trim());
    return first?.segment.trim() || undefined;
  }
}

export function chapterOpening(chapter: LoadedChapter) {
  const title = chapter.tree.children.find((node): node is Heading => node.type === 'heading' && node.depth === 1);
  if (!title) throw new Error(`Chapter opener requires the verified H1: ${chapter.entry.id}`);
  const paragraph = openingParagraph(chapter.tree);
  // The F01 Figma pair promotes part of the existing Chinese paragraph and the
  // whole first English paragraph. Leave all other manuscript paragraphs in flow.
  const first = paragraph?.children[0];
  const lead = chapter.entry.id === 'F01' && paragraph?.children.length === 1 && first?.type === 'text'
    ? { paragraph, text: first.value } : undefined;
  if (!lead) return { title };
  const cut = chapter.entry.locale === 'zh'
    ? Array.from(sentences.zh.segment(lead.text)).slice(0, 2).map(item => item.segment).join('').length
    : lead.text.length;
  return { title, lead: { paragraph: lead.paragraph, introduction: lead.text.slice(0, cut), remainder: lead.text.slice(cut) } };
}
