'use client';

import { useState } from 'react';
import type { ReactNode } from 'react';
import type { SharingContext } from './sharing.ts';
import { sectionUrl } from './sharing.ts';
import { ReportAction } from './report-preview.tsx';
import { Button } from '../ui/button.tsx';

type Props = {
  context: SharingContext;
  headingId: string;
  headingTitle: string;
  chapterEnd?: { previous?: ReactNode; next?: ReactNode; edition?: ReactNode };
};

export function SectionLinkActions({ context, headingId, headingTitle, chapterEnd }: Props) {
  const zh = context.locale !== 'en';
  const [copy, setCopy] = useState<{ url: string; result: 'copied' | 'manual' } | null>(null);

  const report = <ReportAction context={context} create={() => ({ heading: headingTitle, url: sectionUrl(window.location.href, headingId) })}>
    {chapterEnd ? (zh ? '发现问题？告诉作者' : 'Found a problem? Tell the author') : (zh ? '查看纠错信息' : 'Preview correction')}
  </ReportAction>;

  return <>
    <div className={chapterEnd ? 'chapter-end-actions' : 'section-action-controls'}>
      {chapterEnd?.previous}
      <Button visual="quiet" className={chapterEnd ? 'chapter-end-share' : undefined} onClick={async () => {
        const url = sectionUrl(window.location.href, headingId);
        try {
          if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
          await navigator.clipboard.writeText(url); setCopy({ url, result: 'copied' });
        } catch { setCopy({ url, result: 'manual' }); }
      }}>{chapterEnd ? (zh ? '分享本节' : 'Share this section') : (zh ? '复制本节链接' : 'Copy section link')}</Button>
      {chapterEnd ? chapterEnd.next : report}
    </div>
    <p className="section-copy-status" role="status">{copy?.result === 'copied' ? (zh ? '本节链接已复制' : 'Section link copied') : copy?.result === 'manual' ? (zh ? '无法自动复制，请选择下方链接并手动复制。' : 'Select and copy the link below.') : ''}</p>
    {copy?.result === 'manual' ? <label className="manual-section-link">{zh ? '本节链接' : 'Section link'}<textarea readOnly value={copy.url} onFocus={event => event.currentTarget.select()} /></label> : null}
    {chapterEnd && <div className="chapter-end-meta">
      {chapterEnd.edition}
      {chapterEnd.edition && <span className="chapter-end-meta-dot" aria-hidden="true">·</span>}
      {report}
    </div>}
  </>;
}
