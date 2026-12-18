import { tabKey } from './support/keyboard-input.ts';
import { test, expect, type Locator, type Page } from '@playwright/test';
import { readingRoot } from '../../site/config/books.ts';
import { withBasePath } from '../../site/config/deployment.ts';
import { bookmarkStorageKey } from '../../site/config/reader-scope.ts';
import { previewEditions, previewRoot } from '../../site/content/preview-books.ts';
import { readingKey } from '../../site/reading-progress/store.ts';

const prefix = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const at = (path: string) => withBasePath(path, prefix);
const editions = previewEditions();

// A stable scrollbar gutter can shrink the root box without shrinking the viewport or clientWidth.
function widthMismatch(page: Page, expected: number) {
  return page.evaluate(width => {
    const { clientWidth, offsetWidth, scrollWidth } = document.documentElement;
    const viewport = window.innerWidth;
    if (viewport === width && 0 < offsetWidth && offsetWidth <= clientWidth &&
      clientWidth <= viewport && scrollWidth === offsetWidth) return null;
    return { expected: width, viewport, clientWidth, offsetWidth, scrollWidth };
  }, expected);
}

test.use({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });

test('unpublished guide slots and the English guide have no routes or search index', async ({ request }) => {
  for (const path of ['/books/production-guide/', '/books/production-guide/read/', '/search-index/guide-en.json',
    ...['incident', 'fishing', 'closing'].map(slug => '/zh/books/production-guide/read/' + slug + '/')]) {
    expect((await request.get(at(path))).status(), path).toBe(404);
  }
});

test.describe('edition isolation', () => {
  test('available reader editions keep real search, reading progress and bookmarks separate', async ({ page }) => {
    const scopes = [
      { bookId: 'work', locale: 'zh', slug: 'a-page-and-a-system' },
      { bookId: 'work', locale: 'en', slug: 'a-page-and-a-system' },
      ...editions.map(({ bookId, locale }) => ({ bookId, locale, slug: bookId === 'life' ? 'essay-01' : 'chapter-01' })),
    ] as const;
    for (const { bookId, locale, slug } of scopes) {
      const root = at(readingRoot(bookId, locale));
      await page.goto(root + slug + '/');
      await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
      await page.locator('.search-trigger.reader-dock-action').press('Enter');
      await page.getByRole('searchbox').fill('AI');
      const hits = page.locator('.search-results a');
      await expect(hits.first()).toBeVisible();
      for (const href of await hits.evaluateAll(links => links.map(link => link.getAttribute('href')))) {
        expect(href?.startsWith(root), href ?? 'Missing hit').toBe(true);
      }
      await page.getByRole('searchbox').press('Escape');
      await expect(page.locator('.search-trigger.reader-dock-action')).toBeFocused();
      await page.getByRole('button', { name: locale === 'zh' ? '保存当前书签' : 'Save current bookmark' }).press('Enter');
      const key = bookmarkStorageKey(bookId, locale, prefix);
      await expect.poll(() => page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? '[]').length, key))
        .toBe(bookId === 'work' && locale === 'en' ? 2 : 1);
      await page.mouse.move(178, 350);
      await page.mouse.wheel(0, 450);
      await expect.poll(() => page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? '{}').chapterId, readingKey(bookId, locale))).toBe(bookId === 'work' ? 'G01' : slug);
    }
    for (const { bookId, locale, slug } of scopes) {
      const route = at(readingRoot(bookId, locale) + slug + '/');
      await page.goto(route);
      await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
      await page.getByRole('button', { name: locale === 'zh' ? '书签' : 'Bookmarks', exact: true }).press('Enter');
      for (const target of ['.reader-bookmarks-continue a', '.reader-bookmarks-list a']) {
        const link = page.locator('dialog[open] ' + target);
        await expect(link).toHaveCount(1);
        expect((await link.getAttribute('href'))?.split(/[?#]/)[0]).toBe(route);
      }
    }
  });
});

for (const edition of editions) {
  const { bookId, locale, entries, title } = edition;
  const base = at(previewRoot(bookId, locale));
  const root = base + 'read/';
  test(bookId + ' / ' + locale + ' has complete navigation and keeps draft feedback local', async ({ page, request }) => {
    const active = entries.filter(row => row.source);
    await page.goto(root);
    await expect(page.locator('h1')).toHaveText(locale === 'en' ? 'Contents' : '目录');
    const links = page.locator('.available-chapters a');
    expect(await links.evaluateAll(anchors => anchors.map(a => a.getAttribute('href')))).toEqual(active.map(row => root + row.slug + '/'));
    await expect(page.locator('.available-chapters [aria-disabled]')).toHaveCount(entries.length - active.length);
    for (const row of entries.filter(row => !row.source)) expect((await request.get(root + row.slug + '/')).status()).toBe(404);
    await links.nth(1).press('Enter');
    await expect(page.locator('article')).toHaveAttribute('data-source-sha256', active[1].sha256!);
    await expect(page.locator('article h1')).toContainText(active[1].title);
    await page.locator('.chapter-end-meta .reader-report-trigger').press('Enter');
    const dialog = page.locator('dialog[open] .correction-preview');
    await expect(dialog).toContainText(title);
    await expect(dialog).toContainText(active[1].title);
    await expect(dialog).toContainText(locale === 'zh' ? '反馈预览。以下内容不会发送。' : 'This feedback preview stays on this device.');
    await expect(dialog).not.toContainText(/修订版|revised edition/i);
    await expect(dialog.locator('a[href*="github.com"]')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(page.locator('.chapter-end-meta .reader-report-trigger')).toBeFocused();
    await expect(page.locator('.reader-report')).toHaveCount(0);
    for (const slug of ['about', 'known-issues']) {
      await page.locator('.v4-reader-footer a[href$="/' + slug + '/"]').press('Enter');
      await expect(page.locator('article h1')).toContainText(edition.about.find(row => row.slug === slug)!.title);
      await page.locator('.chapter-end-meta .reader-report-trigger').press('Enter');
      await expect(dialog).toContainText(title);
      await expect(dialog.locator('.report-location-details')).toContainText(base + slug + '/');
      await page.keyboard.press('Escape');
      await expect(page.locator('.chapter-end-meta .reader-report-trigger')).toBeFocused();
      await expect(page.locator('.reader-report')).toHaveCount(0);
    }
    if (bookId === 'guide') {
      await expect(page.locator('article')).toContainText('第 1 至 17 章');
      expect(entries.filter(row => !row.source).map(row => row.slug)).toEqual(['incident', 'fishing', 'closing']);
      await page.goto(root + 'chapter-15/');
      for (const n of [16, 17]) {
        await page.locator('a[rel=next]').press('Enter');
        await expect(page.locator('article')).toHaveAttribute('data-chapter-id', 'chapter-' + n);
        await expect(page.locator('a[rel=prev]')).toHaveAttribute('href', root + 'chapter-' + (n - 1) + '/');
      }
    }
    await page.goto(root + (bookId === 'guide' ? 'chapter-14/' : 'essay-35/'));
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 860 });
      await expect.poll(() => widthMismatch(page, width)).toBeNull();
    }
  });
}

for (const edition of editions.filter(book => book.bookId === 'life')) {
  const { bookId, locale } = edition;
  test('life / ' + locale + ' returns near a saved passage only while its text is unchanged', async ({ page }) => {
    const directory = at(readingRoot(bookId, locale));
    const route = directory + 'essay-01/';
    const key = readingKey(bookId, locale);
    await page.goto(route);
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    await page.mouse.move(190, 360);
    await page.mouse.wheel(0, locale === 'en' ? 5000 : 1900);
    const saved = () => page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? '{}'), key);
    await expect.poll(async () => (await saved()).headingId).toMatch(/^passage-[a-f0-9]{24}/);
    const position = await saved();
    const target = page.locator('#' + position.headingId);
    const initial = await target.evaluate(p => p.getBoundingClientRect().top);
    expect(initial).toBeLessThan(160);
    expect(initial).toBeGreaterThan(-840);
    expect(await target.evaluate(p => p.nextElementSibling!.getBoundingClientRect().top)).toBeGreaterThan(80);
    await page.goto(directory);
    const go = page.locator('.continue-reading a').first();
    await expect(go).toContainText(locale === 'zh' ? '回到上次读到的附近' : 'Resume near where you left off');
    await expect(go).toHaveAttribute('href', route + '#' + position.headingId);
    await go.press('Enter');
    await expect(target).toBeInViewport();
    await expect.poll(() => target.evaluate(p => p.getBoundingClientRect().top)).toBeGreaterThan(50);
    await expect.poll(() => target.evaluate(p => p.getBoundingClientRect().top)).toBeLessThan(220);
    await page.goto(route);
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    await page.getByRole('button', { name: locale === 'zh' ? '书签' : 'Bookmarks', exact: true }).press('Enter');
    await expect(page.locator('.reader-bookmarks-continue a')).toHaveAttribute('href', route + '#' + position.headingId);
    await page.keyboard.press('Escape');
    if (locale === 'zh') {
      await page.mouse.move(170, 360);
      await page.mouse.wheel(0, 5800);
      const last = await page.locator('article p[data-passage-section]').last().getAttribute('id');
      await expect.poll(async () => (await saved()).headingId).toBe(last);
    }
    const changed = { ...position, sourceHash: '0'.repeat(64) };
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, JSON.stringify(changed)]);
    await page.goto(directory);
    await expect(go).toHaveAttribute('href', route);
    expect(await saved()).toEqual(changed);
  });
}

for (const js of [true, false]) {
  test('keyboard jumps to the real end without changing the stored position, JavaScript ' + (js ? 'on' : 'off'),
    async ({ browser, baseURL }) => {
      const page = await browser.newPage({ baseURL, javaScriptEnabled: js, viewport: { width: 390, height: 844 } });
      try {
        const routes = [
          '/zh/read/a-page-and-a-system/', '/read/a-page-and-a-system/',
          ...editions.map(({ bookId, locale }) => readingRoot(bookId, locale) + (bookId === 'life' ? 'essay-01/' : 'chapter-01/')),
        ];
        for (const route of routes) {
          await page.goto(at(route));
          if (js) await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
          const skip = page.locator('a[href="#reader-chapter-end"]');
          await expect(skip).not.toBeInViewport();
          await page.locator('#main').focus();
          await page.keyboard.press(tabKey(page));
          await expect(skip).toBeFocused();
          await expect(skip).toBeInViewport();
          await page.keyboard.press('Enter');
          const end = page.locator('#reader-chapter-end');
          await expect(end).toBeFocused();
          await expect(end).toBeInViewport();
          await page.keyboard.press(tabKey(page));
          await expect(end.locator('a[rel=next]')).toBeFocused();
        }
        expect(await page.evaluate(() => Object.keys(localStorage).filter(key => key.includes('reading.v1')))).toEqual([]);
      } finally { await page.close(); }
    });
}

async function focusBeforeRestore(page: Page, url: string, opening: string, first: Locator) {
  const gate = Promise.withResolvers<void>();
  await page.route(/\/_next\/static\/.*\.js(?:\?|$)/, async route => {
    await gate.promise;
    await route.continue();
  });
  try {
    await page.goto(url, { waitUntil: 'commit' });
    await expect(first).toHaveAttribute('href', opening);
    await first.focus();
    await expect(first).toBeFocused();
  } finally {
    gate.resolve();
    await page.unrouteAll({ behavior: 'wait' });
  }
}

if (editions.length) {
  const guideEnabled = editions.some(book => book.bookId === 'guide');
  for (const locale of ['zh', 'en'] as const) {
    test(locale + ' shelf separates home, opening, saved location and language', async ({ page, request }) => {
      const shelf = at(locale === 'zh' ? '/zh/books/' : '/books/');
      const books = editions.filter(item => item.locale === locale);
      await page.goto(shelf);
      const rows = page.locator('#books li');
      await expect(rows).toHaveCount(3);
      if (!guideEnabled || locale === 'en') {
        await expect(rows.nth(2).locator('a')).toHaveCount(0);
        await expect(rows.nth(2)).toContainText(locale === 'zh' ? '写作中' : 'No English edition');
        for (const path of ['production-guide/', 'production-guide/read/', 'production-guide/read/chapter-01/']) {
          expect((await request.get(shelf + path)).status()).toBe(404);
        }
      }
      for (const { bookId, entries, title } of books) {
        const card = page.locator('li[data-edition="' + bookId + '"]');
        const home = at(previewRoot(bookId, locale));
        const root = home + 'read/';
        await expect(card.locator('h2 a')).toHaveAttribute('href', home);
        await expect(card.locator('.entry-actions a')).toHaveAttribute('href', root + 'opening/');
        await expect(card.locator('.entry-actions a')).toHaveAccessibleName((locale === 'zh' ? '开始阅读 · ' : 'Start reading · ') + title);
        await card.locator('h2 a').press('Enter');
        await expect(page.locator('.entry-buttons a').first()).toHaveAttribute('href', root + 'opening/');
        await page.locator('.entry-buttons a').nth(1).press('Enter');
        await expect(page).toHaveURL(new URL(root, page.url()).href);
        const target = entries[bookId === 'life' ? 46 : 16];
        await page.locator('.available-chapters a').nth(target.order).press('Enter');
        await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
        await page.mouse.move(180, 400);
        await page.mouse.wheel(0, 1000);
        const key = readingKey(bookId, locale);
        await expect.poll(() => page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? '{}').chapterId, key)).toBe(target.slug);
        await page.locator('.reader-header-books a').press('Enter');
        await expect(page).toHaveURL(new URL(shelf, page.url()).href);
        const actions = card.locator('.entry-actions a');
        await expect(actions).toHaveCount(2);
        await expect(actions.first()).toHaveAccessibleName((locale === 'zh' ? '继续阅读 · ' : 'Continue · ') + title);
        const restartName = (locale === 'zh' ? '从头读 · ' : 'Start again · ') + title;
        await expect(actions.last()).toHaveAccessibleName(restartName);
        expect((await actions.first().getAttribute('href'))?.split('#')[0]).toBe(root + target.slug + '/');
        await expect(actions.last()).toHaveAttribute('href', root + 'opening/');
        await card.locator('h2 a').press('Enter');
        await expect(page.locator('.entry-last')).toContainText(target.title);
        if (bookId === 'life') await expect(page.locator('.entry-last')).toContainText(locale === 'zh' ? '回到上次读到的附近' : 'Resume near where you left off');
        await page.locator('.entry-primary').press('Enter');
        await expect(page.locator('article')).toHaveAttribute('data-chapter-id', target.slug);
        // Restoring progress must not redirect a reader who focused Start reading before hydration.
        await focusBeforeRestore(page, home, root + 'opening/', page.locator('.entry-primary'));
        const opening = page.locator('.entry-buttons a').last();
        await expect(page.locator('.entry-buttons a')).toHaveCount(3);
        await expect(opening).toHaveAttribute('href', root + 'opening/');
        await expect(opening).toBeFocused();

        await focusBeforeRestore(page, shelf, root + 'opening/', actions.first());
        await expect(actions).toHaveCount(2);
        const restart = card.getByRole('link', { name: restartName, exact: true });
        await expect(restart).toHaveAttribute('href', root + 'opening/');
        await expect(restart).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL(new URL(root + 'opening/', page.url()).href);
        await expect(page.locator('article')).toHaveAttribute('data-chapter-id', 'opening');
        await page.goto(shelf);
      }
      await page.locator('.v4-home-language').press('Enter');
      await expect(page.locator('.entry-actions a')).toHaveCount(locale === 'en' && guideEnabled ? 3 : 2);
    });

    test(locale + ' long contents opens around the current essay without moving the reader', async ({ page }) => {
      const route = at(readingRoot('life', locale) + 'essay-46/');
      for (const width of [390, 768, 1280]) {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(route);
        await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
        const before = await page.evaluate(() => window.scrollY);
        const panel = page.locator(width === 390 ? '.reader-sheet-body' : width === 768 ? '.reading-disclosure-body' : '.reader-wide-contents-scroll')
          .filter({ has: page.locator('a[aria-current=page]') });
        if (!(await panel.isVisible())) await page.locator('.reader-contents .reader-dock-action').press('Enter');
        const current = panel.locator('a[aria-current=page]');
        await expect(current).toHaveAttribute('href', route);
        await expect(current).toContainText(locale === 'zh' ? '正在读' : 'Reading now');
        await expect(current).toBeInViewport();
        await expect.poll(() => panel.evaluate(el => {
          const box = el.getBoundingClientRect(), here = el.querySelector('a[aria-current=page]')!.getBoundingClientRect();
          return Math.abs((box.top + box.bottom - here.top - here.bottom) / 2);
        })).toBeLessThan(4);
        expect(await page.evaluate(() => window.scrollY)).toBe(before);
      }
    });
  }
  test('shelf and book homes work without script at narrow and large sizes', async ({ browser, baseURL }) => {
    const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
    try {
      for (const { bookId, locale } of editions) {
        const route = at(previewRoot(bookId, locale));
        for (const url of [at(locale === 'zh' ? '/zh/books/' : '/books/'), route]) {
          await page.goto(url);
          await page.evaluate(() => document.documentElement.style.setProperty('font-size', '200%', 'important'));
          for (const width of [320, 390, 768, 1280]) {
            await page.setViewportSize({ width, height: 844 });
            expect(await widthMismatch(page, width)).toBeNull();
          }
        }
        await page.locator('.entry-primary').press('Enter');
        await expect(page.locator('article')).toHaveAttribute('data-chapter-id', 'opening');
      }
    } finally { await page.close(); }
  });
}
