'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { chapterFigureMotion } from './chapter-figure-motion.ts';

type FigureProps = {
  url: string;
  number: string;
  children: ReactNode;
  place: 'before' | 'after';
  caption: string;
  alt: string;
  locale?: 'en' | 'zh';
};

export function ChapterFigureView({ url, number, caption, alt, place, children, locale = 'zh' }: FigureProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLAnchorElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const inline = useRef<HTMLDivElement>(null);
  const flight = useRef<HTMLDivElement>(null);
  const motion = useRef<ReturnType<typeof chapterFigureMotion> | null>(null);
  const restoreScroll = useRef(0);
  const highlightTimeout = useRef<number | undefined>(undefined);
  const retryButton = useRef<HTMLButtonElement>(null);
  const [fallback, setFallback] = useState<'idle' | 'loading' | 'ready' | 'failed'>('idle');
  const [attempt, setAttempt] = useState(0);
  const [returned, setReturned] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => () => {
    motion.current?.destroy();
    window.clearTimeout(highlightTimeout.current);
  }, []);
  useEffect(() => { motion.current?.syncDragSurface(); }, [zoomed]);
  const inlineUnavailable = !children;
  const ready = !inlineUnavailable || fallback === 'ready';
  const english = locale === 'en';
  const backup = attempt > 0 && inlineUnavailable ? `${url}?retry=${attempt}` : '';


  function close() {
    if (motion.current) motion.current.close();
    else dialog.current?.close();
  }

  return <figure className="chapter-figure" id={`chapter-figure-${number}`}
      data-chapter-figure={number} data-figure-place={place} data-figure-returned={returned || undefined} data-figure-failed={!ready || undefined}>
    <div className="chapter-figure-content">
      {!ready && <div className="chapter-figure-fallback">
        <strong role="status">{fallback === 'loading' ? (english ? 'Loading image…' : '正在加载图片…') : (english ? 'Image did not load' : '图没有加载出来')}</strong>
        <p>{alt}</p>
        <button type="button" ref={retryButton} aria-disabled={fallback === 'loading'}
          onClick={() => {
            if (fallback === 'loading') return;
            setFallback('loading');
            setAttempt(attempt + 1);
          }}>{english ? 'Reload image' : '重新加载'}</button>
      </div>}
      <div className="chapter-figure-art" role="img" aria-label={alt} ref={inline} hidden={!ready}>
        {children}
        {backup && (
          // eslint-disable-next-line @next/next/no-img-element -- retry the reviewed local figure URL.
          <img className="chapter-figure-recovered" src={backup} alt="" onError={() => setFallback('failed')} onLoad={() => {
            setFallback('ready');
            requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
          }} />
        )}
      </div>
      <a hidden={!ready} className="chapter-figure-trigger" href={url} ref={trigger} aria-label={english ? `View Figure ${number}` : `查看图 ${number} 大图`}
        onClick={event => {
          if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
          const modal = dialog.current;
          if (!modal || typeof modal.showModal !== 'function' || modal.open) return;
          restoreScroll.current = window.scrollY;
          modal.showModal();
          event.preventDefault();
          window.clearTimeout(highlightTimeout.current);
          setReturned(false);
          closeButton.current?.focus({ preventScroll: true });
          const source = inline.current?.querySelector('svg');
          const enlarged = viewport.current?.querySelector('svg');
          if (source && enlarged && viewport.current && flight.current && typeof window.matchMedia === 'function') {
            motion.current = chapterFigureMotion(modal, viewport.current, source, enlarged, flight.current);
            motion.current.open();
          }
        }}>
        {english ? 'View larger image' : '查看大图'}
      </a>
    </div>
    <dialog ref={dialog} className="chapter-figure-dialog" aria-label={english ? `Figure ${number} enlarged` : `图 ${number} 大图`} data-zoomed={zoomed || undefined}
        onCancel={event => { event.preventDefault(); close(); }}
        onPointerDown={event => motion.current?.pointerDown(event.nativeEvent)}
        onPointerMove={event => motion.current?.pointerMove(event.nativeEvent)}
        onPointerUp={event => motion.current?.pointerEnd(event.nativeEvent)}
        onPointerCancel={event => motion.current?.pointerEnd(event.nativeEvent)}
        onLostPointerCapture={event => motion.current?.pointerEnd(event.nativeEvent)}
        onClose={() => {
          motion.current?.destroy();
          motion.current = null;
          setZoomed(false);
          viewport.current?.scrollTo({ left: 0, top: 0, behavior: 'instant' });
          window.scrollTo({ top: restoreScroll.current, behavior: 'instant' });
          (ready ? trigger.current : retryButton.current)?.focus({ preventScroll: true });
          setReturned(true);
          highlightTimeout.current = window.setTimeout(() => setReturned(false), 1500);
        }}>
      <div className="chapter-figure-dialog-panel">
        <div className="chapter-figure-dialog-actions">
          <button type="button" onClick={() => {
            motion.current?.settleOpen();
            if (zoomed) viewport.current?.scrollTo({ left: 0, top: 0, behavior: 'instant' });
            setZoomed(!zoomed);
          }}>{zoomed ? (english ? 'Reset zoom' : '还原大小') : (english ? 'Zoom in' : '放大')}</button>
          <button type="button" ref={closeButton} onClick={close}>{english ? 'Close image' : '关闭大图'}</button>
        </div>
        <div ref={viewport} className="chapter-figure-dialog-scroll" role="region" aria-label={english ? 'Scrollable image' : '图像滚动区'} tabIndex={0}>
          {!ready ? <p className="chapter-figure-fallback">{alt}</p>
            : <div className="chapter-figure-art" role="img" aria-label={alt}>
              {!backup ? children : (
                // eslint-disable-next-line @next/next/no-img-element -- use the locally recovered figure.
                <img className="chapter-figure-recovered" src={backup} alt="" />
              )}
            </div>}
        </div>
        <p>{caption}</p>
      </div>
      <div ref={flight} className="chapter-figure-art chapter-figure-flight" aria-hidden="true" />
    </dialog>
    <figcaption>{caption}</figcaption>
  </figure>;
}
