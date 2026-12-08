import Link from 'next/link';
import { getMessages, localePath, type Locale } from '../config/i18n.ts';
import { SearchControl } from './search/search-control.tsx';
import '../styles/chinese-reader-home.css';

export function ReaderLandingHeader({ locale, directory = false, language }: {
  locale: Locale; directory?: boolean; language?: { href: string; label: string };
}) {
  const messages = getMessages(locale);
  const alternate = locale === 'zh' ? 'en' : 'zh';
  return <header className="v4-home-bar" role="banner">
    <Link href={localePath(locale)} className="v4-home-brand">
      <span className="v4-home-mark" aria-hidden="true" />{messages.authorName}
    </Link>
    <div className="v4-home-tools">
      <SearchControl locale={locale} />
      <Link className="v4-home-language" href={language?.href ?? localePath(alternate, directory ? 'read/' : '')}
        hrefLang={alternate} lang={locale === 'zh' ? 'en' : 'zh-CN'}
        aria-label={language?.label ?? (directory && locale === 'zh' ? 'English contents' : messages.switchLabel)}>
        {locale === 'zh' ? directory ? 'English' : 'EN' : '中文'}
      </Link>
    </div>
  </header>;
}
