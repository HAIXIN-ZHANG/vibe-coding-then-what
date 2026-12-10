'use client';

import { useEffect, useRef, useState } from 'react';
import { passageUrl } from './passage-model.ts';
import { ReportPreview, type ReportDraft } from './report-preview.tsx';
import type { SharingContext } from './sharing.ts';

type SelectedPassage = { draft: ReportDraft; x: number; y: number; passage: HTMLElement };

export function PassageSelectionReport({ context }: { context: SharingContext }) {
  const root = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<SelectedPassage | null>(null);
  const [active, setActive] = useState<SelectedPassage | null>(null);
  useEffect(() => {
    const article = root.current?.closest('article');
    if (!article) return;
    function readSelection() {
      const selection = window.getSelection();
      const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
      const excerpt = selection?.toString().trim().slice(0, 600);
      const parent = (node: Node) => node instanceof Element ? node : node.parentElement;
      const start = range && parent(range.startContainer)?.closest<HTMLElement>('p[data-passage-section]');
      const end = range && parent(range.endContainer)?.closest<HTMLElement>('p[data-passage-section]');
      const section = start?.dataset.passageSection;
      const heading = section ? document.getElementById(section) : null;
      if (!range || !excerpt || !start || !end || !article?.contains(start) || !article.contains(end) ||
          !section || end.dataset.passageSection !== section || !heading?.textContent) {
        setSelected(null);
        return;
      }
      const box = range.getBoundingClientRect();
      if (box.bottom < 56 || box.top >= window.innerHeight || !box.height) {
        setSelected(null);
        return;
      }
      setSelected({
        draft: { heading: heading.textContent, url: passageUrl(location.href, section, start.id, context.sourceHash), excerpt },
        passage: start, x: Math.min(window.innerWidth - 85, Math.max(85, box.left + box.width / 2)),
        y: box.top >= 105 ? box.top - 48 : Math.min(window.innerHeight - 48, box.bottom + 4),
      });
    }
    document.addEventListener('selectionchange', readSelection);
    window.addEventListener('scroll', readSelection, { passive: true });
    window.addEventListener('resize', readSelection);
    return () => {
      document.removeEventListener('selectionchange', readSelection);
      window.removeEventListener('scroll', readSelection);
      window.removeEventListener('resize', readSelection);
    };
  }, [context.sourceHash]);
  return <div ref={root} className="reader-selection-report">
    {selected && !active && <button type="button" aria-haspopup="dialog" className="reader-selection-action"
      style={{ left: selected.x, top: selected.y }} onPointerDown={event => event.preventDefault()}
      onClick={() => setActive(selected)}>{context.locale === 'en' ? 'Report selected text' : '反馈选中文字'}</button>}
    {active && <ReportPreview context={context} draft={active.draft} dismiss={() => setActive(null)} returnFocus={() => {
      active.passage.focus({ preventScroll: true });
    }} />}
  </div>;
}
