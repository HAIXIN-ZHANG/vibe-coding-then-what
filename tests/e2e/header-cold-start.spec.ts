import { test, expect, type Page, type Route } from '@playwright/test';
import { withBasePath } from '../../site/config/deployment.ts';
import { chapterPath } from '../../site/content/manifest.ts';
import { localEntries } from '../../site/content/local-edition.ts';
import { readingStorageKey } from '../../site/reading-progress/model.ts';

const at = (route: string) => withBasePath(route, process.env.NEXT_PUBLIC_BASE_PATH);
const browserChapter = localEntries.find(chapter => chapter.id === 'F01');
const sectionId = '标题怎样出现在屏幕上';
const sectionPath = chapterPath(browserChapter!) + '#' + encodeURIComponent(sectionId);

function geometry(page: Page) {
  return page.evaluate(() => {
    const rectangle = (selector: string) => {
      const element = document.querySelector(selector);
      if (!element) return null;
      const { top, height, bottom } = element.getBoundingClientRect();
      return { top, height, bottom };
    };
    return {
      header: rectangle('.reader-header, .v4-home-bar'), heading: rectangle('main h1'),
      paragraph: rectangle('article > p'), target: rectangle('[id="标题怎样出现在屏幕上"]'),
      dock: rectangle('.reader-dock'), scrollWidth: document.documentElement.scrollWidth, viewport: window.innerWidth,
    };
  });
}

async function delayScripts(page: Page) {
  let release!: () => void;
  let requests = 0;
  const gate = new Promise<void>(resolve => { release = resolve; });
  const pattern = /\/_next\/static\/.*\.js(?:\?|$)/;
  const handler = async (route: Route) => { requests += 1; await gate; await route.continue(); };
  await page.route(pattern, handler);
  return {
    requests: () => requests, release,
    cleanup: async () => { release(); await page.unrouteAll({ behavior: 'wait' }); },
  };
}

for (const width of [320, 390]) {
  test(`cold header, title and prose keep their initial geometry at ${width}px`, async ({ browser, baseURL }, testInfo) => {
    for (const route of ['/', '/zh/', chapterPath(browserChapter!), '/zh/read/a-page-and-a-system/', '/read/browser-foundations/']) {
      const context = await browser.newContext({ baseURL, viewport: { width, height: 760 } });
      try {
        const page = await context.newPage();
        const errors: string[] = [];
        page.on('pageerror', error => errors.push(error.message));
        const scripts = await delayScripts(page);
        try {
          await page.goto(at(route), { waitUntil: 'commit' });
          await expect(page.locator('main h1')).toBeVisible();
          await expect(page.locator('.reader-header, .v4-home-bar')).toBeVisible();
          await page.evaluate(() => document.fonts.ready);
          await expect.poll(scripts.requests).toBeGreaterThan(0);
          const before = await geometry(page);
          scripts.release();
          if (route.includes('/read/')) await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
          await page.waitForLoadState('networkidle');
          const after = await geometry(page);
          await testInfo.attach('geometry-' + encodeURIComponent(route), {
            body: JSON.stringify({ route, width, before, after, requests: scripts.requests() }, null, 2),
            contentType: 'application/json',
          });
          if (route.includes('/read/')) await expect(page.locator('.reader-contents .reader-dock-action')).toBeVisible();
          for (const key of ['header', 'heading', 'paragraph'] as const) {
            const initial = before[key], updated = after[key];
            if (!initial) continue;
            expect(Math.abs(updated!.top - initial.top), route + ' ' + key).toBeLessThanOrEqual(1);
            expect(Math.abs(updated!.height - initial.height), route + ' ' + key).toBeLessThanOrEqual(1);
          }
          expect(after.scrollWidth).toBeLessThanOrEqual(width);
          expect(errors).toEqual([]);
        } finally { await scripts.cleanup(); }
      } finally { await context.close(); }
    }
  });
}

test('a shared fragment and a deliberate Continue keep the real section readable', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 320, height: 760 });
  const scripts = await delayScripts(page);
  try {
    await page.goto(at(sectionPath), { waitUntil: 'commit' });
    await expect(page.locator('article h1')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const before = await geometry(page);
    scripts.release();
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    const target = page.locator(`[id="${sectionId}"]`);
    await expect(target).toBeFocused();
    await expect(target).toBeInViewport({ ratio: 1 });
    await page.waitForLoadState('networkidle');
    const after = await geometry(page);
    await testInfo.attach('shared-fragment', { body: JSON.stringify({ before, after }), contentType: 'application/json' });
    // The initial CSS tool-height fallback is reconciled to the measured sticky bar.
    // Both landings must retain the same visible heading below that bar.
    expect(before.target!.top).toBeGreaterThanOrEqual(before.header!.bottom);
    expect(before.target!.bottom).toBeLessThanOrEqual(before.dock!.top);
    expect(after.target!.bottom).toBeLessThanOrEqual(after.dock!.top);
    expect(after.target!.top).toBeGreaterThanOrEqual(after.header!.bottom);
  } finally { await scripts.cleanup(); }

  const record = JSON.stringify({ version: 1, chapterId: browserChapter!.id, headingId: sectionId, sourceHash: browserChapter!.sha256 });
  await page.evaluate(({ key, record }) => window.localStorage.setItem(key, record), { key: readingStorageKey, record });
  await page.goto(at('/zh/'));
  const continueLink = page.locator('.v4-home-primary');
  await expect(continueLink).toHaveAttribute('href', at(sectionPath));
  await continueLink.press('Enter');
  await expect(page.locator(`[id="${sectionId}"]`)).toBeFocused();
  await expect(page.locator(`[id="${sectionId}"]`)).toBeInViewport({ ratio: 1 });
  const resumed = await geometry(page);
  expect(resumed.target!.top).toBeGreaterThanOrEqual(resumed.header!.bottom);
  expect(resumed.target!.bottom).toBeLessThanOrEqual(resumed.dock!.top);
  expect(await page.evaluate(key => window.localStorage.getItem(key), readingStorageKey)).toBe(record);
  await testInfo.attach('resumed-section', { body: JSON.stringify(resumed), contentType: 'application/json' });
});

test('native Contents opens before hydration and retains the reader’s place and focus', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  const scripts = await delayScripts(page);
  const menu = page.locator('.reader-contents details');
  const summary = menu.locator('summary');
  try {
    await page.goto(at(chapterPath(browserChapter!)), { waitUntil: 'commit' });
    await expect(page.locator('article h1')).toBeVisible();
    await summary.press('Enter');
    await expect(menu).toHaveAttribute('open', '');
    await expect(menu.getByRole('navigation', { name: '本章目录', exact: true })).toBeVisible();
    scripts.release();
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    await expect(menu).toHaveAttribute('open', '');
    await summary.press('Escape');
    await expect(summary).toBeFocused();
    await expect(menu).not.toHaveAttribute('open', '');
    await page.keyboard.press('Tab');
    await expect(page.locator('.reader-dock .search-trigger')).toBeFocused();
    const contents = page.getByRole('button', { name: '目录', exact: true });
    await contents.press('Enter');
    const sheet = page.getByRole('dialog', { name: '目录', exact: true });
    await expect(sheet.getByRole('navigation', { name: '本章目录', exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(contents).toBeFocused();
  } finally { await scripts.cleanup(); }
});

test('focused Contents survives breakpoint changes without moving the reader', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  const scripts = await delayScripts(page);
  const contents = page.locator('.reader-contents .reader-dock-action');
  try {
    await page.goto(at(chapterPath(browserChapter!)), { waitUntil: 'commit' });
    await expect(page.locator('article h1')).toBeVisible();
    await contents.focus();
    await expect(contents).toBeFocused();
    scripts.release();
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    await expect(contents).toBeFocused();
    await contents.evaluate(element => (element as HTMLElement).blur());
    await page.setViewportSize({ width: 1280, height: 760 });
    await expect(page.locator('[data-wide-contents-trigger]')).toBeFocused();
    await page.setViewportSize({ width: 320, height: 760 });
    await expect(contents).toBeFocused();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  } finally { await scripts.cleanup(); }
});

test('script-free headers retain the real language and chapter links', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 760 } });
  try {
    const page = await context.newPage();
    for (const [route, directory] of [['/', '/read/'], ['/zh/', '/zh/read/']]) {
      await page.goto(at(route));
      await expect(page.locator('.v4-home-bar a[hreflang]')).toBeVisible();
      await page.locator(`.v4-home-secondary a[href="${at(directory)}"]`).click();
      await expect(page).toHaveURL(new URL(at(directory), page.url()).href);
    }
    await page.goto(at(chapterPath(browserChapter!)));
    await expect(page.locator('.reader-header .chapter-language-native')).toHaveAttribute('href', at('/read/browser-foundations/'));
    await expect(page.locator('.reader-header .chapter-language-native')).toBeVisible();
    const contents = page.locator('.reader-contents summary');
    await contents.press('Enter');
    const outline = page.getByRole('navigation', { name: '本章目录', exact: true });
    await outline.locator(`a[href="#${encodeURIComponent(sectionId)}"]`).click();
    await expect(page.locator(`[id="${sectionId}"]`)).toBeFocused();
  } finally { await context.close(); }
});
