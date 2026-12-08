'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { withBasePath } from '../../config/deployment.ts';
import { getMessages } from '../../config/i18n.ts';
import type { ReadingLocator } from '../../reading-progress/model.ts';
import { TypographicCover } from '../typographic-cover.tsx';
import { useLastPosition } from './continue-reading.tsx';

export function ChineseHomeHero({ title, englishTitle, author, description, chapters, actions }: {
  title: string;
  englishTitle: string;
  author: string;
  description: string;
  chapters: readonly ReadingLocator[];
  actions: ReactNode;
}) {
  const saved = useLastPosition('zh', chapters);
  const m = getMessages('zh').continueReading;
  const first = chapters[0].href;
  const action = saved?.stale ? m.restart : saved ? '继续阅读' : '开始阅读';
  const labels = saved?.stale ? 'v4-last-chapter v4-last-fallback' : saved ? 'v4-last-chapter v4-last-section' : undefined;
  return <section className="v4-home-hero" data-returning={Boolean(saved)} aria-labelledby="book-title">
    <TypographicCover title={title} alternateTitle={englishTitle} author={author} compact={Boolean(saved)} />
    <div className="v4-home-introduction">
      <h1 id="book-title">{title.split(/(?<=，)/).map(line => <span key={line}>{line}</span>)}</h1>
      <p>{description}</p>
      {!saved && <blockquote className="v4-home-quote">AI 写得很快，快到你还没想清楚自己要什么，它已经礼貌地完成了。</blockquote>}
    </div>
    <div className="v4-home-reading">
      {saved && <div className="v4-home-resume">
        <p>上次读到 · 只保存在这台设备上</p>
        <strong id="v4-last-chapter">{saved.chapter.title}</strong>
        <span id="v4-last-section">{saved.heading?.title ?? ''}</span>
        {saved.stale && <span id="v4-last-fallback">{m.fallback}</span>}
      </div>}
      <a className="v4-home-primary" href={withBasePath(saved?.href ?? first, process.env.NEXT_PUBLIC_BASE_PATH)}
        hrefLang="zh" aria-describedby={labels}>{action}</a>
      {saved && <Link className="v4-home-restart" href={first} hrefLang="zh">从头开始</Link>}
      {actions}
    </div>
  </section>;
}
