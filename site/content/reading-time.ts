import type { Nodes, Root } from 'mdast';

function readingText(node: Nodes): string {
  switch (node.type) {
    case 'heading':
      return node.depth === 1 ? '' : node.children.map(readingText).join('');
    case 'paragraph':
    case 'strong':
    case 'emphasis':
    case 'link':
    case 'tableCell':
      return node.children.map(readingText).join('');
    case 'text':
    case 'inlineCode':
      return node.value;
    case 'break':
      return '\n';
    default:
      return 'children' in node ? node.children.map(readingText).join('\n') : '';
  }
}

export function readingTimeMinutes(tree: Root): number {
  const text = readingText(tree);
  const han = /\p{Script=Han}/gu;
  const characters = text.match(han)?.length ?? 0;
  const words = text.replace(han, ' ').match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:['’][\p{L}\p{N}][\p{L}\p{M}\p{N}]*)*/gu)?.length ?? 0;
  // Round once using a common denominator for 300 characters and 200 words per minute.
  return Math.max(1, Math.ceil((2 * characters + 3 * words) / 600));
}
