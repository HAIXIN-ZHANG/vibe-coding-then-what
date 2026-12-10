'use client';

import { useEffect, useId, useRef, type MouseEvent, type PointerEvent, type ReactNode } from 'react';

import { contentsHeadingLanded } from './reading-progress.tsx';

type Panel = 'contents' | 'text' | 'bookmarks';
type Drag = { id: number; start: number; last: number; time: number; velocity: number };

export function ReaderSheet({ kind, triggerLabel, title, done, icon, actions, onOpen, children }: {
  kind: Panel; triggerLabel: string; title: string; done: string; icon: ReactNode; actions?: ReactNode; onOpen?: () => void; children: ReactNode;
}) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const animation = useRef<Animation | null>(null);
  const closing = useRef(false);
  const drag = useRef<Drag | null>(null);
  const landing = useRef<{ target: HTMLElement; byReader: boolean } | null>(null);

  function move(open: boolean) {
    const dialog = sheet.current;
    const source = trigger.current?.closest('.reader-dock');
    if (!dialog || !source) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const current = dialog.open ? getComputedStyle(dialog) : null;
    const initial = current ? { transform: current.transform, borderRadius: current.borderRadius, opacity: current.opacity } : undefined;
    animation.current?.cancel();

    if (open && !dialog.open) {
      onOpen?.();
      dialog.showModal();
      closeButton.current?.focus({ preventScroll: true });
    }
    if (!dialog.open) return;
    closing.current = !open;
    dialog.dataset.closing = String(!open);
    if (reduced || !dialog.animate) {
      dialog.style.transform = '';
      if (!open) dialog.close();
      return;
    }

    dialog.style.transform = '';
    const panel = dialog.getBoundingClientRect();
    const dock = source.getBoundingClientRect();
    const folded = {
      transform: `translate(${dock.left - panel.left}px, ${dock.top - panel.top}px) scale(${dock.width / panel.width}, ${dock.height / panel.height})`,
      borderRadius: '32px', opacity: '.35',
    };
    const expanded = { transform: 'none', borderRadius: '24px 24px 0 0', opacity: '1' };
    const transition = dialog.animate([initial ?? folded, open ? expanded : folded], {
      duration: open ? 440 : 360, easing: open ? 'cubic-bezier(.22,.82,.24,1)' : 'cubic-bezier(.32,.72,0,1)',
    });
    animation.current = transition;
    transition.onfinish = () => {
      if (animation.current !== transition) return;
      animation.current = null;
      if (!open && closing.current) dialog.close();
    };
  }

  useEffect(() => {
    const query = window.matchMedia('(min-width: 600px)');
    function resize() { if (query.matches && sheet.current?.open) sheet.current.close(); }
    query.addEventListener('change', resize);
    return () => { query.removeEventListener('change', resize); animation.current?.cancel(); };
  }, []);

  function click(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) { move(false); return; }
    if (event.button || event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
    const anchor = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
    if (!anchor || anchor.target || anchor.hasAttribute('download')) return;
    const href = anchor.getAttribute('href');
    if (href?.startsWith('#')) {
      let target: HTMLElement | null = null;
      try { target = document.getElementById(decodeURIComponent(href.slice(1))); } catch { /* Preserve the native fallback. */ }
      if (!target) return;
      event.preventDefault();
      landing.current = { target, byReader: kind === 'contents' && event.nativeEvent.isTrusted };
      if (location.hash !== href) history.pushState(history.state, '', href);
      move(false);
    } else {
      // Next can already have handled this link. Only dismiss our top layer.
      sheet.current?.close();
    }
  }

  function beginDrag(event: PointerEvent<HTMLElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    const dialog = sheet.current;
    if (!dialog) return;
    animation.current?.cancel();
    closing.current = false;
    dialog.dataset.closing = 'false';
    drag.current = { id: event.pointerId, start: event.clientY, last: event.clientY, time: event.timeStamp, velocity: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function dragSheet(event: PointerEvent<HTMLElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.id !== event.pointerId || !sheet.current) return;
    gesture.velocity = (event.clientY - gesture.last) / Math.max(1, event.timeStamp - gesture.time);
    gesture.last = event.clientY;
    gesture.time = event.timeStamp;
    const delta = event.clientY - gesture.start;
    sheet.current.style.transform = `translateY(${delta >= 0 ? delta : Math.max(-60, delta * .2)}px)`;
  }

  function endDrag(event: PointerEvent<HTMLElement>) {
    const gesture = drag.current;
    const dialog = sheet.current;
    if (!gesture || !dialog || gesture.id !== event.pointerId) return;
    const distance = event.clientY - gesture.start;
    const speed = event.timeStamp - gesture.time < 80 ? gesture.velocity : 0;
    drag.current = null;
    move(event.type === 'pointercancel' || distance + speed * 160 < dialog.offsetHeight * .36);
  }

  return <div className="reader-v4-sheet-control">
    <button ref={trigger} type="button" className="reader-dock-action" aria-controls={id} aria-haspopup="dialog"
      onClick={() => move(true)}>{icon}<span>{triggerLabel}</span></button>
    <dialog ref={sheet} id={id} className="reader-v4-sheet" data-sheet={kind} aria-labelledby={id + '-title'}
      onCancel={event => { event.preventDefault(); move(false); }}
      onClick={click}
      onClose={() => {
        closing.current = false;
        if (sheet.current) sheet.current.style.transform = '';
        const selected = landing.current;
        landing.current = null;
        if (sheet.current?.closest('.reader-dock')?.querySelector('dialog[data-reader-search][open]')) return;
        (selected?.target ?? trigger.current)?.focus({ preventScroll: true });
        if (selected) {
          selected.target.scrollIntoView({ block: 'start', behavior: 'instant' });
          if (selected.byReader) selected.target.dispatchEvent(new Event(contentsHeadingLanded, { bubbles: true }));
        }
      }}>
      <div className="reader-v4-sheet-inner">
        <div className="reader-sheet-grab" aria-hidden="true" onPointerDown={beginDrag}
          onPointerMove={dragSheet} onPointerUp={endDrag} onPointerCancel={endDrag}><span /></div>
        <div className="reader-sheet-heading">
          <h2 id={id + '-title'}>{title}</h2>
          <div className="reader-sheet-actions">
            {actions}<button ref={closeButton} type="button" onClick={() => move(false)}>{done}</button>
          </div>
        </div>
        <div className="reader-sheet-body">{children}</div>
      </div>
    </dialog>
  </div>;
}
