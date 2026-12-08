'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { bookSelectionPath, getMessages, type Locale } from '../config/i18n.ts';
import { rememberBookReturn } from './reading/book-return.ts';

export function BooksLink({ locale, children }: { locale: Locale; children?: ReactNode }) {
  const label = getMessages(locale).books;
  return <Link className="books-link" href={bookSelectionPath(locale)} aria-label={label} onNavigate={() => rememberBookReturn()}>
    {children ?? label}
  </Link>;
}
