import { test, expect as assertions } from '@playwright/test';
import { withBasePath } from '../../site/config/deployment.ts';

const expect = assertions.configure({ timeout: 3000 });
const at = (route: string) => withBasePath(route, process.env.NEXT_PUBLIC_BASE_PATH);
const zhChapter = '/zh/read/browser-foundations/';
const enChapter = '/read/browser-foundations/';

test.use({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });

test('opener and next chapter use the existing Chinese text, number and actual edition', async ({ page }) => {
  await page.goto(at(zhChapter));
  const opener = page.locator('.chapter-opener');
  await expect(opener.getByRole('heading', { level: 1 })).toHaveText('页面出现之前，浏览器在忙什么？');
  await expect(opener.locator('.chapter-number')).toHaveText('2');
  await expect(opener.locator('.chapter-reading-time')).toContainText(/约 \d+ 分钟/);
  await expect(opener.locator('.chapter-lead')).toHaveText('小林在搜索框里打了“摄影”。标题早就出来了，按钮也能按。');
  const next = page.locator('.chapter-end a[rel="next"]');
  await expect(next).toHaveAttribute('href', at('/zh/read/p1-course-boundaries/'));
  await expect(next.locator('.chapter-next-excerpt')).toHaveText('周末的课还没开始，王老师先发来一本讲义，希望报了名的人能提前读。');
  await page.locator('#edition-note summary').press('Enter');
  await expect(page.getByRole('link', { name: '查看本章初版' })).toHaveAttribute('href', at('/zh/read/original-browser-foundations/'));
  await next.press('Enter');
  await expect(page).toHaveURL(new RegExp('/zh/read/p1-course-boundaries/$'));

  await page.goto(at('/zh/read/original-browser-foundations/'));
  await expect(opener.locator('.chapter-lead')).toHaveText('上一章，我们从课程页面一路看到了服务和数据库。这一章先把镜头拉回来，看看浏览器怎样把收到的东西变成眼前的页面。');
  await expect(page.locator('aside[aria-label="版本说明"]')).toContainText('初版');
});

test('English next steps distinguish an overview from a real adaptation', async ({ page }) => {
  await page.goto(at('/read/a-page-and-a-system/'));
  const next = page.locator('a[rel="next"]');
  await expect(next.locator('.chapter-next-label')).toHaveText('Next in English · Chapter 2');
  await expect(page.locator('.chapter-end-next')).toHaveAttribute('href', at(enChapter));
  await expect(page.locator('.chapter-end-next')).toHaveAccessibleName(/^Next chapter/);
  await expect(next.locator('.chapter-next-excerpt')).toHaveText('Lin types “photography” in the search box.');
  await next.press('Enter');
  await expect(page).toHaveURL(new RegExp(enChapter + '$'));
  await expect(page.locator('.chapter-opener .chapter-reading-time')).toContainText(/\d+ min read/);
  await expect(next).toHaveAttribute('href', at('/read/p1-course-boundaries/'));
  await expect(page.locator('.chapter-end-next')).toHaveAccessibleName(/^Next chapter/);
  await next.press('Enter');
  await expect(page).toHaveURL(new RegExp('/read/p1-course-boundaries/$'));

  await page.goto(at('/read/p4-roll-call/'));
  await expect(next).toHaveAttribute('href', at('/read/after-ai-finishes/'));
  await expect(next.locator('.chapter-next-label')).toHaveText('Next in English · Chapter 48');
  await expect(page.locator('.chapter-end-next')).toHaveAttribute('href', at('/read/after-ai-finishes/'));
  await expect(page.locator('.chapter-end-next')).toHaveAccessibleName(/^Read overview/);
  await expect(next).toContainText('Overview · Chinese original');
  await expect(page.locator('a[rel="next"] .chapter-next-excerpt')).toHaveCount(0);
  await expect(page.locator('.chapter-end .chapter-edition-line')).toHaveCount(0);
  await next.press('Enter');
  await expect(page).toHaveURL(new RegExp('/read/after-ai-finishes/$'));
  await expect(page.locator('article[data-chapter-overview="P810"]')).toBeVisible();
  await expect(page.locator('article').getByRole('link', { name: 'Read the full chapter in Chinese', exact: true })).toHaveAttribute('href', at('/zh/read/after-ai-finishes/'));
});

test('chapter-end share falls back to the actual last section and reporting stays a preview', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {
    configurable: true, value: { writeText: async () => { throw new Error('Local clipboard refusal'); } },
  }));
  await page.goto(at(zhChapter));
  const last = await page.locator('.chapter-prose :is(h2,h3,h4,h5,h6)[id]').last().getAttribute('id');
  const end = page.locator('.chapter-end');
  await end.getByRole('button', { name: '分享本节', exact: true }).press('Enter');
  const manual = end.getByRole('textbox', { name: '本节链接' });
  const link = new URL(await manual.inputValue());
  expect(link.pathname).toBe(at(zhChapter));
  expect(decodeURIComponent(link.hash.slice(1))).toBe(last);
  await end.getByRole('button', { name: '发现问题？告诉作者', exact: true }).press('Enter');
  const draft = new URL((await end.getByRole('link', { name: '在 GitHub 上继续 ↗' }).getAttribute('href'))!);
  expect(draft.pathname.endsWith('/issues/new')).toBe(true);
  const publicLink = new URL('/vibe-coding-then-what' + zhChapter, 'https://haixin-zhang.github.io');
  publicLink.hash = link.hash;
  expect(draft.searchParams.get('body')).toContain(publicLink.href);
  expect(draft.searchParams.get('body')).not.toContain(link.origin);
  await expect(page).toHaveURL(new RegExp(zhChapter + '$'));
});

test('an instant mobile jump past the end marker still shows the correct dock', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 280 });
  await page.goto(at(zhChapter));
  await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
  const dock = page.locator('.reader-dock');
  const marker = page.locator('[data-reader-end-marker]');
  await page.evaluate(async () => {
    await document.fonts.ready;
    const marker = document.querySelector('[data-reader-end-marker]')!;
    const dock = document.querySelector('.reader-dock')!;
    const top = dock.getBoundingClientRect().bottom - 58;
    window.scrollTo({ top: window.scrollY + marker.getBoundingClientRect().top - top - 24, behavior: 'instant' });
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  });
  await expect(dock).toHaveAttribute('data-next-mode', 'false');

  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expect.poll(async () => (await marker.boundingBox())?.y ?? Infinity).toBeLessThan(0);
  await expect(dock).toHaveAttribute('data-next-mode', 'true');
  await expect(page.locator('.reader-end-go')).toHaveAttribute('href', at('/zh/read/p1-course-boundaries/'));

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(dock).toHaveAttribute('data-next-mode', 'false');
});
