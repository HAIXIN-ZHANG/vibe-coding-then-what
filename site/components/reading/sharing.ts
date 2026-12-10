import { bookCatalog, type BookId } from '../../config/books.ts';
import { withBasePath } from '../../config/deployment.ts';
import { site } from '../../config/site.ts';

export type SharingContext = {
  chapterId: string; chapterTitle: string; sourceHash: string;
  locale?: 'zh' | 'en'; bookId?: BookId; chapterNumber?: number;
  publicPath?: string; localPreview?: boolean;
};

export function reportBook(context: SharingContext) {
  return bookCatalog[context.bookId ?? 'work'].editions[context.locale ?? 'zh'].title;
}

export function reportLocation(context: SharingContext, localUrl: string): string {
  if (!context.publicPath || context.localPreview) return localUrl;
  const source = new URL(localUrl);
  const publicUrl = new URL(withBasePath(context.publicPath, site.publicBasePath), site.publicOrigin);
  publicUrl.hash = source.hash;
  for (const name of ['section', 'v']) {
    const value = source.searchParams.get(name);
    if (value) publicUrl.searchParams.set(name, value);
  }
  return publicUrl.href;
}

export function sectionUrl(currentUrl: string, headingId: string): string {
  const url = new URL(currentUrl);
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Sharing requires an actual web location');
  url.search = ''; url.hash = encodeURIComponent(headingId);
  return url.href;
}

export function correctionUrl(context: SharingContext, heading: string, url: string, excerpt?: string): string {
  if (context.localPreview) throw new Error('Trial reports are local only');
  const issue = new URL(site.issues + '/new');
  const en = context.locale === 'en';
  issue.searchParams.set('title', en ? `Correction: ${context.chapterTitle} · ${heading}` : `纠错：${context.chapterTitle} · ${heading}`);
  const fields = en
    ? [`Book: ${reportBook(context)}`, `Chapter: ${context.chapterTitle} (${context.chapterId})`, `Section: ${heading}`, `Link: ${url}`, `Source SHA-256: ${context.sourceHash}`]
    : [`书：${reportBook(context)}`, `章节：${context.chapterTitle} (${context.chapterId})`, `小节：${heading}`, `链接：${url}`, `原稿版本 SHA-256：${context.sourceHash}`];
  if (excerpt) fields.push(excerpt);
  fields.push('', en ? 'Suggested correction:' : '建议修改：', '');
  issue.searchParams.set('body', fields.join('\n'));
  return issue.href;
}
