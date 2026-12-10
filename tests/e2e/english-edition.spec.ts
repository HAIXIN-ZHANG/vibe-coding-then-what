import { englishEditions, englishStatus, hasEnglishEdition, originalEnglishPath, revisedEnglish } from '../../site/content/english-edition.ts';
import { test, expect, type Page } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import { bookSelectionPath, getMessages, localePath } from '../../site/config/i18n.ts';
import { withBasePath } from '../../site/config/deployment.ts';
import { chapterManifest, chapterNumber, chapterPath } from '../../site/content/manifest.ts';
import { readingStorageKey } from '../../site/reading-progress/model.ts';
import { localEntries } from '../../site/content/local-edition.ts';
import { localEnglishPairs } from '../../site/content/local-english-pairs.ts';
import { bookCatalog } from '../../site/config/books.ts';

const at = (pathname: string) => withBasePath(pathname, process.env.NEXT_PUBLIC_BASE_PATH);
const english = getMessages('en');
const chinese = getMessages('zh');
const englishChapters = chapterManifest.filter(chapter => hasEnglishEdition(chapter.id));
const ai = localEntries.find(chapter => chapter.id === 'P810')!;
const browserChapter = chapterManifest.find(chapter => chapter.id === 'F01')!;
const section = '回到那句确认';
const savedPosition = JSON.stringify({ version: 1, chapterId: ai.id, headingId: section, sourceHash: ai.sha256 });
const getProgress = (page: Page) => page.evaluate(key => window.localStorage.getItem(key), readingStorageKey);
const setProgress = (page: Page, value: string|null) => page.evaluate(({ key, value }) => {
  if (value === null) window.localStorage.removeItem(key);
  else window.localStorage.setItem(key, value);
}, { key: readingStorageKey, value });
const aiSection = chapterPath(ai) + '#' + encodeURIComponent(section);

test('fresh English reading stays in the edition through every overview and ordered chapter link', async ({ page }, testInfo) => {
  expect(englishChapters.map(chapter => chapterNumber(chapter) ?? 'preface'))
    .toEqual(['preface', ...Array.from({ length: 21 }, (_, index) => index + 1), 48]);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(at('/'));
  await page.locator('.v4-home-primary').click();
  for (const [index, chapter] of englishChapters.entries()) {
    const edition = localEnglishPairs.find(pair => pair.id === chapter.id);
    const revised = revisedEnglish(chapter.id);
    const title = revised?.title ?? english.chapterLabels[chapter.id];
    const original = page.locator(edition ? '.reader-adaptation-note' : '.chapter-overview-actions')
      .getByRole('link', { name: edition ? 'Read the revised Chinese' : /Read the full chapter in Chinese/ });
    const article = page.locator('main article');
    await expect(page).toHaveURL(new URL(at(chapterPath(chapter, 'en')), page.url()).href);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page).toHaveTitle(`${title} | ${english.title}`);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', `${(english.chapterBenefits[chapter.id] ?? revised?.title ?? chapter.title)} ${englishStatus(chapter.id)}.`);
    await expect(article.getByRole('heading', { level: 1 })).toHaveText(title);
    if (edition) {
      await expect(article).toHaveAttribute('data-chapter-id', chapter.id);
      await expect(article).toHaveAttribute('data-source-sha256', edition.sha256);
      await expect(article).not.toHaveAttribute('data-chapter-overview');
      expect(localEntries.find(entry => entry.id === chapter.id)?.sha256).toBe(edition.chineseSha256);
    } else {
      await expect(article).toHaveAttribute('data-chapter-overview', 'P810');
      await expect(article).not.toHaveAttribute('data-source-sha256');
      await expect(article).toContainText(english.chapterBenefits[chapter.id]);
      await expect(article).toContainText(english.chapterAvailability);
      await expect(article.locator('pre, .section-actions, [data-source-sha256]')).toHaveCount(0);
    }
    await expect(original).toHaveAttribute('href', at(chapterPath(chapter)));
    await expect(original).toHaveAttribute('hreflang', 'zh');
    const adjacent = page.locator('nav.chapter-pagination');
    const previous = englishChapters[index - 1];
    if (previous) await expect(adjacent.locator('[rel="prev"]')).toHaveAttribute('href', at(chapterPath(previous, 'en')));
    else await expect(adjacent.locator('[rel="prev"]')).toHaveCount(0);
    const next = englishChapters[index + 1];
    if (next) {
      const forward = adjacent.locator('[rel="next"]');
      await expect(forward).toHaveAttribute('href', at(chapterPath(next, 'en')));
      await forward.click();
    } else {
      await expect(adjacent.locator('[rel="next"]')).toHaveCount(0);
      await page.screenshot({ path: testInfo.outputPath('english-overview-390.png') });
      await adjacent.getByRole('link', { name: /Browse chapters/ }).click();
      await expect(page).toHaveURL(new URL(at('/read/'), page.url()).href);
    }
  }
  expect(await getProgress(page)).toBeNull();
  for (const chapter of [englishChapters[0], browserChapter]) {
    const originalEdition = englishEditions[chapter.id];
    const revised = localEnglishPairs.find(pair => pair.id === chapter.id)!;
    const route = originalEnglishPath(chapter.slug);
    await page.goto(at(route));
    const article = page.locator('main article');
    await expect(article).toHaveAttribute('data-source-sha256', originalEdition.sha256!);
    await expect(article).not.toHaveAttribute('data-source-sha256', revised.sha256);
    const comparison = page.getByRole('link', { name: 'Read the original Chinese', exact: true });
    const originalChinese = chapterPath({ ...chapter, archived: true });
    await expect(comparison).toHaveAttribute('href', at(originalChinese));
    await expect(comparison).toHaveAttribute('hreflang', 'zh');
    await comparison.click();
    await expect(page).toHaveURL(new URL(at(originalChinese), page.url()).href);
    await expect(page.locator('main article')).toHaveAttribute('data-source-sha256', chapter.sha256);
    expect(await getProgress(page)).toBeNull();
  }
});

test('counterpart and stale English resume start at the chapter top while retaining Chinese progress', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 690 });
  await page.goto(at(aiSection));
  await setProgress(page, savedPosition);
  await page.getByRole('button', { name: '阅读语言', exact: true }).click();
  const toEnglish = page.getByRole('dialog', { name: '阅读语言' }).getByRole('link', { name: /英文概览/ });
  await expect(toEnglish).toHaveAttribute('href', at(chapterPath(ai, 'en')));
  await toEnglish.click();
  await expect(page).toHaveURL(new URL(at(chapterPath(ai, 'en')), page.url()).href);
  expect(await getProgress(page)).toBe(savedPosition);

  const toChinese = page.getByRole('banner').getByRole('link', { name: 'Read the full chapter in Chinese', exact: true });
  await expect(toChinese).toHaveAttribute('hreflang', 'zh');
  await expect(toChinese).toHaveAttribute('href', at(chapterPath(ai)));
  await toChinese.click();
  await expect(page).toHaveURL(new URL(at(chapterPath(ai)), page.url()).href);
  expect(await getProgress(page)).toBe(savedPosition);

  const stale = JSON.stringify({ ...JSON.parse(savedPosition), sourceHash: 'a'.repeat(64) });
  await setProgress(page, stale);
  await page.goto(at('/read/'));
  const resume = page.locator('.continue-reading');
  await expect(resume).toContainText(english.chapterLabels[ai.id]);
  await expect(resume).toContainText(english.continueReading.fallback);
  expect(await resume.ariaSnapshot()).not.toMatch(/\p{Script=Han}/u);
  await resume.getByRole('link', { name: english.continueReading.restart, exact: true }).click();
  await expect(page).toHaveURL(new URL(at(chapterPath(ai, 'en')), page.url()).href);
  await page.locator('.chapter-overview-actions').getByRole('link', { name: /Read the full chapter in Chinese/ }).click();
  await expect(page).toHaveURL(new URL(at(chapterPath(ai)), page.url()).href);
  expect(await getProgress(page)).toBe(stale);
});

async function expectBookChoices(page: Page, locale: 'en' | 'zh') {
  await expect(page).toHaveURL(new URL(at(bookSelectionPath(locale)), page.url()).href);
  await page.evaluate(() => new Promise<number>(resolve => window.requestAnimationFrame(() => window.requestAnimationFrame(resolve))));
  const shelf = page.locator('#books');
  const cards = shelf.getByRole('listitem');
  await expect(cards).toHaveCount(3);
  await expect(shelf.getByRole('link')).toHaveCount(2);
  const work = cards.nth(0).getByRole('link');
  const life = cards.nth(1).getByRole('link');
  const guide = cards.nth(2);
  await expect(work).toHaveAttribute('aria-current', 'page');
  await expect(work).toHaveAttribute('href', at(localePath(locale)));
  await expect(work.locator('strong')).toHaveText(bookCatalog.work.editions[locale].title);
  await expect(work.locator('small')).toHaveText(locale === 'en'
    ? '51 pieces in Chinese · the preface and 21 chapters in full in English · 1 English overview'
    : '中文 51 篇 · 英文全文 22 篇');
  await expect(life).toHaveAttribute('href', at(localePath(locale, 'books/everyday-life/')));
  await expect(life.locator('strong')).toHaveText(bookCatalog.life.editions[locale].title);
  await expect(life.locator('small')).toHaveText(bookCatalog.life.editions[locale].status);
  await expect(guide.locator('strong')).toHaveText(locale === 'en'
    ? 'Leave It to the Agents. I’m Going Fishing.' : '活交给 AI，我去钓会儿鱼');
  await expect(guide.locator('small')).toHaveText(locale === 'en' ? 'In development' : '在开发中');
  await expect(guide.getByRole('link')).toHaveCount(0);
  for (const card of [work, life, guide]) {
    await expect(card).toBeInViewport({ ratio: 1 });
    await expect(card.locator('strong')).toBeInViewport({ ratio: 1 });
    await expect(card.locator('small')).toBeInViewport({ ratio: 1 });
  }
  return { life };
}

for (const locale of ['en', 'zh'] as const) for (const width of [320, 390]) {
  test(`first Books click exposes all three titles and statuses at ${width}px in ${locale}, with and without progress`, async ({ page }, testInfo) => {
    const messages = getMessages(locale);
    const companion = at(localePath(locale, 'books/everyday-life/'));
    const chapter = at(locale === 'en' ? chapterPath(browserChapter, 'en') : aiSection);
    const books = () => page.getByRole('link', { name: messages.books, exact: true });
    await page.setViewportSize({ width, height: 760 });

    for (const progress of [null, savedPosition]) {
      await page.goto(at(bookSelectionPath(locale)));
      await setProgress(page, progress);
      const { life } = await expectBookChoices(page, locale);
      await life.click();
      await expect(page).toHaveURL(new URL(companion, page.url()).href);
      await expect(page.getByRole('link', { name: messages.switchLabel, exact: true })).toHaveAttribute('href',
        at(localePath(locale === 'en' ? 'zh' : 'en', 'books/everyday-life/')));
      await expect(books()).toBeInViewport();
      await books().click();
      await expectBookChoices(page, locale);
      await page.goBack();
      await expect(page).toHaveURL(new URL(companion, page.url()).href);
      expect(await getProgress(page)).toBe(progress);

      await page.goto(chapter);
      await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
      await expect(page.locator('dialog[data-sheet="contents"]')).not.toHaveAttribute('open', '');
      if (locale === 'zh') {
        await expect(page.locator(`[id="${section}"]`)).toBeInViewport();
      }
      await expect(books()).toHaveCount(1);
      await expect(books()).toBeInViewport();
      await books().click();
      await expectBookChoices(page, locale);
      const bounds = await page.locator('#books li').evaluateAll(elements => elements.map(element => {
        const box = element.getBoundingClientRect();
        return { top: box.top, bottom: box.bottom };
      }));
      await writeFile(testInfo.outputPath(`books-${locale}-${width}-${progress ? 'saved' : 'fresh'}.json`), JSON.stringify(bounds));
      await page.screenshot({ path: testInfo.outputPath(`books-${locale}-${width}-${progress ? 'saved' : 'fresh'}.png`) });
      await page.goBack();
      await expect(page).toHaveURL(new URL(chapter, page.url()).href);
      if (locale === 'zh') await expect(page.locator(`[id="${section}"]`)).toBeInViewport();
      expect(await getProgress(page)).toBe(progress);
    }
  });
}

test('desktop chapter headers offer one same-language Books action and Back returns to the chapter', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 840 });
  for (const locale of ['en', 'zh'] as const) {
    const chapter = at(locale === 'en' ? chapterPath(browserChapter, 'en') : aiSection);
    await page.goto(chapter);
    const books = page.getByRole('link', { name: getMessages(locale).books, exact: true });
    await expect(books).toHaveCount(1);
    await expect(books).toBeInViewport();
    await books.click();
    await expectBookChoices(page, locale);
    await page.goBack();
    await expect(page).toHaveURL(new URL(chapter, page.url()).href);
  }
});

for (const [width, shared] of [[320, true], [1280, true], [320, false]] as const) {
  test(`Back restores the visible passage after scrolling at ${width}px ${shared ? 'from a shared heading' : 'without a fragment'}`, async ({ page }, testInfo) => {
    const headingId = '顺着一个名字往后走';
    const route = at(chapterPath(ai) + (shared ? '#' + encodeURIComponent(headingId) : ''));
    await page.setViewportSize({ width, height: 760 });
    await page.goto(route);
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    await expect(page.locator(shared ? `[id="${headingId}"]` : 'article h1')).toBeInViewport({ ratio: 1 });
    const passage = () => page.evaluate(() => {
      const readableTop = Math.max(0, ...[...document.querySelectorAll('.reader-header')]
        .filter(element => window.getComputedStyle(element).position === 'sticky').map(element => element.getBoundingClientRect().bottom));
      const paragraphs = [...document.querySelectorAll('article > p')];
      const index = paragraphs.findIndex(element => element.getBoundingClientRect().bottom > readableTop + 16);
      return { index, offset: index < 0 ? null : paragraphs[index].getBoundingClientRect().top - readableTop, y: window.scrollY };
    });
    const start = await passage();
    await page.mouse.move(width / 2, 500);
    await page.mouse.wheel(0, 1750);
    await expect.poll(async () => (await passage()).index).toBeGreaterThan(start.index + 2);
    await expect.poll(async () => JSON.parse((await getProgress(page))!)?.chapterId).toBe(ai.id);
    const before = await passage();
    const progress = await getProgress(page);
    const books = page.getByRole('link', { name: chinese.books, exact: true });
    await expect(books).toBeInViewport();
    await books.click();
    await expectBookChoices(page, 'zh');
    await page.goBack();
    await expect(page).toHaveURL(new URL(route, page.url()).href);
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    await page.evaluate(() => new Promise<number>(resolve => window.requestAnimationFrame(() => window.requestAnimationFrame(resolve))));
    const after = await passage();
    const measurement = testInfo.outputPath('paragraph-before-and-after-back.json');
    await writeFile(measurement, JSON.stringify({ start, before, after }));
    await testInfo.attach('paragraph-before-and-after-back', { path: measurement, contentType: 'application/json' });
    expect(after.index).toBe(before.index);
    expect(Math.abs(after.offset! - before.offset!)).toBeLessThanOrEqual(1);
    expect(await getProgress(page)).toBe(progress);
  });
}
