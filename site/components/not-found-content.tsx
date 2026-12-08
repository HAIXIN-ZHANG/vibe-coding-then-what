'use client';

import { useEffect, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { withBasePath } from '../config/deployment.ts';
import { getMessages, localePath, type Locale } from '../config/i18n.ts';
import '../styles/reader-recovery.css';

const subscribe = () => () => {};
function urlEdition(): Locale {
  const path = window.location.pathname;
  const prefix = process.env.NEXT_PUBLIC_BASE_PATH;
  return ['/read/', '/books/'].some(route => path.startsWith(withBasePath(route, prefix))) ? 'en' : 'zh';
}

function MissingEdition({ locale, auxiliary = false }: { locale: Locale; auxiliary?: boolean }) {
  const zh = locale === 'zh';
  const messages = getMessages(locale);
  const headingId = auxiliary ? 'missing-title-zh' : 'missing-title';
  return <section className="reader-missing" lang={zh ? 'zh-CN' : 'en'} aria-labelledby={headingId} data-auxiliary={auxiliary || undefined}>
    {!auxiliary && <p aria-hidden="true" className="reader-missing-code">404</p>}
    {auxiliary ? <h2 id={headingId}>{messages.missing}</h2> : <h1 id={headingId}>{messages.missing}</h1>}
    <p>{messages.missingDescription}</p>
    <Link className="reader-dialog-primary" href={localePath(locale, 'read/')}>{zh ? '打开目录' : 'Open contents'}</Link>
    <Link className="reader-missing-home" href={localePath(locale)}>{zh ? '回到首页' : 'Back to home'}</Link>
  </section>;
}

export function NotFoundContent({ locale }: { locale?: Locale }) {
  const actual = useSyncExternalStore(subscribe, urlEdition, () => null);
  const resolved = locale ?? actual ?? 'en';
  useEffect(() => {
    if (!locale && actual) document.documentElement.lang = actual === 'zh' ? 'zh-CN' : 'en';
  }, [actual, locale]);
  return <>
    <MissingEdition locale={resolved} />
    {!locale && actual === null && <MissingEdition locale="zh" auxiliary />}
  </>;
}
