'use client';

import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { correctionUrl, reportBook, reportLocation, type SharingContext } from './sharing.ts';
import '../../styles/reader-recovery.css';

export type ReportDraft = { heading: string; url: string; excerpt?: string };

export function ReportPreview({ context, draft, dismiss, returnFocus }: {
  context: SharingContext; draft: ReportDraft; dismiss: () => void; returnFocus: () => void;
}) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const [include, setInclude] = useState(false);
  const zh = context.locale !== 'en';
  const title = zh ? '报告问题' : 'Report a problem';
  const url = reportLocation(context, draft.url);
  const issue = context.localPreview ? null
    : correctionUrl(context, draft.heading, url, include ? draft.excerpt : undefined);
  useLayoutEffect(() => {
    dialog.current?.showModal();
    cancel.current?.focus({ preventScroll: true });
  }, []);

  return <dialog ref={dialog} className="reader-report" aria-labelledby={id}
    onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}
    onClose={() => { dismiss(); returnFocus(); }}>
    <div className="correction-preview">
      <header>
        <h2 id={id}>{title}</h2>
        <button ref={cancel} type="button" className="reader-report-cancel" onClick={() => dialog.current?.close()}>{zh ? '取消' : 'Cancel'}</button>
      </header>
      <p>{context.localPreview
        ? (zh ? '修订版反馈预览。以下内容不会发送。' : 'This feedback preview stays on this device.')
        : (zh ? '会打开 GitHub 并填入下面的内容。你可以编辑草稿，再自行提交。' : 'GitHub opens a draft with the details below. You can edit it before submitting.')}</p>
      <dl>
        <div><dt>{zh ? '书' : 'Book'}</dt><dd>{reportBook(context)}</dd></div>
        <div><dt>{zh ? '章节' : 'Chapter'}</dt><dd>{context.chapterNumber !== undefined &&
          (zh ? `第 ${context.chapterNumber} 章 · ` : `Chapter ${context.chapterNumber} · `)}{context.chapterTitle}</dd></div>
        <div><dt>{zh ? '小节' : 'Section'}</dt><dd>{draft.heading}</dd></div>
        {draft.excerpt && <div><dt>{zh ? '选中的文字' : 'Selected text'}</dt><dd><blockquote>{draft.excerpt}</blockquote></dd></div>}
      </dl>
      <details className="report-location-details">
        <summary>{zh ? '出处与原稿版本' : 'Source location and version'}</summary>
        <dl>
          <div><dt>{zh ? '链接' : 'Link'}</dt><dd>{url}</dd></div>
          <div><dt>{zh ? '原稿版本 SHA-256' : 'Source SHA-256'}</dt><dd><code>{context.sourceHash}</code></dd></div>
        </dl>
      </details>
      {issue && draft.excerpt && <label className="report-include-excerpt">
        <input type="checkbox" checked={include} onChange={event => setInclude(event.target.checked)} />
        {zh ? '将选文附在 GitHub 草稿中' : 'Include the selected text in the GitHub draft'}
      </label>}
      {issue && <>
        <a className="reader-dialog-primary" href={issue} target="_blank" rel="noopener noreferrer">
          {zh ? '在 GitHub 上继续' : 'Continue on GitHub'} ↗
        </a>
        <p className="report-sign-in">{zh ? '需要 GitHub 账号' : 'A GitHub account is required'}</p>
      </>}
    </div>
  </dialog>;
}

export function ReportAction({ context, create, children, onStart }: {
  context: SharingContext; create: () => ReportDraft; children: ReactNode; onStart?: () => void;
}) {
  const [draft, setDraft] = useState<ReportDraft | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  return <>
    <button ref={trigger} type="button" className="reader-report-trigger" aria-haspopup="dialog" onClick={() => {
      onStart?.();
      setDraft(create());
    }}>{children}</button>
    {draft && <ReportPreview context={context} draft={draft} dismiss={() => setDraft(null)}
      returnFocus={() => trigger.current?.focus({ preventScroll: true })} />}
  </>;
}
