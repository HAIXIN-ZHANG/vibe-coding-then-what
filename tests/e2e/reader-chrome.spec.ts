import { test, expect } from '@playwright/test';
import { withBasePath } from '../../site/config/deployment.ts';

const prefix = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const at = (path: string) => withBasePath(path, prefix);
const chapter = at('/zh/read/browser-foundations/');
const key = 'vctw.reader-bookmarks.v1' + prefix;

test.use({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });

test('mobile reader reopens the progress dock and saves, lists and undoes its own bookmark', async ({ page }) => {
  await page.goto(chapter);
  const toolbar = page.getByRole('navigation', { name: '阅读工具' });
  const bookmark = page.getByRole('button', { name: '保存当前书签' });
  await expect(toolbar.getByRole('button', { name: '书签', exact: true })).toBeVisible();
  await page.mouse.wheel(0, 850);
  await expect(page.getByRole('button', { name: /展开阅读工具/ })).toBeVisible();
  await page.getByRole('button', { name: /展开阅读工具/ }).press('Enter');
  await expect(toolbar.getByRole('button', { name: '书签', exact: true })).toBeVisible();
  await bookmark.press('Enter');
  await expect(page.getByRole('status').filter({ hasText: '书签已保存' })).toBeVisible();
  await expect.poll(() => page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? '[]').length, key)).toBe(1);
  await toolbar.getByRole('button', { name: '书签', exact: true }).press('Enter');
  const list = page.getByRole('dialog', { name: '书签', exact: true });
  await expect(list.getByRole('link').filter({ hasText: /页面出现之前/ })).toHaveCount(1);
  await list.getByRole('button', { name: '撤销上一次书签操作' }).press('Enter');
  await expect.poll(() => page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? '[]').length, key)).toBe(0);
  await page.keyboard.press('Escape');
  await expect(toolbar.getByRole('button', { name: '书签', exact: true })).toBeFocused();
});

test('a refused bookmark write shows honest status and leaves the Save action unpressed', async ({ page }) => {
  await page.addInitScript(key => {
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === key) throw new DOMException('Denied in test', 'QuotaExceededError');
      return setItem.call(this, name, value);
    };
  }, key);
  await page.goto(chapter);
  const save = page.getByRole('button', { name: '保存当前书签' });
  await save.click();
  await expect(save).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByRole('status').filter({ hasText: '无法保存书签' })).toBeVisible();
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBeNull();
});

test('from a code example the bookmark reopens the actual section', async ({ page }) => {
  await page.goto(chapter);
  const code = page.locator('article pre').first();
  const heading = await code.evaluate(element => {
    const headings = [...document.querySelectorAll<HTMLElement>('article :is(h1,h2,h3,h4)[id]')];
    const active = headings.findLast(node => (node.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0)!;
    window.scrollTo(0, window.scrollY + element.getBoundingClientRect().top - 64);
    return active.id;
  });
  await expect(page.locator('.reader-header')).toBeInViewport();
  const save = page.getByRole('button', { name: '保存当前书签' });
  await save.press('Enter');
  const href = await page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? '[]')[0]?.href, key);
  expect(href).toBeTruthy();
  expect(decodeURIComponent(new URL(href, page.url()).hash.slice(1))).toBe(heading);
  await page.goto(href);
  const target = page.locator(`[id="${heading}"]`);
  await expect(target).toBeFocused();
  await expect(target).toBeInViewport();
});

test('section link tools open on touch hold and keep the original heading position', async ({ page }) => {
  await page.goto(chapter);
  const heading = page.locator('article h2').first();
  await heading.scrollIntoViewIfNeeded();
  const section = heading.locator('..').locator('.section-actions');
  await expect(section).not.toHaveAttribute('open', '');
  const before = await page.evaluate(() => window.scrollY);
  await heading.dispatchEvent('pointerdown', { pointerId: 13, pointerType: 'touch', clientX: 40, clientY: 320 });
  await expect(section).toHaveAttribute('open', '');
  await heading.dispatchEvent('pointerup', { pointerId: 13, pointerType: 'touch', clientX: 40, clientY: 320 });
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
  expect(new URL(page.url()).hash).toBe('');
  await page.keyboard.press('Escape');
  await expect(section.locator(':scope > summary')).toBeFocused();
});
