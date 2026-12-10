'use client';

import { useEffect, useRef } from 'react';
import type { SharingContext } from './sharing.ts';
import { PassageTools } from './passage-tools.tsx';
import { ReaderIcon } from './reader-icon.tsx';
import { SectionLinkActions } from './section-link-actions.tsx';

export function SectionActions({ context, headingId, headingTitle }: { context: SharingContext; headingId: string; headingTitle: string }) {
  const zh = context.locale !== 'en';
  const details = useRef<HTMLDetailsElement>(null), summary = useRef<HTMLElement>(null);
  useEffect(() => {
    const heading = document.getElementById(headingId);
    let timer = 0, pressed: { id: number; x: number; y: number } | null = null, suppressUntil = 0;
    const cancel = () => { window.clearTimeout(timer); pressed = null; };
    const start = (event: PointerEvent) => {
      if (event.pointerType !== 'touch' && event.pointerType !== 'pen') return;
      cancel();
      pressed = { id: event.pointerId, x: event.clientX, y: event.clientY };
      timer = window.setTimeout(() => {
        if (!details.current) return;
        details.current.open = true;
        suppressUntil = performance.now() + 1000;
        summary.current?.focus({ preventScroll: true });
      }, 480);
    };
    const move = (event: PointerEvent) => {
      if (pressed?.id === event.pointerId && Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) > 10) cancel();
    };
    const suppress = (event: Event) => {
      if (performance.now() >= suppressUntil) return;
      event.preventDefault();
      event.stopPropagation();
      if (event.type === 'click') suppressUntil = 0;
    };
    heading?.addEventListener('pointerdown', start, { passive: true });
    heading?.addEventListener('click', suppress, true);
    heading?.addEventListener('contextmenu', suppress);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerup', cancel);
    window.addEventListener('pointercancel', cancel);
    return () => {
      cancel();
      heading?.removeEventListener('pointerdown', start);
      heading?.removeEventListener('click', suppress, true);
      heading?.removeEventListener('contextmenu', suppress);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', cancel);
      window.removeEventListener('pointercancel', cancel);
    };
  }, [headingId]);
  return <details ref={details} className="section-actions" name="reader-section-actions" data-heading-id={headingId}
    onKeyDown={event => {
      if (event.key === 'Escape') { event.stopPropagation(); if (details.current) details.current.open = false; summary.current?.focus({ preventScroll: true }); }
    }}>
    <summary ref={summary} aria-label={zh ? `链接与纠错：${headingTitle}` : `Links and feedback: ${headingTitle}`}>
      <ReaderIcon name="more" />
    </summary>
    <div className="section-actions-body">
      <SectionLinkActions context={context} headingId={headingId} headingTitle={headingTitle} />
      <PassageTools context={context} headingId={headingId} headingTitle={headingTitle} />
    </div>
  </details>;
}
