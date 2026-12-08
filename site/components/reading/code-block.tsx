'use client';

import { useId, useLayoutEffect, useRef, useState } from 'react';
import { codeBlock } from '../../styled-system/recipes/code-block.js';
import type { AuthoredCaption } from './authored-caption.ts';
import { Button } from '../ui/button.tsx';

type CodeBlockProps = {
  code: string; language: string; caption?: AuthoredCaption;
  labels: { copy: string; copied: string; manualCopy: string };
};

export function CodeBlock({ code, language, labels, caption }: CodeBlockProps) {
  const [copy, setCopy] = useState<{ code: string; result: 'copied' | 'manual' } | null>(null);
  const result = copy?.code === code ? copy.result : 'idle';
  const labelId = useId();
  const captionId = caption?.id ?? `${labelId}-caption`;
  const manual = useRef<HTMLTextAreaElement>(null);
  const copyTrigger = useRef<HTMLButtonElement>(null);
  const c = codeBlock();

  useLayoutEffect(() => {
    const trigger = copyTrigger.current;
    copyTrigger.current = null;
    if (result === 'manual' && trigger && document.activeElement === trigger) {
      manual.current?.focus();
    }
  }, [copy, result]);
  const Header = caption ? 'div' : 'figcaption';
  return <figure className={c.root}>
    <Header className={c.header}>
      <span className={c.language} id={labelId}>{language}</span>
      <Button visual="toolbar" onClick={async event => {
        const trigger = event.currentTarget;
        try {
          if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
          await navigator.clipboard.writeText(code);
          setCopy({ code, result: 'copied' });
        } catch {
          copyTrigger.current = trigger;
          setCopy({ code, result: 'manual' });
        }
      }}>{labels.copy}</Button>
    </Header>
    <pre className={c.pre} tabIndex={0} aria-labelledby={caption ? `${captionId} ${labelId}` : labelId}><code>{code}</code></pre>
    <p className={c.status} role="status">{result === 'copied' ? labels.copied : result === 'manual' ? labels.manualCopy : ''}</p>
    {result === 'manual' ? <label className={c.fallback}>{labels.manualCopy}<textarea ref={manual} readOnly value={code} onFocus={event => event.currentTarget.select()} /></label> : null}
    {caption && <figcaption className={c.status} id={captionId}>{caption.text}</figcaption>}
  </figure>;
}
