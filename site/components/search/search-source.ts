import type { Locale } from '../../config/i18n.ts';

export function searchSource(locale: Locale): { path: string; trial: boolean } {
  return { path: `/search-index/${locale}.json`, trial: false };
}
