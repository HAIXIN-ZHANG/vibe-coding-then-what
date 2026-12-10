import { englishAvailability, englishStatus, hasEnglishEdition, revisedEnglish } from '../../site/content/english-edition.ts';
import { test as base, expect, type Page, type TestInfo } from '@playwright/test';
import type { SearchIndex } from '../../site/content/search.ts';
import { accentOptions } from '../../site/theme/runtime.ts';
import { getRevisedBook } from '../../site/content/book.ts';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { volumeOneDownloadLinks, revisedVolumeOnePdf } from '../../site/content/downloads.ts';
import { localEnglishPairs } from '../../site/content/local-english-pairs.ts';
import { localEntries } from '../../site/content/local-edition.ts';
import { chapterManifest, chapterPath, legacyHeadingAliases, type ChapterEntry } from '../../site/content/manifest.ts';
import { withBasePath } from '../../site/config/deployment.ts';
import { getMessages, type Locale } from '../../site/config/i18n.ts';
import { readerCovers, bookCatalog } from '../../site/config/books.ts';
import { readingParts } from '../../site/content/reading-parts.ts';
import { homeContent } from '../../site/components/home-content.ts';

declare global {
  interface Window {
    __qaFirstAppearance?: { accent: string; mode: string; beforeBody: boolean };
    __holdFragmentResize: boolean;
    __fragmentResizeQueue: (() => void)[];
    __fragmentScrollCalls: number;
    __holdSameFragmentResize: boolean;
    __sameFragmentResizeQueue: (() => void)[];
    __sameFragmentScrollCalls: number;
    __sameFragmentHashChanges: number;
  }
}

const at = (pathname: string) => withBasePath(pathname, process.env.NEXT_PUBLIC_BASE_PATH);
const [opening, g01, browserChapter] = chapterManifest;

const test = base.extend<{ health: { allowHttpFailure(url: string, status: number): void } }>({
  health: [async ({ page }, use, testInfo) => {
    const pageErrors: string[] = [], consoleErrors: { text: string; url: string }[] = [], expected = new Set<string>();
    page.on('pageerror', error => pageErrors.push(error.message));
    page.on('console', message => {
      if (message.type() === 'error') consoleErrors.push({ text: message.text(), url: message.location().url });
    });
    await use({ allowHttpFailure: (url, status) => expected.add(`${url}|${status}`) });
    const unexpected = consoleErrors.filter(error => {
      const status = /^Failed to load resource: the server responded with a status of (\d+) \([^)]*\)$/.exec(error.text)?.[1];
      return !status || !expected.has(`${error.url}|${status}`);
    });
    if (pageErrors.length || consoleErrors.length) await testInfo.attach('browser-errors', {
      body: JSON.stringify({ pageErrors, consoleErrors, expectedHttpFailures: [...expected] }, null, 2), contentType: 'application/json',
    });
    expect(pageErrors, 'unexpected uncaught browser errors').toEqual([]);
    expect(unexpected, 'unexpected browser console errors').toEqual([]);
  }, { auto: true }],
});

function readableEdition(locale: Locale) {
  return localEntries.filter(entry => entry.bookId === 'work' && (locale === 'zh' || hasEnglishEdition(entry.id)));
}

async function expectChapterDestination(page: Page, entry: ChapterEntry, locale: Locale) {
  await expect(page).toHaveURL(new URL(at(chapterPath(entry, locale)), page.url()).href);
  await expect(page.locator('html')).toHaveAttribute('lang', getMessages(locale).lang);
  const article = page.locator('article');
  const source = locale === 'zh' ? entry.sha256 : localEnglishPairs.find(pair => pair.id === entry.id)?.sha256;
  if (source) {
    await expect(article).toHaveAttribute('data-chapter-id', entry.id);
    await expect(article).toHaveAttribute('data-source-sha256', source);
  } else {
    await expect(article).toHaveAttribute('data-chapter-overview', entry.id);
    await expect(article.getByRole('link', { name: 'Read the full chapter in Chinese', exact: true })).toHaveAttribute('href', at(chapterPath(entry, 'zh')));
  }
}

async function openSearch(page: Page) {
  await page.getByRole('button', { name: '搜索章节', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  return dialog;
}

test('every real search match remains available with a truthful count and contextual highlights', async ({ page }) => {
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(at('/zh/read/'));
    const dialog = await openSearch(page);
    await dialog.getByRole('searchbox').fill('报名');
    const response = await page.request.get(at('/search-index/zh.json'));
    expect(response.ok()).toBe(true);
    const index: SearchIndex = await response.json();
    const expected = index.entries.filter(entry => `${entry.chapterTitle} ${entry.headingTitle} ${entry.text}`.includes('报名'));
    expect(expected).toHaveLength(115);
    expect(new Set(expected.map(entry => entry.href)).size).toBe(115);
    expect(expected.every(entry => !entry.href.includes('/original-'))).toBe(true);
    await expect(dialog.getByRole('status')).toHaveText(`${expected.length} 条匹配 · 中文完整版`);
    const links = dialog.locator('.search-results a');
    await expect(links).toHaveCount(expected.length);
    expect(new Set(await links.evaluateAll(elements => elements.map(element => element.getAttribute('href'))))).toEqual(new Set(expected.map(entry => at(entry.href))));
    const excerpts = await dialog.locator('.search-results li').evaluateAll(items => items.map(item => ({
      firstMatch: item.querySelector('mark')?.textContent, length: Array.from(item.querySelector('p')!.innerText).length,
    })));
    expect(excerpts.every(({ firstMatch, length }) => firstMatch === '报名' && length <= 66)).toBe(true);
    await dialog.getByRole('searchbox').press('ArrowDown');
    for (let index = 1; index < expected.length; index++) await page.keyboard.press('ArrowDown');
    await expect(links.last()).toBeFocused();
    const destination = new URL((await links.last().getAttribute('href'))!, page.url());
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(destination.href);
    await expect(page.locator(`[id="${decodeURIComponent(destination.hash.slice(1))}"]`)).toBeFocused();
  }
});

test('mobile outline stays nearby without shifting position on opening or hiding anchor targets', async ({ page }) => {
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(at(chapterPath(g01)));
    const summary = page.locator('.reader-dock').getByRole('button', { name: '目录', exact: true });
    const sheet = page.getByRole('dialog', { name: '目录', exact: true });
    await summary.click();
    const target = sheet.locator('.reader-outline').getByRole('link', { name: '时间：先发生什么，用户要等到哪里？', exact: true });
    const hash = decodeURIComponent((await target.getAttribute('href'))!.slice(1));
    await target.click();
    const heading = page.locator(`[id="${hash}"]`);
    await expect(heading).toBeFocused();
    await expect(summary).toBeInViewport();
    const position = await page.evaluate(() => window.scrollY);
    await summary.focus(); await summary.press('Enter');
    expect(await page.evaluate(() => window.scrollY)).toBe(position);
    await page.keyboard.press('Escape');
    await expect(summary).toBeFocused();
    expect(await page.evaluate(() => window.scrollY)).toBe(position);
    const geometry = await page.evaluate(id => ({
      heading: document.getElementById(id)!.getBoundingClientRect().top,
      toolbar: document.querySelector('.reader-header')!.getBoundingClientRect().bottom,
      dock: document.querySelector('.reader-dock')!.getBoundingClientRect().top,
      bottom: document.getElementById(id)!.getBoundingClientRect().bottom,
    }), hash);
    expect(geometry.heading).toBeGreaterThanOrEqual(geometry.toolbar);
    expect(geometry.bottom).toBeLessThanOrEqual(geometry.dock);
    await page.locator('.reading-tools').evaluate(element => {
      const samples = [...element.querySelectorAll<HTMLElement>('.reader-dock-action')].map(summary => ({ summary,
        size: parseFloat(window.getComputedStyle(summary).fontSize), line: parseFloat(window.getComputedStyle(summary).lineHeight) }));
      for (const { summary, size, line } of samples) {
        summary.style.fontSize = `${size * 2}px`; summary.style.lineHeight = `${line * 2}px`;
      }
    });
    await summary.press('Enter');
    await expect(target).toBeVisible();
    await target.focus(); await target.press('Enter');
    await expect(heading).toBeFocused();
    await expect.poll(() => heading.evaluate(element => element.getBoundingClientRect().top >=
      window.document.querySelector('.reader-header')!.getBoundingClientRect().bottom)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

test('both home editions preserve the reviewed reading order and distinguish full text from overviews', async ({ page }) => {
  for (const locale of ['en', 'zh'] as const) {
    await page.goto(at(locale === 'en' ? '/' : '/zh/'));
    const entries = readableEdition(locale);
    await expect(page.locator('.v4-home-primary')).toHaveAttribute('href', at(chapterPath(entries[0], locale)));
    const contents = page.locator(`.v4-home-secondary a[href="${at(locale === 'en' ? '/read/' : '/zh/read/')}"]`);
    await contents.click();
    const links = page.locator('.available-chapters a');
    await expect(links).toHaveCount(entries.length);
    for (const [index, chapter] of entries.entries()) {
      const link = links.nth(index);
      await expect(link).toHaveAttribute('href', at(chapterPath(chapter, locale)));
      await expect(link).toHaveAttribute('hreflang', locale);
      const title = locale === 'zh' ? chapter.title : revisedEnglish(chapter.id)?.title ?? getMessages(locale).chapterLabels[chapter.id];
      await expect(link.locator('.directory-chapter-title')).toHaveText(title);
      if (locale === 'en') await expect(link.locator('[data-english-availability]')).toHaveAttribute('data-english-availability', englishAvailability(chapter.id));
    }
    if (locale === 'en') await expect(page.locator('.reading-index')).toContainText('Overviews link to the full chapters in Chinese.');
    await links.last().click();
    await expectChapterDestination(page, entries.at(-1)!, locale);
  }
});

test('localized chrome and matching page roles remain coherent across languages and viewport sizes', async ({ page }, testInfo) => {
  const observations = [];
  for (const width of [1440, 768, 375, 320]) {
    await page.setViewportSize({ width, height: 900 });
    for (const locale of ['en', 'zh'] as const) for (const kind of ['home', 'index'] as const) {
      const directory = kind === 'index';
      const route = `${locale === 'zh' ? '/zh' : ''}/${directory ? 'read/' : ''}`;
      const messages = getMessages(locale);
      await page.goto(at(route));
      await expect(page.locator('html')).toHaveAttribute('lang', messages.lang);
      await expect(page).toHaveTitle(directory ? `${messages.contents} | ${messages.title}` : messages.title);
      await expect(page.locator('main')).toBeVisible();
      await expect(page.locator('main h1')).toHaveCount(1);
      if (!directory) await expect(page.locator('main h1')).toHaveText(locale === 'zh' ? messages.title : /AI Wrote It\. It Runs\. Then What\?/);
      const header = page.locator('header[role="banner"]:visible, body > header:visible');
      await expect(header).toHaveCount(1);
      const search = page.getByRole('button', { name: locale === 'en' ? 'Search chapters' : '搜索章节', exact: true });
      await expect(search).toBeVisible();
      const switchLink = header.locator('a[hreflang]').filter({ visible: true }).first();
      if (locale === 'en' && directory && width < 900) {
        await header.locator('.chapter-header-menu summary').press('Enter');
      }
      await expect(switchLink).toHaveAttribute('href', at(`${locale === 'en' ? '/zh' : ''}/${directory ? 'read/' : ''}`));
      await expect(switchLink).toBeVisible();
      const geometry = await search.evaluate(element => {
        const bounds = element.getBoundingClientRect();
        return { width: bounds.width, height: bounds.height, left: bounds.left, right: bounds.right };
      });
      expect(geometry.width).toBeGreaterThanOrEqual(44);
      expect(geometry.height).toBeGreaterThanOrEqual(44);
      expect(geometry.left).toBeGreaterThanOrEqual(0);
      expect(geometry.right).toBeLessThanOrEqual(width);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      if (directory) {
        const expected = readableEdition(locale);
        const links = page.locator('.available-chapters a');
        await expect(links).toHaveCount(expected.length);
        expect(await links.evaluateAll(items => items.map(item => item.getAttribute('href'))))
          .toEqual(expected.map(entry => at(chapterPath(entry, locale))));
      }
      observations.push({ viewport: width, route, ...geometry });
    }
  }
  await attachGeometry(testInfo, 'localized-header-controls', observations);
});

test('approved browser chapter renders illustrative source safely and every indexed heading remains reachable', async ({ page, request }, testInfo) => {
  const browserChapter = localEntries.find(entry => entry.id === 'F01')!;
  const response = await request.get(at('/search-index/zh.json'));
  expect(response.status()).toBe(200);
  const index: SearchIndex = await response.json();
  const entries = index.entries.filter(entry => entry.chapterId === browserChapter.id);
  const source = (await getRevisedBook()).find(chapter => chapter.entry.id === browserChapter.id);
  expect(entries.map(entry => entry.headingId)).toEqual(source!.headingIds);
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(at(chapterPath(browserChapter)));
    await expect(page).toHaveTitle(`${browserChapter.title} | ${getMessages('zh').title}`);
    const article = page.locator('article');
    await expect(article).toHaveAttribute('data-chapter-id', browserChapter.id);
    await expect(article).toHaveAttribute('data-source-sha256', browserChapter.sha256);
    await expect(article.getByRole('heading', { level: 1 })).toHaveText(browserChapter.title);
    await expect(article.locator('pre')).toHaveCount(source!.tree.children.filter(node => node.type === 'code').length);
    await expect(article.locator('table')).toHaveCount(source!.tree.children.filter(node => node.type === 'table').length);
    await expect(article.locator('pre').first()).toContainText('<input id="query" type="search">');
    await expect(article.locator('#query, #search, .course-card')).toHaveCount(0);
    await expect(page.locator('.chapter-pagination a[rel="prev"]')).toHaveAttribute('href', at(chapterPath(g01)));
    await expect(page.locator('.chapter-pagination a[rel="next"]')).toHaveAttribute('href', at(chapterPath(chapterManifest[3])));
    for (const [label, theme] of [[getMessages('zh').dayTheme, 'light'], [getMessages('zh').nightTheme, 'dark']]) {
      await chooseAppearance(page, label);
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await page.screenshot({ path: testInfo.outputPath(`browser-chapter-${width}-${theme}.png`) });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    const regions = await article.locator('pre, [role="region"]').filter({ visible: true }).evaluateAll(elements => elements.map(element => {
      const rect = element.getBoundingClientRect();
      return { left: rect.left, right: rect.right, viewport: window.innerWidth, width: element.clientWidth, overflow: window.getComputedStyle(element).overflowX };
    }));
    expect(regions).toHaveLength(source!.tree.children.filter(node => node.type === 'code' || node.type === 'table').length);
    for (const region of regions) {
      expect(region.width).toBeGreaterThan(0);
      expect(region.left).toBeGreaterThanOrEqual(0);
      expect(region.right).toBeLessThanOrEqual(region.viewport);
      expect(region.overflow).toMatch(/^(auto|scroll)$/);
    }
    await attachGeometry(testInfo, `browser-content-geometry-${width}`, regions);
    if (width <= 390) {
      const code = article.locator('pre').first(); await code.focus(); await code.press('ArrowRight');
      expect(await code.evaluate(element => element.scrollWidth > element.clientWidth)).toBe(true);
      await expect.poll(() => code.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
    }
    for (const entry of entries) {
      const dialog = await openSearch(page);
      await dialog.getByRole('searchbox').fill(entry.headingTitle);
      const target = dialog.locator(`.search-results a[href="${at(entry.href)}"]`);
      await expect(target).toHaveCount(1);
      await expect(target.locator('strong')).toHaveText(entry.headingTitle);
      await target.click();
      await expect(page).toHaveURL(new URL(at(entry.href), page.url()).href);
      await expect(page.locator(`[id="${entry.headingId}"]`)).toBeFocused();
    }
    await page.getByRole('button', { name: '阅读语言', exact: true }).click();
    await page.getByRole('dialog', { name: '阅读语言', exact: true }).getByRole('link', { name: /英文全文/ }).click();
    await expect(page).toHaveURL(new RegExp(`${at('/read/')}[^/]+/$`));
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    const availableEnglish = await request.get(at('/read/browser-foundations/'));
    expect(availableEnglish.status()).toBe(200);
  }
});

test('enlarged header text wraps controls instead of overlapping intact book-title phrases', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  for (const locale of ['en', 'zh'] as const) {
    await page.goto(at(locale === 'zh' ? '/zh/' : '/'));
    // Explicit computed-text enlargement is a text stress test, not native browser zoom.
    await page.locator('.v4-home-bar').evaluate(header => {
      const samples = [...header.querySelectorAll<HTMLElement>('*')].map(element => {
        const style = window.getComputedStyle(element);
        return { element, size: Number.parseFloat(style.fontSize), line: Number.parseFloat(style.lineHeight) };
      });
      for (const { element, size, line } of samples) {
        element.style.fontSize = `${size * 2}px`;
        if (Number.isFinite(line)) element.style.lineHeight = `${line * 2}px`;
      }
    });
    const geometry = await page.locator('.v4-home-bar').evaluate(header => {
      const search = header.querySelector('.search-trigger')!.getBoundingClientRect();
      return [...header.querySelectorAll('.v4-home-brand')].map(phrase => {
        const rect = phrase.getBoundingClientRect();
        return {
          left: rect.left, right: rect.right, viewport: window.innerWidth,
          overlaps: rect.left < search.right && rect.right > search.left && rect.top < search.bottom && rect.bottom > search.top,
        };
      });
    });
    expect(geometry).toHaveLength(1);
    for (const phrase of geometry) {
      expect(phrase.overlaps, 'enlarged title must not overlap Search').toBe(false);
      expect(phrase.left).toBeGreaterThanOrEqual(0);
      expect(phrase.right).toBeLessThanOrEqual(phrase.viewport);
    }
    await page.getByRole('button', { name: locale === 'en' ? 'Search chapters' : '搜索章节', exact: true }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.search-trigger:visible')).toBeFocused();
  }
});

test('entry, truthful availability, approved chapters, previous/next and static 404', { tag: '@smoke' }, async ({ page, request }) => {
  const [opening, g01, browserChapter] = localEntries;
  await page.goto(at('/'));
  await expect(page).toHaveTitle(getMessages('en').title);
  await page.locator('.v4-home-secondary a[href="' + at('/read/') + '"]').click();
  await expect(page).toHaveURL(new RegExp(`${at('/read/')}$`));
  await expect(page.getByText('Overviews link to the full chapters in Chinese.', { exact: false })).toBeVisible();
  await page.locator('.available-chapters a[href="' + at(chapterPath(opening, 'en')) + '"]').click();
  await expect(page.locator('article')).toHaveAttribute('data-source-sha256', localEnglishPairs[0].sha256);
  await page.locator('article aside a[hreflang="zh"]').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(opening.title);
  await expect(page.locator('article')).toHaveAttribute('data-source-sha256', opening.sha256);
  await expect(page.locator('article')).not.toContainText('中文初稿 · 待 review');
  await page.locator('.chapter-pagination a[rel="next"]').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(g01.title);
  await expect(page.locator('article')).toHaveAttribute('data-source-sha256', g01.sha256);
  await expect(page.locator('.chapter-pagination a[rel="next"]')).toHaveAttribute('href', at(chapterPath(browserChapter)));
  await page.locator('.chapter-pagination a[rel="next"]').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(browserChapter.title);
  await expect(page.locator('article')).toHaveAttribute('data-source-sha256', browserChapter.sha256);
  await expect(page.locator('.chapter-pagination a[rel="next"]')).toHaveAttribute('href', at(chapterPath(chapterManifest[3])));
  await expect(page.locator('.chapter-pagination a[rel="prev"]')).toHaveAttribute('href', at(chapterPath(g01)));
  await page.locator('.chapter-pagination a[rel="prev"]').click();
  await expect(page).toHaveURL(new RegExp(`${at(chapterPath(g01))}$`));
  await page.locator('.chapter-pagination a[rel="prev"]').click();
  await expect(page).toHaveURL(new RegExp(`${at(chapterPath(opening))}$`));
  await page.getByRole('button', { name: '阅读语言', exact: true }).click();
  await page.getByRole('dialog', { name: '阅读语言', exact: true }).getByRole('link', { name: /英文全文/ }).click();
  await expect(page).toHaveURL(new RegExp(`${at(chapterPath(opening, 'en'))}$`));
  const missing = await request.get(at('/not-a-reviewed-chapter/'));
  expect(missing.status()).toBe(404);
  const body = await missing.text();
  expect(body).toContain('This page seems to have wandered off'); expect(body).toContain('这一页好像走丢了');
});

test('Chinese search uses the real prefixed resource, native heading focus and Escape return', { tag: '@smoke' }, async ({ page, baseURL }) => {
  await page.goto(at('/zh/read/'));
  const fetched = page.waitForResponse(response => response.url() === new URL(at('/search-index/zh.json'), baseURL).href);
  const dialog = await openSearch(page);
  const response = await fetched;
  expect(response.status()).toBe(200);
  const index: SearchIndex = await response.json();
  expect(index.locale).toBe('zh'); expect(index.entries.length).toBeGreaterThan(0);
  expect(index.entries.every(entry => localEntries.some(chapter => chapter.id === entry.chapterId && chapter.sha256 === entry.sourceHash))).toBe(true);
  await dialog.getByRole('searchbox').fill('状态');
  const first = dialog.locator('.search-results a').first();
  await expect(first).toBeVisible();
  const destination = new URL((await first.getAttribute('href'))!, page.url());
  expect(destination.origin).toBe(new URL(baseURL!).origin);
  expect(destination.pathname).toBe(at(chapterPath(g01)));
  const headingId = decodeURIComponent(destination.hash.slice(1));
  expect(index.entries.some(entry => entry.headingId === headingId && entry.chapterId === g01.id)).toBe(true);
  await dialog.getByRole('searchbox').press('Enter');
  await expect(page).toHaveURL(destination.href);
  await expect(page.locator(`[id="${headingId}"]`)).toBeFocused();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  const reopened = await openSearch(page);
  await reopened.getByRole('searchbox').fill('报名');
  await reopened.getByRole('searchbox').press('Escape');
  await expect(page.getByRole('button', { name: '搜索章节', exact: true })).toBeFocused();
  await openSearch(page);
  await expect(page.getByRole('searchbox')).toHaveValue('报名');
});

test('search locks the reading position while results scroll and restores normal document scrolling on close or navigation', async ({ page }) => {
  await page.goto(at(chapterPath(g01)));
  for (const closeWith of ['Escape', 'Close', 'result']) {
    const heading = page.locator('article h2').nth(1);
    if (closeWith === 'Escape') { await heading.focus(); await page.keyboard.press('Control+k'); }
    else await page.getByRole('button', { name: '搜索章节', exact: true }).click();
    const dialog = page.getByRole('dialog'); await expect(dialog).toBeVisible();
    if (await dialog.getByRole('searchbox').inputValue()) await dialog.getByRole('searchbox').fill('');
    await expect(dialog).toContainText('搜索已提供的章节');
    const position = await page.evaluate(() => window.scrollY);
    await page.mouse.move(2, 850);
    await page.mouse.wheel(0, 500);
    // A rendered frame observes the delivered wheel; no sleep or retry can hide movement.
    await page.evaluate(() => new Promise<number>(resolve => window.requestAnimationFrame(resolve)));
    expect(await page.evaluate(() => window.scrollY), 'modal backdrop must not scroll the reader').toBe(position);
    await dialog.getByRole('searchbox').fill('状态');
    const first = dialog.locator('.search-results a').first();
    await expect(first).toBeVisible();
    const destination = new URL((await first.getAttribute('href'))!, page.url());
    const bounds = await dialog.boundingBox();
    await page.mouse.move(bounds!.x + bounds!.width / 2, bounds!.y + bounds!.height - 20);
    await page.mouse.wheel(0, 500);
    await expect.poll(() => dialog.evaluate(element => element.scrollTop)).toBeGreaterThan(0);
    expect(await page.evaluate(() => window.scrollY)).toBe(position);
    if (closeWith === 'Escape') await page.keyboard.press('Escape');
    else if (closeWith === 'Close') await dialog.getByRole('button', { name: '关闭', exact: true }).click();
    else { await dialog.getByRole('searchbox').press('Enter'); await expect(page).toHaveURL(destination.href); }
    await expect(dialog).not.toBeVisible();
    if (closeWith !== 'result') {
      await expect(closeWith === 'Escape' ? heading : page.locator('.search-trigger:visible')).toBeFocused();
      expect(await page.evaluate(() => window.scrollY)).toBe(position);
    } else await expect(page.locator(`[id="${decodeURIComponent(destination.hash.slice(1))}"]`)).toBeFocused();
    const restored = await page.evaluate(() => window.scrollY);
    // After dismissal, wheel the real reading column; the sidebar intentionally isolates its scrolling.
    const column = await page.locator('.chapter-column').boundingBox();
    const point = { x: column!.x + column!.width / 2, y: 850 };
    expect(await page.evaluate(({ x, y }) => !!document.elementFromPoint(x, y)?.closest('.chapter-column'), point)).toBe(true);
    await page.mouse.move(point.x, point.y); await page.mouse.wheel(0, 150);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(restored);
  }
});

test('actual search failure/retry retains the query through loading and error', async ({ page, baseURL, health }) => {
  const url = new URL(at('/search-index/zh.json'), baseURL).href;
  let release!: () => void;
  let calls = 0;
  const gate = new Promise<void>(resolve => { release = resolve; });
  health.allowHttpFailure(url, 503);
  await page.route(url, async route => {
    if (++calls === 1) { await gate; await route.fulfill({ status: 503, body: 'Temporary search failure' }); }
    else await route.continue();
  });
  try {
    await page.goto(at('/zh/read/'));
    const dialog = await openSearch(page);
    await dialog.getByRole('searchbox').fill('状态');
    await expect(dialog.locator('.search-feedback')).toHaveAttribute('aria-busy', 'true');
    release();
    await expect(dialog.getByRole('status')).toHaveText('搜索暂时不可用');
    await expect(dialog.getByRole('searchbox')).toHaveValue('状态');
    await dialog.getByRole('button', { name: '重试', exact: true }).click();
    await expect(dialog.locator('.search-results a').first()).toBeVisible();
    await expect(dialog.getByRole('searchbox')).toHaveValue('状态');
    expect(calls).toBe(2);
  } finally { release(); }
});

test('English search is honest and never fetches another-language corpus', { tag: '@smoke' }, async ({ page }) => {
  const resources: string[] = [];
  page.on('request', request => { if (request.url().includes('/search-index/')) resources.push(request.url()); });
  await page.goto(at('/read/'));
  await page.getByRole('button', { name: 'Search chapters', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('status')).toHaveText('Search published chapters');
  await dialog.getByRole('searchbox').fill('browser');
  const hits = dialog.locator('.search-results a');
  await expect(hits.first()).toBeVisible();
  const fullTexts = readableEdition('en').filter(entry => englishAvailability(entry.id) !== 'overview').map(entry => at(chapterPath(entry, 'en')));
  expect(await hits.evaluateAll(links => links.map(link => (link as HTMLAnchorElement).pathname))).toEqual(expect.arrayContaining([at(chapterPath(browserChapter, 'en'))]));
  for (const href of await hits.evaluateAll(links => links.map(link => (link as HTMLAnchorElement).pathname))) expect(fullTexts).toContain(href);
  await dialog.getByRole('searchbox').fill('unfindable-zzzz');
  await expect(dialog).toContainText('No results for “unfindable-zzzz” in English');
  await expect(dialog.locator('.search-results a')).toHaveCount(0);
  expect(resources.length).toBeGreaterThan(0);
  expect(resources.every(url => url.includes('/search-index/en.json'))).toBe(true);
  await dialog.getByRole('link', { name: 'Open contents', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(getMessages('en').directory.title);
  await expect(page).toHaveURL(new RegExp(`${at('/read/')}$`));
});

async function chooseAppearance(page: Page, label: string) {
  const panel = page.locator('.appearance-panel:popover-open, .reader-v4-sheet[data-sheet="text"][open]');
  if (!await panel.isVisible()) {
    if (page.viewportSize()!.width < 600 && await page.locator('.reader-header').isVisible()) {
      await page.locator('.reader-dock').getByRole('button', { name: '字号', exact: true }).click();
    } else await page.locator('.appearance-trigger:visible').click();
  }
  const choice = panel.getByRole('radio', { name: label, exact: true });
  await choice.check();
  await expect(panel).toBeVisible();
  await choice.press('Escape');
  await expect(panel).toHaveCount(0);
}

test('appearance separates System/Light/Dark and persists explicit choices across refresh', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(at(chapterPath(g01)));
  const appearance = page.locator('.reader-header .appearance-trigger');
  await expect(page.locator('html')).toHaveAttribute('data-theme-preference', 'system');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const dialog = await openSearch(page);
  await dialog.getByRole('searchbox').fill('状态');
  const result = dialog.locator('.search-results a').first();
  await expect(result).toBeVisible();
  const destination = new URL((await result.getAttribute('href'))!, page.url());
  await dialog.getByRole('searchbox').press('Enter');
  await expect(page).toHaveURL(destination.href);
  await expect(page.locator(`[id="${decodeURIComponent(destination.hash.slice(1))}"]`)).toBeFocused();
  await expect(appearance).toBeInViewport();
  await chooseAppearance(page, getMessages('zh').dayTheme);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme-preference', 'light');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await chooseAppearance(page, getMessages('zh').nightTheme);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme-preference', 'dark');
  await chooseAppearance(page, '跟随系统');
  expect(await page.evaluate(() => window.localStorage.getItem('btf.theme'))).toBeNull();
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('html')).toHaveAttribute('data-theme-preference', 'system');
  await appearance.click();
  await expect(page.locator('.reader-text-popover:popover-open input:focus')).toHaveCount(1);
  const position = await page.evaluate(() => scrollY);
  await page.mouse.move(600, 400);
  await page.mouse.wheel(0, 400);
  await expect(page.locator('.appearance-panel:popover-open')).toHaveCount(0);
  await expect(appearance).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(position);
  await appearance.click();
  await expect(page.locator('.appearance-panel:popover-open')).toBeVisible();
  await page.setViewportSize({ width: 320, height: 900 });
  await expect(page.locator('.appearance-panel:popover-open')).toHaveCount(0);
  const trigger = page.locator('.reader-dock').getByRole('button', { name: '字号', exact: true });
  await expect(trigger).toBeFocused();
  const beforeSettings = await page.evaluate(() => scrollY);
  await chooseAppearance(page, getMessages('zh').nightTheme);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(trigger).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(beforeSettings);
});

test('denied storage retains usable System fallback and a session-only choice', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', {
    configurable: true, get() { throw new Error('Test storage denial'); },
  }));
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(at('/zh/read/'));
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await chooseAppearance(page, getMessages('zh').dayTheme);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme-preference', 'system');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('copy denial reveals a real manual URL and correction is deliberate preview only', async ({ page, context, baseURL }) => {
  await page.addInitScript(() => Object.defineProperty(window.navigator, 'clipboard', {
    configurable: true, value: { async writeText() { throw new Error('Test clipboard denial'); } },
  }));
  const revisedChapter = localEntries.find(entry => entry.id === 'G01')!;
  const external: string[] = [];
  page.on('request', request => { if (new URL(request.url()).origin === 'https://github.com') external.push(request.url()); });
  await page.goto(`${at(chapterPath(g01))}?discard=private#old`);
  const actions = page.locator('.section-actions').nth(1);
  const headingId = await actions.getAttribute('data-heading-id');
  await actions.locator(':scope > summary').press('Enter');
  await actions.getByRole('button', { name: '复制本节链接', exact: true }).click();
  const expected = new URL(at(chapterPath(g01)), baseURL); expected.hash = encodeURIComponent(headingId!);
  await expect(actions.getByRole('textbox', { name: '本节链接', exact: true })).toHaveValue(expected.href);
  await expect(actions.getByRole('status')).toContainText('无法自动复制');
  await expect(actions.locator('.correction-preview')).toHaveCount(0);
  await actions.getByRole('button', { name: '查看纠错信息', exact: true }).click();
  await expect(actions.locator('.correction-preview')).toContainText(revisedChapter.sha256);
  const issue = new URL((await actions.getByRole('link', { name: /在 GitHub 上继续/ }).getAttribute('href'))!);
  expect(issue.origin + issue.pathname).toBe('https://github.com/HAIXIN-ZHANG/vibe-coding-then-what/issues/new');
  const publicLink = new URL('/vibe-coding-then-what' + chapterPath(g01), 'https://haixin-zhang.github.io');
  publicLink.hash = expected.hash;
  expect(issue.searchParams.get('body')).toContain(publicLink.href);
  expect(issue.searchParams.get('body')).not.toContain(expected.origin);
  expect(issue.searchParams.get('body')).toContain(revisedChapter.sha256);
  expect(issue.searchParams.get('body')).not.toContain('discard=private');
  expect(context.pages()).toHaveLength(1); expect(external).toEqual([]);
});

function tableGeometry(elements: Element[]) {
  return elements.map((element: Element) => {
    const bounds = element.getBoundingClientRect();
    return {
      left: bounds.left, right: bounds.right, viewport: window.innerWidth,
      clientWidth: element.clientWidth, scrollWidth: element.scrollWidth, scrollLeft: element.scrollLeft,
      overflowX: window.getComputedStyle(element).overflowX,
    };
  });
}

async function attachGeometry(testInfo: TestInfo, name: string, geometry: unknown) {
  await mkdir(testInfo.outputDir, { recursive: true });
  const file = testInfo.outputPath(`${name}.json`);
  await writeFile(file, JSON.stringify(geometry, null, 2));
  await testInfo.attach(name, { path: file, contentType: 'application/json' });
}

test('narrow keyboard navigation bounds real tables and preserves local code overflow', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(at(chapterPath(g01)));
  const skip = page.getByRole('link', { name: '跳到正文', exact: true });
  await skip.focus(); await expect(skip).toBeInViewport();
  expect(await skip.evaluate(element => window.getComputedStyle(element).outlineStyle)).not.toBe('none');
  await skip.press('Enter'); await expect(page.locator('main')).toBeFocused();
  const summary = page.locator('.reader-dock').getByRole('button', { name: '目录', exact: true });
  await summary.focus();
  await summary.press('Enter');
  const sheet = page.getByRole('dialog', { name: '目录', exact: true });
  await expect(sheet).toBeVisible();
  await expect(sheet.getByRole('button', { name: '完成' })).toBeFocused();
  await page.keyboard.press('Tab');
  const outline = sheet.getByRole('navigation', { name: '本章目录', exact: true });
  await expect(outline.getByRole('link').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(summary).toBeFocused();
  await expect(sheet).toHaveCount(0);
  const code = page.locator('article pre').first();
  await code.focus(); await expect(code).toBeFocused();
  const table = page.locator('article figure.reading-comparison__root [role="region"]').first();
  await table.focus(); await expect(table).toBeFocused();
  expect(await page.locator('article pre').evaluateAll(elements => elements.some(element => element.scrollWidth > element.clientWidth))).toBe(true);
  const geometry = await page.locator('article figure.reading-comparison__root [role="region"]').evaluateAll(tableGeometry);
  expect(geometry.length).toBeGreaterThan(0);
  for (const region of geometry) {
    expect(region.clientWidth).toBeGreaterThan(0);
    expect(region.left).toBeGreaterThanOrEqual(-1);
    expect(region.right).toBeLessThanOrEqual(region.viewport + 1);
    expect(region.overflowX).toMatch(/^(auto|scroll)$/);
  }
  await attachGeometry(testInfo, 'real-content-table-geometry', geometry);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('narrow-reader.png') });
});

test('bounded long inline-code fixture scrolls within the actual rendered table', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(at(chapterPath(g01)));
  const region = page.locator('article figure.reading-comparison__root [role="region"]').first();
  await expect(region.locator('table')).toBeVisible();
  const before = await region.evaluate(element => ({ clientWidth: element.clientWidth, scrollWidth: element.scrollWidth }));
  // Test-only content, using the existing table and its real inline-code styling; no width/CSS override.
  const fixtureText = 'RV03_LONG_TABLE_VALUE_'.repeat(32);
  await region.evaluate((element, text) => {
    const cell = element.querySelector('tbody td');
    if (!cell) throw new Error('Approved rendered table cell is missing');
    const code = document.createElement('code'); code.textContent = text;
    cell.replaceChildren(code);
    element.dataset.e2eFixture = 'rv03-bounded-long-inline-code';
    element.scrollLeft = 0;
  }, fixtureText);
  await expect.poll(() => region.evaluate(element => element.scrollWidth - element.clientWidth)).toBeGreaterThan(0);
  await region.focus(); await expect(region).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => region.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
  const [after] = await region.evaluateAll(tableGeometry);
  expect(after.overflowX).toMatch(/^(auto|scroll)$/);
  expect(after.left).toBeGreaterThanOrEqual(-1);
  expect(after.right).toBeLessThanOrEqual(after.viewport + 1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  await attachGeometry(testInfo, 'bounded-long-table-geometry', {
    fixture: 'rv03-bounded-long-inline-code', characters: fixtureText.length, before, after,
  });
  await page.screenshot({ path: testInfo.outputPath('long-table-fixture.png') });
});

// These bounded fixtures exercise production recipes without publishing a fixture route.
test('V2 twelve appearance/accent combinations render readable controls without recoloring neutral or warning roles', async ({ page }, testInfo) => {
  await page.goto(at('/read/'));
  // Confirm the real React preference handler before inserting QA nodes into its managed tree.
  await page.locator('.appearance-trigger').click();
  const initialDark = page.getByRole('radio', { name: getMessages('en').nightTheme, exact: true });
  await initialDark.check();
  await expect(page.locator('html')).toHaveAttribute('data-theme-preference', 'dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await initialDark.press('Escape');
  await page.evaluate(({ buttonClass, noticeClass }) => {
    const fixture = document.createElement('div'); fixture.id = 'v2-palette-fixture';
    const button = document.createElement('button'); button.className = buttonClass; button.textContent = 'QA primary action';
    const notice = document.createElement('aside'); notice.className = noticeClass; notice.textContent = 'QA warning meaning';
    const link = document.createElement('a'); link.className = 'text-link'; link.href = '#contents-title'; link.textContent = 'QA text link';
    fixture.append(button, notice, link); document.querySelector('main')!.append(fixture);
  }, { buttonClass: 'action action--visual_primary', noticeClass: 'reading-callout__root reading-callout__root--tone_caution' });
  const colors = accentOptions;
  const measurements = [], neutral = new Map(), warning = new Map(), accentRoles = new Map();
  const trigger = page.locator('.appearance-trigger'), panel = page.locator('.appearance-panel');
  function contrast(first: string, second: string) {
    const luminance = (value: string) => value.match(/[\d.]+/g)!.slice(0, 3).map(Number).map(v => v / 255)
      .map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
      .reduce((sum, value, i) => sum + value * [0.2126, 0.7152, 0.0722][i], 0);
    const a = luminance(first), b = luminance(second); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  }
  for (const [label, mode] of [[getMessages('en').dayTheme, 'light'], [getMessages('en').nightTheme, 'dark']]) for (const accent of colors) {
    await trigger.click();
    await page.getByRole('radio', { name: label, exact: true }).check();
    await page.locator(`[data-accent-option="${accent}"]`).click();
    await expect(panel).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-accent', accent);
    await expect(page.locator('html')).toHaveAttribute('data-theme', mode);
    await page.screenshot({ path: testInfo.outputPath(`appearance-${mode}-${accent}.png`) });
    await page.getByRole('radio', { name: getMessages('en').accentNames[accent], exact: true }).press('Escape');
    const fixtureButton = page.locator('#v2-palette-fixture button');
    await fixtureButton.focus();
    const read = () => page.evaluate(() => {
      const style = (selector: string) => window.getComputedStyle(document.querySelector(selector)!);
      const canvas = style('html'), body = style('body'), button = style('#v2-palette-fixture button');
      const link = style('#v2-palette-fixture .text-link'), notice = style('#v2-palette-fixture aside');
      return { canvas: canvas.backgroundColor, text: body.color, link: link.color, buttonText: button.color,
        button: button.backgroundColor, border: button.borderTopColor, outline: button.outlineColor, outlineStyle: button.outlineStyle,
        warning: [notice.color, notice.backgroundColor] };
    });
    const normal = await read();
    if (!accentRoles.has(mode)) accentRoles.set(mode, new Set());
    accentRoles.get(mode).add(normal.link);
    await fixtureButton.hover(); const hover = await read();
    expect(contrast(normal.text, normal.canvas)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(normal.link, normal.canvas)).toBeGreaterThanOrEqual(4.5);
    for (const state of [normal, hover]) {
      expect(contrast(state.buttonText, state.button)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(state.border, state.button)).toBeGreaterThanOrEqual(3);
      expect(contrast(state.border, state.canvas)).toBeGreaterThanOrEqual(3);
    }
    expect(normal.outlineStyle).not.toBe('none');
    expect(contrast(normal.outline, normal.canvas)).toBeGreaterThanOrEqual(3);
    if (neutral.has(mode)) expect(normal.canvas).toBe(neutral.get(mode)); else neutral.set(mode, normal.canvas);
    if (warning.has(mode)) expect(normal.warning).toEqual(warning.get(mode)); else warning.set(mode, normal.warning);
    await fixtureButton.evaluate((element: HTMLButtonElement) => { element.disabled = true; });
    expect(await fixtureButton.isDisabled()).toBe(true);
    await fixtureButton.evaluate((element: HTMLButtonElement) => { element.disabled = false; });
    measurements.push({ mode, accent, normal, hover });
  }
  for (const [mode, roles] of accentRoles) expect(roles.size, `${mode}: selecting each named accent must change its visible accent role`).toBe(colors.length);
  await attachGeometry(testInfo, 'appearance-computed-colors', measurements);
});

test('V2 native groups remain open, wrap readable names and preserve focus across actual viewport changes', async ({ page }, testInfo) => {
  for (const { locale, width } of [{locale:'en',width:1440},{locale:'zh',width:390},{locale:'en',width:320},{locale:'zh',width:320}] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(at(locale === 'en' ? '/read/' : '/zh/read/'));
    const m = getMessages(locale), trigger = page.locator('.appearance-trigger:visible'), panel = page.locator('.appearance-panel:popover-open');
    await trigger.click();
    const group = page.getByRole('group', { name: m.accentColor, exact: true });
    await expect(group.getByRole('radio')).toHaveCount(6);
    const blue = group.getByRole('radio', { name: m.accentNames.blue, exact: true });
    await blue.focus(); await blue.press('ArrowRight');
    await expect(group.getByRole('radio', { name: m.accentNames.green, exact: true })).toBeChecked();
    await expect(panel).toBeVisible();
    const light = page.getByRole('radio', { name: m.dayTheme, exact: true });
    await light.focus(); await light.press('Space');
    await expect(panel).toBeVisible(); await expect(light).toBeFocused();
    const geometry = await panel.locator('.accent-option').evaluateAll(elements => elements.map(element => {
      const swatch = element.querySelector('.accent-swatch')!.getBoundingClientRect();
      const name = element.lastElementChild, bounds = name!.getBoundingClientRect(), range = document.createRange();
      range.selectNodeContents(name!);
      return { target: { width: swatch.width, height: swatch.height }, nameWidth: bounds.width,
        textWidth: Math.max(...[...range.getClientRects()].map(rect => rect.width)), lines: range.getClientRects().length };
    }));
    for (const entry of geometry) { expect(entry.target.width).toBeGreaterThanOrEqual(44); expect(entry.target.height).toBeGreaterThanOrEqual(44); expect(entry.textWidth).toBeLessThanOrEqual(entry.nameWidth); }
    await page.screenshot({ path: testInfo.outputPath(`appearance-${locale}-${width}.png`) });
    await light.press('Escape'); await expect(trigger).toBeFocused(); await expect(panel).not.toBeVisible();
    await trigger.click();
    // Deliberate outside focus must survive native light-dismiss.
    const outside = page.locator('.available-chapters a').first();
    await outside.evaluate(element => element.addEventListener('click', event => event.preventDefault(), { once: true }));
    await outside.click(); await expect(outside).toBeFocused();
    await expect(panel).not.toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await page.goto(at('/read/')); await page.locator('.appearance-trigger:visible').click();
  await page.locator('.appearance-panel:popover-open').evaluate((panel: HTMLElement) => {
    const samples = [panel, ...panel.querySelectorAll<HTMLElement>('*')].map(element => {
      const style = window.getComputedStyle(element);
      return { element, size: parseFloat(style.fontSize), line: parseFloat(style.lineHeight) };
    });
    for (const { element, size, line } of samples) {
      element.style.fontSize = `${size * 2}px`;
      if (Number.isFinite(line)) element.style.lineHeight = `${line * 2}px`;
    }
  });
  for (const label of await page.locator('.accent-option').all()) {
    const input = label.locator('input'); await input.focus(); await input.press('Space');
    await expect(input).toBeChecked();
    expect(await label.locator(':scope > span').last().evaluate(element => {
      return element.scrollWidth <= element.clientWidth && element.scrollHeight <= element.clientHeight;
    })).toBe(true);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.screenshot({ path: testInfo.outputPath('appearance-320-enlarged.png') });
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  const selected = page.locator('.accent-option:has(input:checked)');
  await selected.locator('input').focus();
  await expect(selected.locator('.accent-check')).toBeVisible();
  expect(await selected.locator('.accent-swatch').evaluate(e => window.getComputedStyle(e).outlineStyle)).toBe('solid');
  await page.screenshot({ path: testInfo.outputPath('appearance-forced-colors.png') });
});

test('V2 accent bootstrap, refresh, OS, cross-tab and quota failures preserve independent preferences', async ({ page, context }) => {
  await page.addInitScript(() => {
    if (!window.sessionStorage.getItem('qa-seeded')) {
      window.localStorage.setItem('btf.theme', 'system'); window.localStorage.setItem('btf.accent', 'purple'); window.sessionStorage.setItem('qa-seeded', 'true');
    }
    new window.MutationObserver(() => {
      const root = document.documentElement;
      if (!window.__qaFirstAppearance && root?.dataset.accent && root.dataset.theme) {
        window.__qaFirstAppearance = { accent: root.dataset.accent, mode: root.dataset.theme, beforeBody: !document.body };
      }
    }).observe(document, { subtree: true, attributes: true, childList: true });
  });
  await page.emulateMedia({ colorScheme: 'dark' }); await page.goto(at('/zh/read/'));
  expect(await page.evaluate(() => window.__qaFirstAppearance)).toEqual({ accent: 'purple', mode: 'dark', beforeBody: true });
  await page.emulateMedia({ colorScheme: 'light' }); await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('html')).toHaveAttribute('data-accent', 'purple');
  await page.evaluate(() => window.__btfTheme!.setPreference('dark'));
  await page.emulateMedia({ colorScheme: 'light' }); await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const other = await context.newPage();
  await other.goto(at('/'));
  await other.evaluate(() => { window.localStorage.setItem('btf.accent', 'rose'); });
  await expect(page.locator('html')).toHaveAttribute('data-accent', 'rose');
  await other.evaluate(() => { window.sessionStorage.setItem('btf.accent', 'blue'); });
  await expect(page.locator('html')).toHaveAttribute('data-accent', 'rose');
  await page.reload(); await expect(page.locator('html')).toHaveAttribute('data-accent', 'rose');
  await other.evaluate(() => { window.localStorage.setItem('btf.accent', 'not-a-color'); });
  await expect(page.locator('html')).toHaveAttribute('data-accent', 'blue');
  await other.evaluate(() => window.localStorage.clear());
  await expect(page.locator('html')).toHaveAttribute('data-theme-preference', 'system');
  await other.close();
  await page.evaluate(() => {
    window.Storage.prototype.setItem = () => { throw new window.DOMException('QA quota', 'QuotaExceededError'); };
    window.__btfTheme!.setAccent('orange');
  });
  await expect(page.locator('html')).toHaveAttribute('data-accent', 'orange');
  await expect(page.locator('html')).toHaveAttribute('data-theme-preference', 'system');
});

for (const javaScriptEnabled of [true, false]) test(`reviewed source identity and legacy section links work with JavaScript ${javaScriptEnabled ? 'on' : 'off'}`, async ({ browser, baseURL }, testInfo) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  const revisedOpening = localEntries.find(entry => entry.id === opening.id)!;
  const legacyId = '关于本书的-ai-协作', canonicalId = '我为什么想写这本书';
  const observations = [];
  if (javaScriptEnabled) await page.addInitScript(() => {
    // Control the production resize-listener ordering without replacing native hash navigation.
    const add = window.addEventListener.bind(window), remove = window.removeEventListener.bind(window), wrapped = new Map<EventListenerOrEventListenerObject, EventListener>();
    window.__holdFragmentResize = false; window.__fragmentResizeQueue = [];
    window.addEventListener = (type: string, listener: EventListenerOrEventListenerObject | null, options?: boolean | AddEventListenerOptions) => {
      if (!listener) return;
      if (type !== 'resize' || typeof listener !== 'function') return add(type, listener, options);
      const callback: EventListener = event => { if (window.__holdFragmentResize) window.__fragmentResizeQueue.push(() => listener(event)); else listener(event); };
      wrapped.set(listener, callback); return add(type, callback, options);
    };
    window.removeEventListener = (type: string, listener: EventListenerOrEventListenerObject | null, options?: boolean | EventListenerOptions) => {
      if (listener) remove(type, wrapped.get(listener) ?? listener, options);
    };
    const scroll = window.Element.prototype.scrollIntoView;
    window.__fragmentScrollCalls = 0;
    window.Element.prototype.scrollIntoView = function (...args) { window.__fragmentScrollCalls++; return scroll.apply(this, args); };
  });
  async function fragmentGeometry(id: string) {
    return page.evaluate(({ id, canonicalId }) => {
      const target = window.document.getElementById(id), heading = window.document.getElementById(canonicalId);
      const dock = window.document.querySelector('.reader-dock'), header = window.document.querySelector('.reader-header');
      const stickyHeader = window.getComputedStyle(header!).position === 'sticky' ? header!.getBoundingClientRect().bottom : 0;
      return { width: window.innerWidth, target: id, focus: window.document.activeElement!.id,
        headingTop: heading!.getBoundingClientRect().top, headingBottom: heading!.getBoundingClientRect().bottom,
        readableBottom: dock && getComputedStyle(dock).position === 'fixed' ? dock.getBoundingClientRect().top : window.innerHeight,
        stickyHeader, scrollMargin: window.getComputedStyle(target!).scrollMarginTop,
        overflow: window.document.documentElement.scrollWidth > window.innerWidth };
    }, { id, canonicalId });
  }
  async function assertFragmentLanding(id: string) {
    // Observe the measured-layout repair, never accept a frame with an obscured heading.
    await expect.poll(async () => {
      const geometry = await fragmentGeometry(id);
      return geometry.focus === id && geometry.headingTop >= geometry.stickyHeader && geometry.headingBottom <= geometry.readableBottom && !geometry.overflow;
    }, { message: `Focused fragment ${id} must clear the actual sticky surfaces` }).toBe(true);
    const geometry = await fragmentGeometry(id);
    expect(geometry.headingTop).toBeGreaterThanOrEqual(geometry.stickyHeader);
    return geometry;
  }
  try {
    await page.goto(at(chapterPath({ ...opening, archived: true })));
    await expect(page.locator('article')).toHaveAttribute('data-source-sha256', opening.sha256);
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      for (const id of [legacyId, canonicalId]) {
        await page.goto(`${at(chapterPath(opening))}#${encodeURIComponent(id)}`);
        const target = page.locator(`[id="${id}"]`);
        await expect(target).toBeFocused();
        await expect(page.locator('article')).toHaveAttribute('data-source-sha256', revisedOpening.sha256);
        await expect(page.locator('.reading-attribution')).toHaveCount(0);
        await expect(page.locator('.site-footer')).toBeHidden();
        for (const name of await page.locator('.book-info-name').all()) await expect(name).toHaveText('缸子太子与世界');
        await expect(page.locator('article')).toContainText('作者：缸子太子与世界');
        await expect(page.locator('article')).toContainText('这本书从资料整理、正文起草到反复修改，都有 AI 的帮助。');
        await expect(page.locator('article')).not.toContainText('创作方式：AI 全程辅助创作');
        const geometry = await assertFragmentLanding(id);
        observations.push(geometry);
        if (id === legacyId) {
          await page.screenshot({ path: testInfo.outputPath(`intake-${width}-legacy-direct.png`) });
          await expect(target).toHaveAttribute('role', 'group');
          await expect(target).toHaveAccessibleName('我为什么想写这本书');
          await page.keyboard.press('Tab');
          await expect(target.locator('.heading-link')).toBeFocused();
          await page.keyboard.press('Enter');
          await expect(page.locator(`[id="${canonicalId}"]`)).toBeFocused();
          expect(decodeURIComponent(new URL(page.url()).hash.slice(1))).toBe(canonicalId);
        }
        await page.screenshot({ path: testInfo.outputPath(`intake-${width}-${id === legacyId ? 'legacy-keyboard' : 'canonical'}.png`) });
      }
    }
    if (javaScriptEnabled) {
      for (const width of [390, 320]) {
        await page.setViewportSize({ width: 1440, height: 844 });
        await page.goto(`${at(chapterPath(opening))}#${encodeURIComponent(canonicalId)}`);
        await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
        await expect(page.locator('[data-wide-contents-trigger]')).toBeVisible();
        await assertFragmentLanding(canonicalId);
        await page.evaluate(() => { window.__holdFragmentResize = true; });
        await page.setViewportSize({ width, height: 844 });
        await page.goto(`${at(chapterPath(opening))}#${encodeURIComponent(legacyId)}`);
        const beforeRelease = await fragmentGeometry(legacyId);
        await page.evaluate(() => {
          window.__holdFragmentResize = false;
          window.__fragmentResizeQueue.splice(0).forEach(run => run());
        });
        await expect(page.locator('.reader-dock .reader-contents .reader-dock-action')).toBeVisible();
        observations.push({ controlledResize: width, beforeRelease, afterRelease: await assertFragmentLanding(legacyId) });
        await page.screenshot({ path: testInfo.outputPath(`fragment-controlled-${width}.png`) });
        await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
        await expect(page.locator(`[id="${canonicalId}"]`)).toBeFocused();
        await assertFragmentLanding(canonicalId);
      }
      // A settled fragment does not keep owning the viewport after deliberate reading scroll.
      const position = await page.evaluate(() => window.scrollY);
      await page.mouse.move(180, 500); await page.mouse.wheel(0, 200);
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(position);
      await page.evaluate(() => { window.__fragmentScrollCalls = 0; });
      await page.setViewportSize({ width: 390, height: 844 });
      await expect(page.locator('.reader-dock .reader-contents .reader-dock-action')).toBeVisible();
      await page.evaluate(() => new Promise<number>(resolve => new window.ResizeObserver((_, observer) => { observer.disconnect(); window.requestAnimationFrame(resolve); }).observe(window.document.querySelector('.reader-header')!)));
      expect(await page.evaluate(() => window.__fragmentScrollCalls)).toBe(0);
    }
    const response = await page.request.get(`${at('/search-index/zh.json')}`);
    const index: SearchIndex = await response.json();
    expect(index.entries).toHaveLength(222);
    expect(index.entries.some(entry => entry.headingId === legacyId)).toBe(false);
    for (const entry of localEntries) {
      expect(index.entries.filter(item => item.chapterId === entry.id).every(item => item.sourceHash === entry.sha256)).toBe(true);
    }
    for (const locale of ['en', 'zh'] as const) {
      const messages = getMessages(locale);
      await page.goto(`${at(locale === 'en' ? '/' : '/zh/')}`);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', messages.description);
      await expect(page.locator('h1')).toHaveText(messages.title);
    }
    await attachGeometry(testInfo, 'source-intake-fragments', observations);
    expect(errors).toEqual([]);
  } finally { await context.close(); }
});

test('desktop disclosures preserve a centered reading column and direct section navigation', async ({ page }, testInfo) => {
  await page.goto(at(chapterPath(g01)));
  const navigation = page.locator('.reader-wide-contents');
  const summary = page.locator('[data-wide-contents-trigger]');
  const article = page.locator('.chapter-prose');
  const before = await article.boundingBox();
  expect(before?.width).toBe(640);
  await summary.press('Enter');
  await expect(navigation.getByRole('link', { name: g01.title, exact: true })).toHaveAttribute('aria-current', 'page');
  const open = await article.boundingBox();
  expect(open?.width).toBe(before?.width);
  expect(open?.y).toBe(before?.y);
  expect(open?.x).toBeGreaterThanOrEqual(300);
  await page.keyboard.press('Escape');
  await expect(summary).toBeFocused();
  const index: SearchIndex = await (await page.request.get(at('/search-index/zh.json'))).json();
  const entry = index.entries.find(entry => entry.chapterId === g01.id && entry.headingTitle.startsWith('时间'));
  assert.ok(entry);
  await page.goto(at(entry.href));
  const target = page.locator(`[id="${entry.headingId}"]`);
  await expect(target).toBeFocused();
  const geometry = await target.evaluate(element => ({
    top: element.getBoundingClientRect().top,
    tools: window.document.querySelector('.reading-tools')!.getBoundingClientRect().bottom,
  }));
  expect(geometry.top).toBeGreaterThanOrEqual(geometry.tools);
  await attachGeometry(testInfo, 'desktop-reader-fragment', geometry);
});

test('chapter navigation remains usable with invalid legacy or denied storage', async ({ page }) => {
  await page.goto(at(chapterPath(g01)));
  const raw = '{"mode":"hidden","width":"100vw"}';
  await page.evaluate(value => window.localStorage.setItem('btf.readerNavigation', value), raw);
  await page.reload();
  const summary = page.locator('[data-wide-contents-trigger]');
  await summary.press('Enter');
  await expect(page.locator('.reader-wide-contents').getByRole('navigation', { name: '全书导航', exact: true })).toBeVisible();
  expect(await page.evaluate(() => window.localStorage.getItem('btf.readerNavigation'))).toBe(raw);
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new Error('QA denied'); } }));
  await page.reload();
  await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
  await summary.press('Enter');
  await page.locator('.reader-wide-contents').getByRole('link', { name: browserChapter.title, exact: true }).press('Enter');
  await expect(page.locator('article h1')).toHaveText(browserChapter.title);
});

test('V4 nearby navigation closes without scrolling, coordinates overlays and reconciles breakpoint focus', async ({ page }) => {
  for (const width of [768, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(at(chapterPath(g01)));
    const controls = page.locator('.reader-dock');
    const contents = controls.locator('.reader-contents .reader-dock-action');
    await contents.press('Enter');
    const outline = page.getByRole('navigation', { name: '本章目录', exact: true });
    const section = outline.getByRole('link', { name: '时间：先发生什么，用户要等到哪里？', exact: true });
    const id = decodeURIComponent((await section.getAttribute('href'))!.slice(1));
    const heading = page.locator(`[id="${id}"]`);
    await section.click();
    await expect(heading).toBeFocused();
    const before = await page.evaluate(() => scrollY);
    await contents.press('Enter');
    const chapters = page.getByRole('navigation', { name: '全书导航', exact: true });
    await expect(chapters).toBeVisible();
    expect(await page.evaluate(() => scrollY)).toBe(before);
    await page.keyboard.press('Escape');
    await expect(contents).toBeFocused();
    expect(await page.evaluate(() => scrollY)).toBe(before);

    await contents.press('Enter');
    await page.keyboard.press('Control+k');
    const search = page.getByRole('dialog', { name: '搜索章节', exact: true });
    await expect(search).toBeVisible();
    await expect(chapters).not.toBeVisible();
    await page.keyboard.press('Escape');
    await expect(search).toHaveCount(0);
    await contents.focus();
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(page.locator('[data-wide-contents-trigger]')).toBeFocused();
    await page.setViewportSize({ width, height: 844 });
    await expect(contents).toBeFocused();
    await expect(heading).toBeInViewport({ ratio: 1 });
    await expect.poll(() => heading.evaluate(element => {
      const top = document.querySelector('.reader-header')!.getBoundingClientRect().bottom;
      const dock = document.querySelector('.reader-dock')!;
      const bottom = getComputedStyle(dock).position === 'fixed' ? dock.getBoundingClientRect().top : innerHeight;
      const box = element.getBoundingClientRect();
      return box.top >= top && box.bottom <= bottom;
    })).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.getByRole('button', { name: '阅读语言', exact: true }).press('Enter');
    await page.getByRole('dialog', { name: '阅读语言', exact: true }).getByRole('link', { name: /英文全文/ }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  }
});

test('V4 real chapter remains readable across appearances, accents, widths and enlarged text', async ({ page }, testInfo) => {
  const g01 = localEntries.find(entry => entry.id === 'G01')!;
  const measurements = [];
  for (const [width, mode] of [[1440,'light'],[900,'dark'],[768,'light'],[390,'dark'],[320,'light']] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(at(chapterPath(g01)));
    await page.evaluate(({ mode }) => { window.__btfTheme!.setPreference(mode); window.__btfTheme!.setAccent(mode === 'light' ? 'blue' : 'purple'); }, { mode });
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', mode);
    await expect(page.locator('html')).toHaveAttribute('data-accent', mode === 'light' ? 'blue' : 'purple');
    await expect(page.locator('article h1')).toHaveText(g01.title);
    await expect(page.locator('article')).toHaveAttribute('data-source-sha256', g01.sha256);
    await expect(page.locator('.chapter-context')).toHaveText('中文 · 完整版');
    const contents = page.locator('.reader-contents .reader-dock-action');
    await contents.press('Enter');
    await expect(page.getByRole('navigation', { name: '全书导航', exact: true })).toContainText('第八部分');
    await page.keyboard.press('Escape');
    await expect(contents).toBeFocused();
    const geometry = await page.evaluate(() => {
      const article = window.document.querySelector('article'), header = window.document.querySelector('.site-header');
      return { width: window.innerWidth, article: article!.getBoundingClientRect().width,
        header: header!.getBoundingClientRect().height, overflow: window.document.documentElement.scrollWidth > window.innerWidth,
        firstParagraphTop: article!.querySelector(':scope > p')!.getBoundingClientRect().top };
    });
    expect(geometry.overflow).toBe(false); expect(geometry.article).toBeGreaterThan(0); expect(geometry.article).toBeLessThanOrEqual(geometry.width); measurements.push({ mode, ...geometry });
    if ([1440, 390, 320].includes(width)) await page.screenshot({ path: testInfo.outputPath(`reader-${width}-${mode}.png`) });
    for (const surface of await page.locator('article pre:visible, article [role="region"]:visible').all()) {
      await surface.scrollIntoViewIfNeeded(); await surface.focus();
      expect(await surface.evaluate(element => element.scrollWidth >= element.clientWidth)).toBe(true);
      expect(await page.evaluate(() => window.document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
  }
  await page.setViewportSize({ width: 320, height: 844 }); await page.goto(at(chapterPath(g01)));
  await page.evaluate(() => {
    const elements = [...window.document.querySelectorAll<HTMLElement>('.site-header, .site-header a, .site-header button, article, article h1, article h2, .reading-tools summary')];
    const styles = elements.map(element => ({ element, size: parseFloat(window.getComputedStyle(element).fontSize), line: parseFloat(window.getComputedStyle(element).lineHeight) }));
    for (const { element, size, line } of styles) { element.style.fontSize = `${size * 2}px`; if (Number.isFinite(line)) element.style.lineHeight = `${line * 2}px`; }
  });
  expect(await page.evaluate(() => window.document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const headerControls = await page.locator('.reader-header-title, .reader-dock .reader-dock-action').evaluateAll(elements => elements.map(element => {
    const { left, right, top, bottom } = element.getBoundingClientRect(); return { left, right, top, bottom };
  }));
  for (let i = 0; i < headerControls.length; i++) for (let j = i + 1; j < headerControls.length; j++) {
    const a = headerControls[i], b = headerControls[j];
    expect(Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1).toBe(false);
  }
  await page.screenshot({ path: testInfo.outputPath('reader-320-enlarged-entry.png') });
  await page.locator('.reader-contents .reader-dock-action').click();
  const link = page.locator('.reader-outline a').last(), id = decodeURIComponent((await link.getAttribute('href'))!.slice(1));
  await link.click(); const heading = page.locator(`[id="${id}"]`); await expect(heading).toBeFocused();
  expect(await heading.evaluate(element => element.getBoundingClientRect().top)).toBeGreaterThanOrEqual(await page.locator('.reader-header').evaluate(element => element.getBoundingClientRect().bottom));
  await page.screenshot({ path: testInfo.outputPath('reader-320-enlarged.png') });
  await attachGeometry(testInfo, 'reader-widths', measurements);
});

test('V4 static navigation retains real chapters and headings without JavaScript', { tag: '@smoke' }, async ({ browser, baseURL }) => {
  const [opening, g01, browserChapter] = localEntries;
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  try {
    await page.goto(`${at(chapterPath(opening))}`);
    await page.locator('.reader-contents summary').click();
    await page.locator('.reader-book-navigation').getByRole('link', { name: new RegExp(g01.title) }).click();
    await expect(page.locator('article h1')).toHaveText(g01.title);
    await page.locator('.reader-contents summary').click();
    const link = page.locator('.reader-outline a').last(), id = decodeURIComponent((await link.getAttribute('href'))!.slice(1));
    await link.click(); await expect(page.locator(`[id="${id}"]`)).toBeFocused();
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(page.getByRole('separator', { name: '调整章节栏宽度' })).not.toBeVisible();
    const details = page.locator('.reader-contents details');
    if (await details.getAttribute('open') === null) await details.locator('summary').click();
    await page.locator('#reader-book-navigation').getByRole('link', { name: new RegExp(browserChapter.title) }).click();
    await expect(page.locator('article')).toHaveAttribute('data-source-sha256', browserChapter.sha256);
    expect(await page.evaluate(() => window.document.documentElement.scrollWidth)).toBeLessThanOrEqual(1440);
  } finally { await context.close(); }
});


test('reader breakpoint focus does not override a deliberate click away from navigation', async ({ page }) => {
  await page.goto(at(chapterPath(g01)));
  const summary = page.locator('.reader-contents .reader-dock-action');
  await summary.focus(); await expect(summary).toBeFocused();
  const prose = page.locator('article h1');
  await prose.click();
  await expect(prose).toBeFocused();
  const route = page.url();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.reader-contents .reader-dock-action')).not.toBeFocused();
  await expect(prose).toBeFocused();
  await expect(page).toHaveURL(route);
  await expect(prose).toBeInViewport();
  expect(await page.locator('article h2').first().evaluate(heading => heading.getBoundingClientRect().top))
    .toBeGreaterThan(await page.locator('.reader-header').evaluate(header => header.getBoundingClientRect().bottom));
});


test('V4 home uses the local cover and real localized reading links across viewports and appearance', async ({ page }, testInfo) => {
  const observations = [];
  for (const locale of ['en', 'zh'] as const) for (const [width, mode] of [[1440,'light'],[390,'dark'],[320,'light']] as const) {
    const m = getMessages(locale);
    const contents = locale === 'en' ? '/read/' : '/zh/read/';
    await page.setViewportSize({ width, height: 1000 });
    await page.goto(at(locale === 'en' ? '/' : '/zh/'));
    await page.evaluate(mode => { window.__btfTheme!.setPreference(mode); window.__btfTheme!.setAccent(mode === 'light' ? 'green' : 'purple'); }, mode);
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', mode);
    await expect(page.locator('html')).toHaveAttribute('data-accent', mode === 'light' ? 'green' : 'purple');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText(m.title);
    await expect(page.locator('.v4-home-introduction > p').first()).toHaveText(m.description);
    const hero = page.locator('.v4-home-hero');
    await expect(hero.locator('.eyebrow')).toHaveCount(0);
    await expect(hero.locator('.v4-home-primary')).toHaveAttribute('href', at(chapterPath(opening, locale)));
    await expect(hero.locator('.v4-home-secondary').getByRole('link', { name: locale === 'en' ? 'Contents' : '目录 · 51 篇', exact: true }))
      .toHaveAttribute('href', at(contents));
    const shelf = page.locator('#books');
    await expect(shelf.getByRole('listitem')).toHaveCount(3);
    await expect(shelf.getByRole('link')).toHaveCount(2);
    await expect(shelf.locator('[aria-current="page"]')).toHaveAttribute('href', at(locale === 'en' ? '/' : '/zh/'));
    await expect(shelf.getByRole('link', { name: /Where Does the Saved Time Go|省下来的时间/ }))
      .toHaveAttribute('href', at(locale === 'en' ? '/books/everyday-life/' : '/zh/books/everyday-life/'));
    await expect(shelf.locator('.v4-shelf-unavailable a')).toHaveCount(0);
    if (locale === 'en') await expect(hero.locator('.v4-english-availability')).toContainText('the preface and Chapters 1–21');

    const cover = hero.locator('.v4-cover');
    await expect(cover).toBeVisible();
    await expect(cover).toHaveAttribute('aria-hidden', 'true');
    await expect(cover).toHaveAttribute('src', at(readerCovers.work[locale]));
    await expect(cover).toHaveAttribute('alt', '');
    const geometry = await cover.evaluate(async (element: HTMLImageElement) => {
      await element.decode();
      const bounds = element.getBoundingClientRect();
      const introduction = window.document.querySelector('.v4-home-introduction')!.getBoundingClientRect();
      return { sourceWidth: element.naturalWidth, sourceHeight: element.naturalHeight,
        aspectRatio: element.offsetWidth / element.offsetHeight,
        width: bounds.width, height: bounds.height, left: bounds.left, right: bounds.right,
        bottom: bounds.bottom, introductionTop: introduction.top, introductionLeft: introduction.left,
        overflow: window.document.documentElement.scrollWidth > window.innerWidth };
    });
    expect([geometry.sourceWidth, geometry.sourceHeight]).toEqual([740, 1050]);
    expect(geometry.aspectRatio).toBeCloseTo(740 / 1050, 2);
    expect(geometry.width).toBeGreaterThan(0);
    expect(geometry.height).toBeGreaterThan(geometry.width);
    expect(geometry.left).toBeGreaterThanOrEqual(0);
    expect(geometry.right).toBeLessThanOrEqual(width);
    expect(geometry.overflow).toBe(false);
    if (width < 900) expect(geometry.bottom).toBeLessThan(geometry.introductionTop);
    else expect(geometry.right).toBeLessThan(geometry.introductionLeft);
    await expect(shelf.locator('.v4-shelf-cover')).toHaveCount(3);
    for (const [book, artwork] of Object.entries(readerCovers)) {
      const thumbnail = shelf.locator(`img[data-book="${book}"]`);
      await expect(thumbnail).toHaveAttribute('src', at(artwork[locale]));
      await thumbnail.scrollIntoViewIfNeeded();
      const image = await thumbnail.evaluate(async (element: HTMLImageElement) => {
        await element.decode();
        const bounds = element.getBoundingClientRect();
        const title = element.nextElementSibling!.getBoundingClientRect();
        return { width: bounds.width, height: bounds.height, right: bounds.right, titleLeft: title.left };
      });
      expect(image.width / image.height).toBeCloseTo(740 / 1050, 2);
      expect(image.right).toBeLessThan(image.titleLeft);
    }
    observations.push({ locale, mode, viewport: width, ...geometry });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: testInfo.outputPath('home-' + locale + '-' + width + '-' + mode + '.png'), fullPage: true });

    await page.goto(at(bookCatalog.life.editions[locale].home));
    const companionCover = page.locator('.companion-cover img');
    await expect(companionCover).toHaveAttribute('src', at(readerCovers.life[locale]));
    await expect(companionCover).toHaveAttribute('alt', bookCatalog.life.editions[locale].title);
    const companionGeometry = await companionCover.evaluate(async (element: HTMLImageElement) => {
      await element.decode();
      const image = element.getBoundingClientRect();
      const hero = element.closest('header')!.getBoundingClientRect();
      return { ratio: image.width / image.height, left: image.left, right: image.right, bottom: image.bottom,
        heroLeft: hero.left, heroRight: hero.right, heroBottom: hero.bottom };
    });
    expect(companionGeometry.ratio).toBeCloseTo(740 / 1050, 2);
    expect(companionGeometry.left).toBeGreaterThanOrEqual(companionGeometry.heroLeft);
    expect(companionGeometry.right).toBeLessThanOrEqual(companionGeometry.heroRight);
    expect(companionGeometry.bottom).toBeLessThanOrEqual(companionGeometry.heroBottom);
    observations.push({ locale, mode, viewport: width, companion: companionGeometry });
    await page.screenshot({ path: testInfo.outputPath('companion-' + locale + '-' + width + '-' + mode + '.png') });
  }
  await attachGeometry(testInfo, 'home-assets-geometry', observations);
});

test('V4 home keyboard navigation, real search, language switch and enlarged text preserve usable links', async ({ page }, testInfo) => {
  const { localEnglishPairs } = await import('../../site/content/local-english-pairs.ts');
  const { searchEntries } = await import('../../site/content/search.ts');
  for (const locale of ['en', 'zh'] as const) {
    const m = getMessages(locale), home = at(locale === 'en' ? '/' : '/zh/');
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(home);
    const contents = page.locator('.v4-home-secondary').getByRole('link', { name: locale === 'en' ? 'Contents' : '目录 · 51 篇', exact: true });
    await contents.focus();
    await expect(contents).toBeFocused();
    await contents.press('Enter');
    await expect(page).toHaveURL(new URL(at(locale === 'en' ? '/read/' : '/zh/read/'), page.url()).href);
    await expect(page.locator('.available-chapters a')).toHaveCount(readableEdition(locale).length);
    await page.goBack();
    const first = page.locator('.v4-home-primary');
    await expect(first).toHaveAccessibleName(locale === 'en' ? m.startReading : '开始阅读');
    await first.focus();
    await first.press('Enter');
    await expect(page).toHaveURL(new URL(at(chapterPath(opening, locale)), page.url()).href);
    await expect(page.locator('main article')).toHaveAttribute('data-chapter-id', opening.id);
    const prefaceSha = locale === 'en' ? localEnglishPairs.find(pair => pair.id === opening.id)!.sha256 : localEntries[0].sha256;
    await expect(page.locator('main article')).toHaveAttribute('data-source-sha256', prefaceSha);
    await page.goto(home);
    const search = page.getByRole('button', { name: locale === 'en' ? 'Search chapters' : '搜索章节', exact: true });
    await search.click();
    const dialog = page.getByRole('dialog');
    const term = locale === 'en' ? 'enrolment' : '报名';
    const index: SearchIndex = await (await page.request.get(at('/search-index/' + locale + '.json'))).json();
    const expected = searchEntries(index, term, locale).map(result => at(result.href));
    expect(expected).toHaveLength(locale === 'en' ? 60 : 115);
    await dialog.getByRole('searchbox').fill(term);
    const results = dialog.locator('.search-results a');
    await expect(results).toHaveCount(expected.length);
    expect(await results.evaluateAll(items => items.map(item => item.getAttribute('href')))).toEqual(expected);
    if (locale === 'en') await expect(dialog).toContainText('English');
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
    await expect(search).toBeFocused();
    await page.setViewportSize({ width: 320, height: 844 });
    const switchLink = page.locator('.v4-home-bar').getByRole('link', { name: m.switchLabel, exact: true });
    const targetLocale = locale === 'en' ? 'zh' : 'en', targetMessages = getMessages(targetLocale);
    await expect(switchLink).toBeInViewport();
    await expect(switchLink).toHaveAttribute('hreflang', targetLocale);
    await switchLink.focus();
    await expect(switchLink).toBeFocused();
    await switchLink.press('Enter');
    await expect(page).toHaveURL(new URL(at(targetLocale === 'zh' ? '/zh/' : '/'), page.url()).href);
    await expect(page.locator('html')).toHaveAttribute('lang', targetMessages.lang);
    await expect(page.locator('#book-title')).toBeVisible();
    await expect(page.locator('#book-title')).toHaveText(targetMessages.title);
  }
  await page.goto(at('/zh/'));
  await page.evaluate(() => {
    const elements = [...window.document.querySelectorAll<HTMLElement>(
      '.v4-home-bar a, .v4-home-bar button, .v4-home-introduction h1, .v4-home-introduction p, .v4-home-reading a, .v4-home-shelf strong, .v4-home-shelf small')];
    const sizes = elements.map(element => ({ element, size: parseFloat(window.getComputedStyle(element).fontSize), line: parseFloat(window.getComputedStyle(element).lineHeight) }));
    for (const { element, size, line } of sizes) { element.style.fontSize = size * 2 + 'px'; if (Number.isFinite(line)) element.style.lineHeight = line * 2 + 'px'; }
  });
  expect(await page.evaluate(() => window.document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  for (const link of await page.locator('.v4-home-reading a, .v4-home-shelf a').all()) {
    await link.focus();
    await expect(link).toBeFocused();
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: testInfo.outputPath('home-320-enlarged.png'), fullPage: true });
});

test('V4 homepage keeps local cover, chapter links and native desktop disclosure available without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  try {
    for (const locale of ['en', 'zh'] as const) {
      const home = at(locale === 'en' ? '/' : '/zh/'), directory = at(locale === 'en' ? '/read/' : '/zh/read/');
      const companion = at(locale === 'en' ? '/books/everyday-life/' : '/zh/books/everyday-life/');
      const entries = readableEdition(locale);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(home);
      const shelf = page.locator('#books');
      await expect(shelf.locator('li')).toHaveCount(3);
      await expect(shelf.locator('a')).toHaveCount(2);
      await expect(shelf.locator('a[aria-current="page"]')).toHaveAttribute('href', home);
      await shelf.locator('a[href="' + companion + '"]').click();
      await expect(page).toHaveURL(new URL(companion, baseURL).href);
      await expect(page.locator('html')).toHaveAttribute('lang', getMessages(locale).lang);
      await page.goBack();
      await expect(shelf).toBeAttached();
      const cover = page.locator('.v4-home-hero img.v4-cover');
      await expect(cover).toBeVisible();
      await expect(cover).toHaveAttribute('src', at(readerCovers.work[locale]));
      expect(await cover.evaluate(async (element: HTMLImageElement) => { await element.decode(); return element.naturalWidth; })).toBe(740);
      await expect(page.locator('.v4-home-bar').getByRole('link', { name: getMessages(locale).switchLabel, exact: true })).toBeVisible();
      expect(await page.evaluate(() => window.document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.locator('.v4-home-primary').click();
      await expect(page.locator('main article')).toHaveAttribute('data-chapter-id', opening.id);
      const disclosure = page.locator('.reader-contents > details');
      const summary = disclosure.locator('summary');
      await expect(disclosure).not.toHaveAttribute('open', '');
      await summary.click();
      await expect(disclosure).toHaveAttribute('open', '');
      await expect(disclosure.locator('a').filter({ visible: true }).first()).toBeVisible();
      await summary.click();
      await expect(disclosure).not.toHaveAttribute('open', '');
      await page.goto(home);
      await page.locator('.v4-home-secondary a[href="' + directory + '"]').click();
      await expect(page.locator('.available-chapters a')).toHaveCount(entries.length);
      await page.locator('.available-chapters a').last().click();
      const last = entries.at(-1)!;
      await expect(page).toHaveURL(new URL(at(chapterPath(last, locale)), baseURL).href);
      if (locale === 'en') {
        await expect(page.locator('main article')).toHaveAttribute('data-chapter-overview', last.id);
        await expect(page.locator('main article').getByRole('link', { name: /Read the full chapter in Chinese/ }))
          .toHaveAttribute('href', at(chapterPath(last, 'zh')));
      } else {
        await expect(page.locator('main article')).toHaveAttribute('data-chapter-id', last.id);
        await expect(page.locator('main article')).toHaveAttribute('data-source-sha256', localEntries.find(entry => entry.id === last.id)!.sha256);
      }
    }
  } finally { await context.close(); }
});

test('exact chapter-title search keeps chapter and real H1 destinations distinct through mouse and keyboard navigation', async ({ page }, testInfo) => {
  const index: SearchIndex = await (await page.request.get(at('/search-index/zh.json'))).json();
  const h1 = index.entries.find(entry => entry.chapterId === browserChapter.id && entry.headingTitle === browserChapter.title);
  assert.ok(h1);
  const revisedBrowserChapter = localEntries.find(entry => entry.id === browserChapter.id)!;
  expect(h1.sourceHash).toBe(revisedBrowserChapter.sha256);
  const deep = index.entries.find(entry => entry.chapterId === browserChapter.id && entry.headingId !== h1.headingId);
  assert.ok(deep);
  const observations = [];
  for (const width of [1440, 390, 320]) for (const samePage of [false, true]) for (const kind of ['chapter', 'section']) for (const method of ['mouse', 'keyboard']) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(at(samePage ? deep.href : chapterPath(g01)));
    const dialog = await openSearch(page), input = dialog.getByRole('searchbox');
    await input.fill(width === 320 ? `  ${browserChapter.title.normalize('NFKC')}  ` : browserChapter.title);
    await expect(dialog.getByRole('status')).toHaveText('2 条匹配 · 中文完整版');
    await expect(dialog.locator('.search-results a')).toHaveCount(2);
    const chapterResult = dialog.locator('[data-search-kind="chapter"] a'), sectionResult = dialog.locator('[data-search-kind="section"] a');
    await expect(chapterResult).toHaveAttribute('href', at(chapterPath(browserChapter)));
    await expect(sectionResult).toHaveAttribute('href', at(h1.href));
    await expect(chapterResult.locator('span')).toHaveText('章节入口');
    await expect(sectionResult.locator('span')).toHaveText('小节');
    await expect(sectionResult.locator('mark')).toHaveCount(1);
    for (const result of [chapterResult, sectionResult]) await expect(result.locator('strong mark')).toHaveText(browserChapter.title);
    expect(await page.evaluate(() => window.document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    if (!samePage && kind === 'chapter' && method === 'mouse') await page.screenshot({ path: testInfo.outputPath(`exact-title-${width}.png`) });
    const target = kind === 'chapter' ? chapterResult : sectionResult;
    if (method === 'mouse') await target.click();
    else {
      await input.press('ArrowDown'); if (kind === 'section') await page.keyboard.press('ArrowDown');
      await expect(target).toBeFocused(); await page.keyboard.press('Enter');
    }
    await expect(page.getByRole('dialog')).not.toBeVisible();
    await expect(page).toHaveURL(new URL(at(kind === 'chapter' ? chapterPath(browserChapter) : h1.href), page.url()).href);
    const heading = page.locator(`article [id="${h1.headingId}"]`);
    await expect(heading).toBeFocused();
    await expect(page.locator('article')).toHaveAttribute('data-source-sha256', revisedBrowserChapter.sha256);
    await expect.poll(() => heading.evaluate(element => {
      const header = window.document.querySelector('.reader-header');
      return Boolean(header && element.getBoundingClientRect().top >= header.getBoundingClientRect().bottom);
    })).toBe(true);
    observations.push({ width, samePage, kind, method, url: page.url(), focus: await heading.getAttribute('id') });
  }
  // The input's direct Enter route uses the grouped chapter, with no fragment manufactured.
  await page.goto(at(chapterPath(g01))); const dialog = await openSearch(page);
  await dialog.getByRole('searchbox').fill(browserChapter.title); await expect(dialog.locator('.search-results a')).toHaveCount(2);
  await dialog.getByRole('searchbox').press('Enter');
  await expect(page).toHaveURL(new URL(at(chapterPath(browserChapter)), page.url()).href);
  await expect(page.locator('article h1')).toBeFocused();
  // A differently titled section still needs its chapter context above the heading.
  const sectionDialog = await openSearch(page);
  await sectionDialog.getByRole('searchbox').fill(deep.headingTitle);
  const distinctSection = sectionDialog.locator(`[data-search-kind="section"] a[href="${at(deep.href)}"]`);
  await expect(distinctSection.locator('span')).toHaveText(`小节 · ${browserChapter.title}`);
  await expect(distinctSection.locator('strong')).toHaveText(deep.headingTitle);
  await page.keyboard.press('Escape');
  await attachGeometry(testInfo, 'exact-title-navigation', observations);
});

test('a pending chapter result never takes focus back from a later search interaction', async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  let held = 0;
  await page.route('**/*', async route => {
    if (new URL(route.request().url()).pathname.includes('/zh/read/browser-foundations')) { held++; await gate; }
    await route.continue();
  });
  try {
    await page.goto(at(chapterPath(g01)));
    const dialog = await openSearch(page);
    await dialog.getByRole('searchbox').fill(browserChapter.title);
    await expect(dialog.locator('.search-results a')).toHaveCount(2);
    await dialog.locator('[data-search-kind="chapter"] a').click();
    await expect(dialog).not.toBeVisible();
    await expect.poll(() => held).toBeGreaterThan(0);
    await page.getByRole('button', { name: '搜索章节', exact: true }).click();
    await expect(dialog).toBeVisible(); await expect(dialog.getByRole('searchbox')).toBeFocused();
    release();
    await expect(page.locator('article')).toHaveAttribute('data-chapter-id', browserChapter.id);
    await expect(page).toHaveURL(new URL(at(chapterPath(browserChapter)), page.url()).href);
    await expect(dialog).toBeVisible(); await expect(dialog.getByRole('searchbox')).toBeFocused();
    await expect(page.locator('article h1')).not.toBeFocused();
    await page.keyboard.press('Escape'); await expect(dialog).not.toBeVisible();
  } finally { release(); }
});

test('V4 directory shows real localized reading rows across viewports and appearances', async ({ page }, testInfo) => {
  const { revisedEnglish, englishAvailability } = await import('../../site/content/english-edition.ts');
  const observations = [];
  for (const locale of ['en', 'zh'] as const) for (const [width, mode] of [[1440,'light'],[390,'dark'],[320,'light']] as const) {
    const m = getMessages(locale);
    await page.setViewportSize({ width, height: 950 });
    await page.emulateMedia({ colorScheme: mode });
    await page.goto(at(locale === 'en' ? '/read/' : '/zh/read/'));
    await expect(page).toHaveTitle(m.contents + ' | ' + m.title);
    await expect(page.locator('html')).toHaveAttribute('lang', m.lang);
    await expect(page.locator('html')).toHaveAttribute('data-theme', mode);
    await expect(page.locator('#contents-title')).toHaveText(locale === 'en' ? m.directory.title : '目录');
    await expect(page.locator('.reading-index > .availability-note')).toHaveText(m.availableNotice(chapterManifest.length));
    await expect(page.locator('#directory-available')).toHaveText(locale === 'en' ? 'In English' : m.directory.available);
    const entries = localEntries.filter(entry => locale === 'zh' || hasEnglishEdition(entry.id));
    const links = page.locator('.available-chapters a');
    await expect(links).toHaveCount(entries.length);
    for (const [index, chapter] of entries.entries()) {
      const link = links.nth(index);
      const title = locale === 'zh' ? chapter.title : revisedEnglish(chapter.id)?.title ?? m.chapterLabels[chapter.id] ?? chapter.title;
      await expect(link).toHaveAttribute('href', at(chapterPath(chapter, locale)));
      await expect(link).toHaveAttribute('hreflang', locale);
      await expect(link).toHaveAccessibleDescription(locale === 'en' ? 'English editions' : m.chineseEdition);
      if (locale === 'en') {
        const availability = englishAvailability(chapter.id);
        const language = link.locator('.directory-chapter-language');
        await expect(language).toHaveAttribute('data-english-availability', availability);
        await expect(language).toHaveAttribute('aria-label', englishStatus(chapter.id));
        await expect(language).toHaveText(availability === 'overview' ? 'Overview' : 'Full text');
        await expect(link).toHaveAccessibleName(title + ' ' + englishStatus(chapter.id));
      } else {
        await expect(link).toHaveAccessibleName(title);
        await expect(link.locator('.directory-chapter-language')).toHaveCount(0);
      }
      const benefit = page.locator('.available-chapters li').nth(index).locator('p');
      if (!chapter.localPreview && m.chapterBenefits[chapter.id]) await expect(benefit).toHaveText(m.chapterBenefits[chapter.id]);
      else await expect(benefit).toHaveCount(0);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    await expect(page.locator('.directory-chapters h3')).toHaveText(readingParts(entries, locale).map(part => part.title));
    if (locale === 'en') {
      await expect(page.locator('.reading-index')).toContainText('Available in English: the preface and Chapters 1–21.');
      const originals = page.locator('details.english-originals');
      const more = localEntries.filter(entry => !hasEnglishEdition(entry.id));
      await expect(originals.locator('summary')).toHaveText('More chapters in Chinese (' + more.length + ')');
      await expect(originals).not.toHaveAttribute('open', '');
      await originals.locator('summary').click();
      const originalLinks = originals.getByRole('link');
      await expect(originalLinks).toHaveCount(more.length);
      expect(await originalLinks.evaluateAll(links => links.map(link => link.getAttribute('href'))))
        .toEqual(more.map(entry => at(chapterPath(entry, 'zh'))));
      expect(await originalLinks.evaluateAll(links => links.every(link => link.getAttribute('hreflang') === 'zh'))).toBe(true);
      await originals.locator('summary').click();
      await expect(originals).not.toHaveAttribute('open', '');
      await expect(page.locator('.site-header .wordmark')).toHaveAttribute('href', at('/'));
    } else {
      await expect(page.getByRole('link', { name: '全书地图', exact: true })).toHaveAttribute('href', at('/zh/read/map/'));
      await expect(page.locator('.v4-home-bar .v4-home-brand')).toHaveAttribute('href', at('/zh/'));
    }
    const geometry = await page.locator('.reading-index').evaluate(element => {
      const rect = element.getBoundingClientRect(), style = window.getComputedStyle(element);
      return { left: rect.left, width: rect.width, color: style.color, background: window.getComputedStyle(window.document.body).backgroundColor,
        scrollWidth: window.document.documentElement.scrollWidth };
    });
    expect(geometry.scrollWidth).toBeLessThanOrEqual(width);
    observations.push({ locale, mode, ...geometry });
    await page.screenshot({ path: testInfo.outputPath('directory-' + locale + '-' + width + '-' + mode + '.png'), fullPage: true });
  }
  await attachGeometry(testInfo, 'directory-geometry', observations);
});

test('V4 directory keyboard links, locale changes, search, appearance and enlarged text remain usable', async ({ page }, testInfo) => {
  const { localEnglishPairs } = await import('../../site/content/local-english-pairs.ts');
  const { searchEntries } = await import('../../site/content/search.ts');
  for (const locale of ['en', 'zh'] as const) {
    const m = getMessages(locale), route = at(locale === 'en' ? '/read/' : '/zh/read/');
    await page.setViewportSize({ width: 1440, height: 950 });
    const entries = localEntries.filter(entry => locale === 'zh' || hasEnglishEdition(entry.id));
    // Full link coverage lives in the export check. Exercise keyboard navigation at
    // the start, middle and end so the interaction test stays bounded as the book grows.
    for (const index of new Set([0, Math.floor(entries.length / 2), entries.length - 1])) {
      const chapter = entries[index];
      await page.goto(route);
      const link = page.locator('.available-chapters a').nth(index);
      await link.focus(); await expect(link).toBeFocused(); await link.press('Enter');
      await expect(page).toHaveURL(new URL(at(chapterPath(chapter, locale)), page.url()).href);
      await expect(page.locator('html')).toHaveAttribute('lang', m.lang);
      const article = page.locator('main article');
      const source = locale === 'zh' ? chapter.sha256 : localEnglishPairs.find(pair => pair.id === chapter.id)?.sha256;
      if (source) {
        await expect(article).toHaveAttribute('data-chapter-id', chapter.id);
        await expect(article).toHaveAttribute('data-source-sha256', source);
      } else {
        await expect(article).toHaveAttribute('data-chapter-overview', chapter.id);
        await expect(article.getByRole('link', { name: /Read the full chapter in Chinese/ }))
          .toHaveAttribute('href', at(chapterPath(chapter, 'zh')));
      }
      for (const [rel, neighbor] of [['prev', entries[index - 1]], ['next', entries[index + 1]]] as const) {
        const pager = page.locator(`.chapter-pagination a[rel="${rel}"]`);
        if (neighbor) await expect(pager).toHaveAttribute('href', at(chapterPath(neighbor, locale)));
        else await expect(pager).toHaveCount(0);
      }
    }
    await page.goto(route);
    await page.getByRole('button', { name: locale === 'en' ? 'Search chapters' : '搜索章节', exact: true }).click();
    const dialog = page.getByRole('dialog'); await expect(dialog).toBeVisible();
    const term = locale === 'en' ? 'enrolment' : '报名';
    const index: SearchIndex = await (await page.request.get(at('/search-index/' + locale + '.json'))).json();
    const expected = searchEntries(index, term, locale).map(result => at(result.href));
    expect(expected).toHaveLength(locale === 'en' ? 60 : 115);
    await dialog.getByRole('searchbox').fill(term);
    const results = dialog.locator('.search-results a');
    await expect(results).toHaveCount(expected.length);
    expect(await results.evaluateAll(items => items.map(item => item.getAttribute('href')))).toEqual(expected);
    await page.keyboard.press('Escape'); await expect(dialog).not.toBeVisible();
    await expect(page.getByRole('button', { name: locale === 'en' ? 'Search chapters' : '搜索章节', exact: true })).toBeFocused();
    await page.getByRole('button', { name: new RegExp(m.appearance) }).click();
    await page.getByRole('radio', { name: m.nightTheme, exact: true }).check();
    await page.keyboard.press('Escape');
    await page.reload(); await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.setViewportSize({ width: 320, height: 844 });
    if (locale === 'en') await page.locator('.chapter-header-menu > summary').press('Enter');
    const switchLink = locale === 'en' ? page.getByRole('link', { name: m.switchLabel, exact: true })
      : page.locator('.v4-home-bar').getByRole('link', { name: 'English contents', exact: true });
    await switchLink.focus();
    await switchLink.press('Enter');
    const targetLocale = locale === 'en' ? 'zh' : 'en', target = getMessages(targetLocale);
    await expect(page).toHaveURL(new URL(at(targetLocale === 'zh' ? '/zh/read/' : '/read/'), page.url()).href);
    await expect(page.locator('html')).toHaveAttribute('lang', target.lang);
    await expect(page.locator('#contents-title')).toHaveText(targetLocale === 'en' ? target.directory.title : '目录');
    await page.goto(route);
    await page.evaluate(() => {
      const root = window.document.querySelector('.reading-index');
      const sizes = [...root!.querySelectorAll<HTMLElement>('h1, h2, p, a, span, li')].map(element => {
        const style = window.getComputedStyle(element);
        return { element, size: parseFloat(style.fontSize), line: parseFloat(style.lineHeight) };
      });
      for (const { element, size, line } of sizes) {
        element.style.fontSize = `${size * 2}px`; if (Number.isFinite(line)) element.style.lineHeight = `${line * 2}px`;
      }
    });
    expect(await page.evaluate(() => window.document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    for (const link of await page.locator('.available-chapters a').all()) { await link.focus(); await expect(link).toBeFocused(); }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: testInfo.outputPath(`directory-${locale}-320-enlarged.png`), fullPage: true });
  }
});

test('V4 directory retains real chapter routes and bilingual 404 without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 844 } });
  const page = await context.newPage();
  try {
    for (const locale of ['en', 'zh'] as const) {
      await page.goto(at(locale === 'en' ? '/read/' : '/zh/read/'));
      await expect(page.locator('#contents-title')).toHaveText(locale === 'en' ? getMessages(locale).directory.title : '目录');
      const entries = localEntries.filter(entry => locale === 'zh' || hasEnglishEdition(entry.id));
      const links = page.locator('.available-chapters a'); await expect(links).toHaveCount(entries.length);
      await links.last().click();
      const last = entries.at(-1)!;
      await expect(page).toHaveURL(new URL(at(chapterPath(last, locale)), baseURL).href);
      const article = page.locator('main article');
      if (locale === 'en') {
        await expect(article).toHaveAttribute('data-chapter-overview', last.id);
        const counterpart = article.getByRole('link', { name: /Read the full chapter in Chinese/ });
        await expect(counterpart).toHaveAttribute('href', at(chapterPath(last, 'zh')));
        await counterpart.click();
        await expect(article).toHaveAttribute('data-source-sha256', last.sha256);
      } else {
        await expect(article).toHaveAttribute('data-chapter-id', last.id);
        await expect(article).toHaveAttribute('data-source-sha256', last.sha256);
      }
      await page.setViewportSize({ width: 1440, height: 950 });
      await page.goto(at(locale === 'en' ? '/read/' : '/zh/read/'));
      const home = locale === 'en' ? page.locator('.site-header .wordmark') : page.locator('.v4-home-bar .v4-home-brand');
      await expect(home).toHaveAttribute('href', at(locale === 'en' ? '/' : '/zh/'));
      await home.click();
      await expect(page.locator('#book-title')).toBeVisible();
      await page.setViewportSize({ width: 320, height: 844 });
    }
    const response = await page.goto(at('/missing-directory-regression/'));
    expect(response!.status()).toBe(404);
    await expect(page.locator('h1')).toHaveText('This page seems to have wandered off');
    await expect(page.locator('body')).toContainText('这一页好像走丢了');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  } finally { await context.close(); }
});

test('repeating the current native section remeasures enlarged tools without a hashchange or overriding later intent', async ({ page }, testInfo) => {
  await page.addInitScript(() => {
    window.__holdSameFragmentResize = false; window.__sameFragmentResizeQueue = []; window.__sameFragmentHashChanges = 0;
    const OriginalResizeObserver = window.ResizeObserver;
    window.ResizeObserver = class extends OriginalResizeObserver {
      constructor(callback: (arg0: ResizeObserverEntry[],arg1: ResizeObserver) => void) {
        super((entries, observer) => {
          if (window.__holdSameFragmentResize && entries.some(entry => entry.target.matches('.reader-header'))) {
            window.__sameFragmentResizeQueue.push(() => callback(entries, observer));
          } else callback(entries, observer);
        });
      }
    };
    window.addEventListener('hashchange', () => window.__sameFragmentHashChanges++);
    const scroll = window.Element.prototype.scrollIntoView;
    window.__sameFragmentScrollCalls = 0;
    window.Element.prototype.scrollIntoView = function (...args) { window.__sameFragmentScrollCalls++; return scroll.apply(this, args); };
  });
  const observations = [];
  for (const method of ['mouse', 'keyboard']) for (let repetition = 0; repetition < 3; repetition++) {
    await page.setViewportSize({ width: 320, height: 844 }); await page.goto(at(chapterPath(g01)));
    const outline = page.locator('.reader-contents .reader-dock-action');
    await outline.click();
    const section = page.getByRole('dialog', { name: '目录', exact: true }).locator('.reader-outline a').first();
    const fragment = (await section.getAttribute('href'))!;
    const id = decodeURIComponent(fragment.slice(1)), heading = page.locator(`[id="${id}"]`);
    await section.click();
    await expect(heading).toBeFocused();
    expect(decodeURIComponent(new URL(page.url()).hash)).toBe('#' + id);
    const destination = page.url();
    const link = heading.locator('.heading-link');
    await page.locator('.reader-header').evaluate((element: HTMLElement) => {
      window.__holdSameFragmentResize = true;
      window.__sameFragmentHashChanges = 0;
      element.style.minHeight = `${element.offsetHeight + 44}px`;
    });
    if (method === 'mouse') await link.click();
    else await link.press('Enter');
    await expect(heading).toBeFocused(); await expect(page).toHaveURL(destination);
    await expect.poll(() => heading.evaluate(element => element.getBoundingClientRect().top >=
      window.document.querySelector('.reader-header')!.getBoundingClientRect().bottom)).toBe(true);
    await expect.poll(() => page.evaluate(() => window.__sameFragmentResizeQueue.length)).toBeGreaterThan(0);
    await page.evaluate(() => {
      window.__holdSameFragmentResize = false; window.__sameFragmentResizeQueue.splice(0).forEach(run => run());
    });
    const geometry = await heading.evaluate(element => ({ top: element.getBoundingClientRect().top,
      bottom: window.document.querySelector('.reader-header')!.getBoundingClientRect().bottom,
      focus: window.document.activeElement === element, hashChanges: window.__sameFragmentHashChanges }));
    expect(geometry.top).toBeGreaterThanOrEqual(geometry.bottom); expect(geometry.hashChanges).toBe(0);
    observations.push({ method, repetition, ...geometry });
    // A canceled click, even canceled by a later window listener, must not re-arm correction.
    await heading.evaluate(element => {
      window.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape' }));
      window.scrollTo(0, 0); element.focus({ preventScroll: true }); window.__sameFragmentScrollCalls = 0;
      const anchor = window.document.querySelector('.reader-outline a[href="' + window.location.hash + '"]');
      window.addEventListener('click', event => event.preventDefault(), { once: true });
      anchor!.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }));
    });
    await page.evaluate(() => new Promise<number>(resolve => window.requestAnimationFrame(() => window.requestAnimationFrame(resolve))));
    expect(await page.evaluate(() => window.__sameFragmentScrollCalls)).toBe(0);
    if (repetition === 0) {
      await link.scrollIntoViewIfNeeded();
      await page.evaluate(() => { window.__sameFragmentScrollCalls = 0; });
      await link.click({ modifiers: ['ControlOrMeta'] });
      for (const other of page.context().pages()) if (other !== page) await other.close();
      await expect(page).toHaveURL(destination);
      expect(await page.evaluate(() => window.__sameFragmentScrollCalls)).toBe(0);
    }
    // Real wheel intent also releases a successful repeated-fragment landing before a later resize.
    await link.click();
    await expect(heading).toBeFocused();
    await expect.poll(() => heading.evaluate(element => element.getBoundingClientRect().top >=
      window.document.querySelector('.reader-header')!.getBoundingClientRect().bottom)).toBe(true);
    const position = await page.evaluate(() => window.scrollY);
    await page.mouse.move(180, 500); await page.mouse.wheel(0, 160);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(position);
    await page.evaluate(() => { window.__sameFragmentScrollCalls = 0; });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => new Promise<number>(resolve => new window.ResizeObserver((_, observer) => {
      observer.disconnect(); window.requestAnimationFrame(resolve);
    }).observe(window.document.querySelector('.reader-header')!)));
    expect(await page.evaluate(() => window.__sameFragmentScrollCalls)).toBe(0);
  }
  await attachGeometry(testInfo, 'repeated-fragment-landing', observations);
});

test('Closing sections, chapter cross-links, the supplemental figure and old shared fragments remain directly reachable', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto(at('/zh/read/'));
  const closingLinks = page.locator('.closing-sections a');
  await expect(closingLinks).toHaveCount(3);
  await closingLinks.last().click();
  await expect(page.getByRole('heading', { name: '我去钓会儿鱼' })).toBeInViewport();
  await expect(page.locator('.chapter-pagination [rel="next"]')).toHaveCount(0);
  await expect(page.locator('.chapter-pagination')).toContainText('已到当前最后一章');
  for (const { chapterId, legacyId, headingId } of legacyHeadingAliases) {
    const chapter = chapterManifest.find(entry => entry.id === chapterId);
    await page.goto(at(chapterPath(chapter!) + '#' + encodeURIComponent(legacyId)));
    await expect(page.locator(`[id="${legacyId}"]`)).toBeFocused();
    const heading = page.locator(`[id="${headingId}"]`);
    await expect(heading).toBeInViewport({ ratio: 1 });
    expect(await heading.evaluate(element => element.getBoundingClientRect().bottom <=
      document.querySelector('.reader-dock')!.getBoundingClientRect().top)).toBe(true);
    await expect.poll(() => heading.evaluate(element =>
      element.getBoundingClientRect().top - window.document.querySelector('.reader-header')!.getBoundingClientRect().bottom)).toBeGreaterThanOrEqual(0);
  }
  await page.goto(at(chapterPath(opening)));
  const handout = localEntries.find(entry => entry.id === 'p5-handout-job')!;
  const handoutLink = page.locator('article').getByRole('link', { name: `《${handout.title}》`, exact: true });
  await expect(handoutLink).toHaveAttribute('href', at(chapterPath(handout)));
  await handoutLink.click();
  await expect(page.locator('article')).toHaveAttribute('data-chapter-id', handout.id);
  await expect(page.locator('article')).toHaveAttribute('data-source-sha256', handout.sha256);
  await page.goto(at('/zh/read/original-a-page-and-a-system/'));
  const figure = page.locator('.enrolment-figure');
  const image = figure.getByRole('img');
  await expect(image).toHaveAccessibleName(homeContent.zh.illustrationAlt);
  await expect(figure.locator('figcaption')).toHaveText(homeContent.zh.exampleCaption);
  // This original-edition figure uses native lazy loading.
  await image.scrollIntoViewIfNeeded();
  await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
  const svg = await image.evaluate(async (element: HTMLImageElement) => {
    await element.decode();
    return new URL(element.currentSrc).pathname;
  });
  expect(svg).toBe(at('/illustrations/home-systems-mobile.svg'));
});

test('the paper prototype opens its authored states and returns, and the approved A5 downloads', async ({ page }) => {
  const prototype = chapterManifest.find(entry => entry.id === 'p2-one-less-click');
  const revised = localEntries.find(entry => entry.id === 'p2-one-less-click')!;
  const route = at(chapterPath({ ...prototype!, archived: true }));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(route + '#' + encodeURIComponent('甲版列表'));
  const article = page.locator('article');
  await expect(article).toHaveAttribute('data-source-sha256', prototype!.sha256);
  await article.getByRole('link', { name: '报名', exact: true }).click();
  await expect(page.locator('[id="纸一"]')).toBeFocused();
  await article.getByRole('link', { name: '返回原卡', exact: true }).first().click();
  await expect(page.locator('[id="甲版列表"]')).toBeFocused();
  await article.getByRole('link', { name: '查看场次', exact: true }).click();
  await expect(page.locator('[id="纸五"]')).toBeFocused();
  await article.getByRole('link', { name: '选周六十点这一场', exact: true }).click();
  await expect(page.locator('[id="纸七"]')).toBeFocused();
  await article.getByRole('link', { name: '走完两版以后', exact: true }).last().click();
  await expect(page.locator('[id="走完两版以后"]')).toBeFocused();

  await page.goto(at(chapterPath(revised)));
  await expect(article).toHaveAttribute('data-source-sha256', revised.sha256);
  await expect(article.getByRole('table', { name: /表 5-1/ })).toContainText('纸七');
  const illustration = article.getByRole('link', { name: '查看图 5-1 大图', exact: true });
  await illustration.click(); await expect(page.getByRole('dialog', { name: /图 5-1/ })).toBeVisible();
  await page.keyboard.press('Escape'); await expect(illustration).toBeFocused();

  await page.goto(at('/zh/read/'));
  const entries = volumeOneDownloadLinks('zh');
  const groups = page.locator('main .volume-one-downloads');
  await expect(groups).toHaveCount(2);
  for (const group of await groups.all()) {
    const links = group.getByRole('link');
    await expect(links).toHaveText(entries.map(entry => entry.label));
    for (const [index, entry] of entries.entries()) {
      await expect(links.nth(index)).toHaveAttribute('href', at(entry.path));
      await expect(links.nth(index)).toHaveAttribute('download', '');
    }
  }
  for (const entry of entries) {
    const download = page.waitForEvent('download');
    await groups.first().getByRole('link', { name: entry.label, exact: true }).click();
    const pdf = await download;
    expect(pdf.suggestedFilename()).toBe(entry.path.split('/').at(-1));
    expect(await pdf.failure()).toBeNull();
    if (entry.edition === 'revised') {
      const bytes = await readFile(await pdf.path());
      expect(bytes.length).toBe(revisedVolumeOnePdf.bytes);
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(revisedVolumeOnePdf.sha256);
    }
  }
});
