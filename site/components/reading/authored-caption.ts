import type { RootContent } from 'mdast';

export type AuthoredCaption = { text: string; id?: string };

export function authoredCaption(block: RootContent, next?: RootContent): AuthoredCaption | undefined {
  if ((block.type !== 'table' && block.type !== 'code') || next?.type !== 'paragraph' || next.children.length !== 1) return;
  const emphasis = next.children[0];
  if (emphasis.type !== 'emphasis' || emphasis.children.length !== 1) return;
  const text = emphasis.children[0];
  const label = block.type === 'table' ? '表' : '代码';
  const englishLabel = block.type === 'table' ? 'Table' : 'Code';
  const pattern = new RegExp(`^(?:${label} [0-9]+-[0-9]+[ \u3000]+|${englishLabel} [0-9]+-[0-9]+\\. )\\S`, 'u');
  if (text.type !== 'text' || !pattern.test(text.value)) return;
  return { text: text.value, id: next.data?.passageId };
}
