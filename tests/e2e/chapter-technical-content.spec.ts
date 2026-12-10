import { test, expect } from '@playwright/test';
import { withBasePath } from '../../site/config/deployment.ts';
import { getRevisedBook } from '../../site/content/book.ts';
import { authoredCaption } from '../../site/components/reading/authored-caption.ts';
import { nodeText } from '../../site/content/markdown.ts';

const at = (route: string) => withBasePath(route, process.env.NEXT_PUBLIC_BASE_PATH);
const first = '/zh/read/a-page-and-a-system/';
const second = '/zh/read/browser-foundations/';
const chapters = await getRevisedBook();
const g01 = chapters.find(chapter => chapter.entry.id === 'G01')!;
const f01 = chapters.find(chapter => chapter.entry.id === 'F01')!;

test.use({ viewport: { width: 320, height: 800 }, reducedMotion: 'reduce' });

test('existing tables scroll by keyboard without moving the published caption or document', async ({ page }) => {
  await page.goto(at(first));
  const well = page.locator('article figure.reading-comparison__root').first();
  const caption = well.locator('figcaption');
  const region = well.getByRole('region');
  const table = region.getByRole('table');
  const source = g01.tree.children.find(node => node.type === 'table')!;
  await expect(table.getByRole('columnheader')).toHaveText(source.children[0].children.map(nodeText));
  const numbered = authoredCaption(source, g01.tree.children[g01.tree.children.indexOf(source) + 1]);
  expect(numbered).toBeDefined();
  await expect(caption).toHaveText(numbered!.text);
  await expect(table).toHaveAccessibleName(await caption.innerText());
  const geometry = await region.evaluate(element => ({
    width: element.clientWidth, scrollable: element.scrollWidth,
  }));
  expect(geometry.scrollable).toBeGreaterThan(geometry.width);
  const x = await caption.evaluate(element => element.getBoundingClientRect().x);
  await region.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => region.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
  expect(await caption.evaluate(element => element.getBoundingClientRect().x)).toBe(x);
  expect(await page.evaluate(() => ({
    x: scrollX,
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
  }))).toEqual({ x: 0, overflow: false });
  await page.keyboard.press('Tab');
  await expect(region).not.toBeFocused();
});

test('source code stays keyboard-scrollable and clipboard refusal exposes selected original text', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          document.dispatchEvent(new CustomEvent('test:clipboard', { detail: text }));
          if (document.documentElement.hasAttribute('data-test-deny-clipboard')) {
            throw new Error('Denied for this local test');
          }
        },
      },
    });
  });
  await page.goto(at(second));
  const well = page.locator('article figure.reading-code__root').first();
  const pre = well.locator('pre');
  const source = f01.tree.children.find(node => node.type === 'code')!;
  await expect(pre.locator('code')).toHaveJSProperty('textContent', source.value);
  await pre.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => pre.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
  expect(await page.evaluate(() => ({
    x: scrollX,
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
  }))).toEqual({ x: 0, overflow: false });
  await page.evaluate(() => {
    document.addEventListener('test:clipboard', event => {
      document.documentElement.dataset.testCopied = (event as CustomEvent<string>).detail;
    }, { once: true });
  });
  const copy = well.getByRole('button', { name: '复制文本', exact: true });
  await copy.press('Enter');
  await expect(well.getByRole('status')).toHaveText('已复制');
  expect(await page.evaluate(() => document.documentElement.dataset.testCopied)).toBe(source.value);
  await page.evaluate(() => document.documentElement.setAttribute('data-test-deny-clipboard', ''));
  await copy.press('Enter');
  const fallback = well.getByRole('textbox', { name: '请选择文本并手动复制' });
  await expect(fallback).toBeFocused();
  await expect(fallback).toHaveValue(source.value);
  const selection = await fallback.evaluate(element => {
    if (!(element instanceof HTMLTextAreaElement)) throw new Error('Expected a manual-copy textarea');
    return [element.selectionStart, element.selectionEnd];
  });
  expect(selection).toEqual([0, source.value.length]);
});
