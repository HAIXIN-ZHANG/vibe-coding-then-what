import { useEffect, useRef, useState, type RefObject } from 'react';

export function useChapterEndDock(
  layout: RefObject<HTMLDivElement | null>,
  dock: RefObject<HTMLDivElement | null>,
  enabled: boolean,
  chapterKey: string,
) {
  const [showNext, setShowNext] = useState(false);
  const revealTools = useRef<() => void>(() => {});

  useEffect(() => {
    const reader = layout.current;
    const marker = reader?.querySelector('[data-reader-end-marker]');
    const shell = dock.current;
    if (!enabled || !reader || !marker || !shell || !('IntersectionObserver' in window)) return;
    let triggerScrollY = Infinity;
    let showing = false;
    let furthestDown = window.scrollY;
    let returnPoint: number | undefined;
    let frame = 0;
    let observer: IntersectionObserver | undefined;
    const turnDistance = 32;

    function change(next: boolean) {
      showing = next;
      setShowNext(next);
    }

    function update() {
      const focused = document.activeElement;
      if (focused?.matches(':focus-visible') && shell?.contains(focused)) return;
      const y = window.scrollY;
      if (y < triggerScrollY) {
        returnPoint = undefined;
        change(false);
        return;
      }
      if (showing) {
        furthestDown = Math.max(furthestDown, y);
        if (furthestDown - y >= turnDistance) {
          returnPoint = y;
          change(false);
        }
      } else {
        if (returnPoint !== undefined) {
          returnPoint = Math.min(returnPoint, y);
          if (y - returnPoint < turnDistance) return;
        }
        returnPoint = undefined;
        furthestDown = y;
        change(true);
      }
    }

    function schedule() {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    }

    function readBottomInset() {
      return shell ? Math.max(0, Math.round(window.innerHeight - shell.getBoundingClientRect().bottom)) : 0;
    }

    function measureMarker() {
      if (!marker) return;
      // This coordinate also works when a single scroll jumps over the entire
      // marker without an intersection at either endpoint.
      const dockTop = Math.max(0, window.innerHeight - 58 - readBottomInset());
      triggerScrollY = window.scrollY + marker.getBoundingClientRect().top - dockTop;
      schedule();
    }

    function observe() {
      observer?.disconnect();
      if (!marker) return;
      // Use the normal dock height even while the progress pill is shorter.
      observer = new IntersectionObserver(measureMarker, { rootMargin: `0px 0px -${58 + readBottomInset()}px 0px` });
      observer.observe(marker);
      measureMarker();
    }

    const resizeObserver = new ResizeObserver(measureMarker);
    resizeObserver.observe(reader);
    const article = reader.querySelector('.chapter-prose');
    if (article) resizeObserver.observe(article);
    revealTools.current = () => {
      returnPoint = window.scrollY;
      change(false);
    };
    observe();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', observe);
    shell.addEventListener('focusout', schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', observe);
      shell.removeEventListener('focusout', schedule);
      revealTools.current = () => {};
    };
  }, [layout, dock, enabled, chapterKey]);

  return { showNext: enabled && showNext, restoreTools: () => revealTools.current() };
}
