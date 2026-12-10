import { expect, type Page, type Locator } from '@playwright/test';

// Compare the article with its actual containing box, including a classic scrollbar gutter.
export async function expectCenteredReader(page: Page) {
  const toggles = page.locator('.reader-contents .reader-dock-action');
  await expect(toggles.first()).toBeVisible();
  const geometry = await page.evaluate(() => {
    const layout = document.querySelector('.chapter-layout')!;
    const article = layout.querySelector('.chapter-prose')!;
    const rect = (element: Element) => {
      const { left, right, width, height } = element.getBoundingClientRect();
      return { left, right, width, height };
    };
    return { layout: rect(layout), article: rect(article), heading: rect(article.querySelector('h1')!),
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth };
  });
  expect(geometry.article.width).toBeGreaterThan(0);
  expect(geometry.article.width).toBeLessThanOrEqual(640);
  expect((geometry.article.left + geometry.article.right) / 2).toBeCloseTo((geometry.layout.left + geometry.layout.right) / 2, 0);
  expect(geometry.heading.left).toBeGreaterThanOrEqual(geometry.layout.left);
  expect(geometry.heading.right).toBeLessThanOrEqual(geometry.layout.right);
  expect(geometry.overflow).toBe(false);
  return geometry;
}

export async function expectVisibleKeyboardFocus(control: Locator) {
  await expect(control).toBeFocused();
  expect(await control.evaluate(element => {
    const style = window.getComputedStyle(element);
    const color = style.outlineColor;
    const transparent = color === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(color);
    return !['none', 'hidden'].includes(style.outlineStyle) && parseFloat(style.outlineWidth) > 0 && !transparent;
  }), 'keyboard focus must have a visible indicator').toBe(true);
}

// The credit may wrap or change typography, but its text and actual action must remain bounded.
export async function expectUsableCredit(dock: Locator) {
  await expect(dock).toBeVisible();
  const geometry = await dock.evaluate(element => {
    const bounds = element.getBoundingClientRect();
    const rect = (e: Element) => { const r = e.getBoundingClientRect(); return { left:r.left,right:r.right,width:r.width,height:r.height }; };
    const name = element.querySelector('.book-info-name'), feedback = element.querySelector('a');
    const range = document.createRange(); range.selectNodeContents(name!);
    return { dock:rect(element), feedback:rect(feedback!), name:rect(name!),
      text:[...range.getClientRects()].map(r => ({left:r.left,right:r.right})),
      clipped:element.scrollWidth > element.clientWidth,
      overflow:document.documentElement.scrollWidth > document.documentElement.clientWidth,
      left:bounds.left,right:bounds.right };
  });
  expect(geometry.clipped).toBe(false); expect(geometry.overflow).toBe(false);
  expect(geometry.feedback.height).toBeGreaterThanOrEqual(44);
  for (const box of [geometry.feedback,geometry.name]) {
    expect(box.width).toBeGreaterThan(0);
    expect(box.left).toBeGreaterThanOrEqual(geometry.left);
    expect(box.right).toBeLessThanOrEqual(geometry.right);
  }
  expect(geometry.text.length).toBeGreaterThan(0);
  for (const line of geometry.text) {
    expect(line.left).toBeGreaterThanOrEqual(geometry.left);
    expect(line.right).toBeLessThanOrEqual(geometry.right);
  }
  return geometry;
}
