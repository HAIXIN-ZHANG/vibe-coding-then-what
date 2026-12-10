'use client';

import Link from 'next/link';
import { useEffect, useRef, useSyncExternalStore, type PointerEvent, type ReactNode } from 'react';
import { withBasePath } from '../../config/deployment.ts';
import { volumePart, volumePartPath, type VolumePart } from '../../config/volume-map-paths.ts';
import { useReaderTone } from '../../theme/use-reader-tone.ts';
import type { PartOpeners } from '../../content/part-openers.ts';
import '../../styles/reader-sheets.css';
import '../../styles/volume-map.css';

type ChapterContext = { path: string; title: string; number?: number; part: number };
const fallback = '/zh/read/';
const subscribe = () => () => {};
const locationHref = () => window.location.href;
const noLocation = () => '';

function mapContext(href: string, chapters: readonly ChapterContext[]) {
  if (!href) return {};
  const url = new URL(href);
  const fromChapter = chapters.find(chapter => chapter.path === url.searchParams.get('chapter'));
  const fromPart = volumePart(Number(url.searchParams.get('part')));
  const fragmentPart = /^#part-([1-8])$/.exec(url.hash);
  const active = fromChapter ? volumePart(fromChapter.part) : fromPart ?? volumePart(Number(fragmentPart?.[1]));
  const returnPath = fromChapter?.path ?? (fromPart && volumePartPath(fromPart));
  return { fromChapter, fromPart, active, returnPath };
}

export function VolumePartSurface({ children }: { children: ReactNode }) {
  const { tone } = useReaderTone();
  return <div className="volume-part-shell" data-reader-tone={tone}>{children}</div>;
}

export function VolumeBookMap({ source, chapters }: { source: PartOpeners; chapters: readonly ChapterContext[] }) {
  const { tone } = useReaderTone();
  const href = useSyncExternalStore(subscribe, locationHref, noLocation);
  const { fromChapter, fromPart, active, returnPath } = mapContext(href, chapters);
  const label = fromChapter ? '返回阅读' : fromPart ? '返回该部分' : '返回目录';
  const back = withBasePath(returnPath || fallback, process.env.NEXT_PUBLIC_BASE_PATH);
  const section = active && source.sections.find(item => item.part === active);
  const releasePress = useRef<(() => void) | null>(null);
  useEffect(() => () => releasePress.current?.(), []);
  function preserveTapTarget(event: PointerEvent<HTMLOListElement>) {
    if (!event.isPrimary || event.button || !(event.target instanceof Element) || !event.target.closest('a')) return;
    const layers = event.currentTarget;
    if (!layers.getAnimations({ subtree: true }).some(animation => animation.playState === 'running')) return;
    releasePress.current?.();
    const press = new AbortController();
    let fallback = 0;
    function release() {
      press.abort();
      window.clearTimeout(fallback);
      delete layers.dataset.pressing;
      if (releasePress.current === release) releasePress.current = null;
    }
    layers.dataset.pressing = 'true';
    releasePress.current = release;
    const options = { once: true, capture: true, signal: press.signal };
    // Keep the hit area in place through click synthesis. A canceled or outside
    // gesture also releases the pause, even when the layer receives no click.
    window.addEventListener('click', () => requestAnimationFrame(release), options);
    window.addEventListener('pointerup', () => { fallback = window.setTimeout(release, 360); }, options);
    window.addEventListener('pointercancel', release, options);
    window.addEventListener('blur', release, options);
  }
  function labelFor(part: VolumePart) { return source.sections[part - 1].label; }

  return <div className="volume-map-shell" data-reader-tone={tone}>
    <header className="volume-map-header">
      <a className="volume-pane-close" href={back} aria-label={label} title={label}
        onClick={event => {
          if (event.button || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
          const previous = document.referrer && new URL(document.referrer);
          if (!previous || previous.origin !== window.location.origin || window.history.length < 2) return;
          const prefix = process.env.NEXT_PUBLIC_BASE_PATH;
          const allowed = returnPath ? [back] : ['/zh/', '/zh/read/'].map(path => withBasePath(path, prefix));
          if (allowed.includes(previous.pathname)) {
            event.preventDefault();
            window.history.back();
          }
        }}>
        <span aria-hidden="true">×</span>
      </a>
      <h1>全书地图</h1>
    </header>
    <section className="volume-map-body" aria-label="七层地图">
      <p className="volume-map-intro">{source.mapIntroduction}</p>
      <ol className="volume-map-layers" onPointerDownCapture={preserveTapTarget}>
        {source.layers.map((layer, index) => <li className="volume-map-layer" data-layer={index + 1}
          data-current={layer.parts.some(part => part === active) || undefined} key={layer.name}>
          {layer.parts.length === 1 ? <Link id={`part-${layer.parts[0]}`} href={volumePartPath(layer.parts[0])}
            aria-current={active === layer.parts[0] ? 'location' : undefined}>
            <span className="volume-layer-label">{layer.name}</span>
            <span className="volume-layer-part">{labelFor(layer.parts[0])}</span>
            <span className="volume-sr-only">{layer.description}</span>
          </Link> : <>
            <span className="volume-layer-label">{layer.name}</span>
            <div className="volume-layer-options" role="group" aria-label={layer.name}>
              {layer.parts.map(part => <Link key={part} id={`part-${part}`} href={volumePartPath(part)}
                aria-describedby="volume-browser-layer-description"
                aria-current={active === part ? 'location' : undefined}>{labelFor(part)}</Link>)}
            </div>
            <span id="volume-browser-layer-description" className="volume-sr-only">{layer.description}</span>
          </>}
        </li>)}
      </ol>
      {fromChapter || section ? <p className="volume-map-location">
        你在这里：{section?.label ?? fromChapter?.title}
        {fromChapter?.number !== undefined && ` · 第 ${fromChapter.number} 章`}
      </p> : null}
    </section>
  </div>;
}
