import { englishAvailability, originalEnglishPath, revisedEnglish } from '../../content/english-edition.ts';
import { chapterPath, type ChapterEntry } from '../../content/manifest.ts';
import { getMessages, type Locale } from '../../config/i18n.ts';
import type { ChapterLanguage } from './chapter-language.tsx';

export function chapterLanguageOptions(entry: ChapterEntry, locale: Locale): ChapterLanguage {
  const revised = revisedEnglish(entry.id);
  const original = locale === 'zh' && entry.archived === true;
  const english = englishAvailability(entry.id, original);
  const fallbackOriginal = locale === 'zh' && entry.localPreview && !revised && english === 'full';
  const href = locale === 'en' ? chapterPath(entry, 'zh')
    : english === 'unavailable' ? '/read/'
      : original && revised ? originalEnglishPath(entry.slug) : chapterPath(entry, 'en');
  return {
    english: english === 'preface' ? 'full' : english,
    englishTitle: !original && revised ? revised.title : getMessages('en').chapterLabels[entry.id],
    englishEdition: original || fallbackOriginal ? 'original' as const : revised ? 'revised' as const : undefined,
    href, trial: entry.localPreview,
  };
}
