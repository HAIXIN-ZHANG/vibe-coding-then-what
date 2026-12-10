import { test as base, expect, type Page } from '@playwright/test';
import { withBasePath } from '../../site/config/deployment.ts';
import { expectVisibleKeyboardFocus } from './support/reading-assertions.ts';

const at = (path: string) => withBasePath(path, process.env.NEXT_PUBLIC_BASE_PATH);
const test = base.extend<{ health: void }>({ health: [async ({ page }, use) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await use(undefined); expect(errors).toEqual([]);
}, { auto: true }] });

async function chapter(page: Page) {
  await page.goto(at('/zh/read/browser-foundations/'));
  await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
}

async function measurePassage(page: Page) {
  await page.evaluate(() => new Promise<number>(resolve => window.requestAnimationFrame(() => window.requestAnimationFrame(resolve))));
  return page.evaluate(() => {
    const readableTop = Math.max(0, ...[...document.querySelectorAll('.site-header, .reading-tools')]
      .filter(element => window.getComputedStyle(element).position === 'sticky')
      .map(element => element.getBoundingClientRect().bottom));
    const visible = [...document.querySelectorAll('.chapter-prose > p, .chapter-note-pair > p')].flatMap((paragraph, index) => {
      const bounds = paragraph.getBoundingClientRect();
      if (bounds.bottom <= readableTop || bounds.top >= window.innerHeight) return [];
      const range = document.createRange();
      range.selectNodeContents(paragraph);
      const readable = [...range.getClientRects()].some(rect => rect.bottom > readableTop && rect.top < window.innerHeight);
      if (!readable) return [];
      return [{
        index, offset: bounds.top - readableTop,
        lineHeight: Number.parseFloat(window.getComputedStyle(paragraph).lineHeight),
      }];
    });
    return { visible, scrollY: window.scrollY };
  });
}

test('keyboard disclosure retains the same reading passage and visible return focus', async ({ page }, testInfo) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await chapter(page);
    await page.evaluate(() => window.scrollTo(0, 600));
    const trigger = page.locator('.reader-contents .reader-dock-action');
    await trigger.focus();
    const before = await measurePassage(page);
    const passage = before.visible[0];
    expect(passage).toBeDefined();
    await trigger.press('Enter');
    await expect(page.getByRole('region', { name: '本书信息' })).toBeVisible();
    await page.keyboard.press('Escape');
    const after = await measurePassage(page);
    await expectVisibleKeyboardFocus(trigger);
    const same = after.visible.find(paragraph => paragraph.index === passage.index);
    expect(same).toBeDefined();
    expect(Math.abs(same!.offset - passage.offset)).toBeLessThanOrEqual(passage.lineHeight + 1);
    await testInfo.attach(`reader-disclosure-${width}`, { body: JSON.stringify({ before, after }), contentType: 'application/json' });
  }
});

test('reader disclosure icon and full-sized keyboard targets remain recognizable', async ({ page }) => {
  await page.setViewportSize({ width: 1261, height: 900 });
  await chapter(page);
  for (const width of [1261, 1188, 390]) {
    await page.setViewportSize({ width, height: 900 });
    const summary = page.locator('.reader-contents .reader-dock-action');
    const image = summary.locator('.reading-disclosure-icon');
    await expect(image).toBeVisible();
    const appearance = await image.evaluate(element => {
      const icon = element.getBoundingClientRect(), control = element.closest('.reader-dock-action')!.getBoundingClientRect();
      const style = window.getComputedStyle(element);
      return { width: icon.width, height: icon.height, target: control.height, mask: style.maskImage, color: style.color, paint: style.backgroundColor };
    });
    expect(appearance.width).toBeGreaterThan(0);
    expect(appearance.height).toBeGreaterThan(0);
    expect(appearance.target).toBeGreaterThanOrEqual(44);
    expect(appearance.mask).toContain(at('/icons/reader/section-list.svg'));
    expect(appearance.paint).toBe(appearance.color);
  }
  const response = await page.request.get(at('/icons/reader/section-list.svg'));
  expect(response.status()).toBe(200);
  expect(await response.text()).toContain('<svg');
});

test('reading text and headings enlarge without clipping or page overflow', async ({ page }, testInfo) => {
  for (const width of [1261,390,320]) {
    await page.setViewportSize({ width, height: 900 }); await chapter(page);
    const metrics = () => page.evaluate(() => Object.fromEntries(['article','article h1','article h2'].map(selector => {
      const style = window.getComputedStyle(document.querySelector(selector)!); return [selector,parseFloat(style.fontSize)];
    })));
    const before = await metrics();
    expect(before['article h1']).toBeGreaterThanOrEqual(before['article h2']);
    expect(before['article h2']).toBeGreaterThanOrEqual(before.article);
    // Text amplification is deliberately separate from native browser zoom.
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    const after = await metrics();
    for (const role of Object.keys(before)) expect(after[role]).toBeGreaterThan(before[role]);
    await expect(page.locator('article h1')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`reading-amplified-${width}.png`) });
  }
});

test('reading actions retain forced-color focus and usable visible icons', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1261, height: 900 }); await chapter(page);
  const trigger = page.locator('.reader-dock .appearance-trigger'), search = page.locator('.reader-dock .search-trigger');
  await trigger.focus(); await trigger.press('Enter');
  await expect(page.locator('.reader-dock .appearance-panel')).toBeVisible();
  await page.getByRole('radio', { name: '深色', exact: true }).check();
  await page.keyboard.press('Escape'); await expect(trigger).toBeFocused();
  await page.emulateMedia({ forcedColors: 'active' });
  const outline = page.locator('.reader-contents .reader-dock-action');
  for (const control of [trigger, search, outline]) {
    await control.focus(); await control.press('Shift+Tab'); await page.keyboard.press('Tab');
    await expectVisibleKeyboardFocus(control);
  }
  const image = outline.locator('.reading-disclosure-icon');
  const forced = await image.evaluate(e => ({ paint:window.getComputedStyle(e).backgroundColor,color:window.getComputedStyle(e).color,adjust:window.getComputedStyle(e).forcedColorAdjust }));
  expect(forced.paint).not.toBe('rgba(0, 0, 0, 0)');
  await page.screenshot({ path:testInfo.outputPath('reader-forced-colors.png') });
  await outline.press('Enter');
  await expect(page.locator('.reader-wide-contents[data-open=true] .reader-current-chapter-outline nav')).toBeVisible();
  await page.keyboard.press('Escape');
  await expectVisibleKeyboardFocus(outline);
  await search.click(); await expect(page.getByRole('dialog')).toBeVisible(); await page.keyboard.press('Escape'); await expect(search).toBeFocused();
  await expect(page.getByText('Reading size',{exact:true})).toHaveCount(0);
});

test('non-reader localized footer identifies the approved author below the title', async ({ page }, testInfo) => {
  test.setTimeout(60_000);
  const routes = [
    { path:'/', locale:'en', title:'AI Wrote It. It Runs. Then What?', byline:'Jar & Prince Explore the World', feedback:'Questions & corrections' },
    { path:'/read/', locale:'en', title:'AI Wrote It. It Runs. Then What?', byline:'Author: Jar & Prince Explore the World', feedback:'Questions & corrections' },
    ...['/zh/','/zh/read/'].map(path => ({ path, locale:'zh', title:'AI 写完了，能跑，然后呢？', byline:'缸子太子与世界', feedback:'提问与纠错' })),
  ];
  const observations = [];
  for (const {width,theme} of [{width:320,theme:'light'},{width:390,theme:'dark'},{width:1261,theme:'light'}] as const) for (const [index, route] of routes.entries()) {
    await page.setViewportSize({ width, height:900 }); await page.emulateMedia({ colorScheme:theme });
    await page.goto(at(route.path)); await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
    expect(new URL(page.url()).pathname).toBe(at(route.path));
    const legacy = route.path === '/read/';
    const footer = page.locator(legacy ? '.site-footer' : '.v4-reader-footer');
    const title = footer.locator(legacy ? '.footer-identity > p:first-child' : '.v4-reader-footer-credits p:first-child > a');
    const byline = footer.locator(legacy ? '.footer-byline' : '.v4-reader-footer-credits p:first-child > span');
    await expect(footer).toBeVisible();
    await expect(title).toHaveText(route.title);
    await expect(byline).toHaveText(route.byline); await expect(byline.locator('a')).toHaveCount(0);
    const feedback = footer.getByRole('link', { name: route.feedback });
    await expect(feedback).toBeVisible();
    expect((await feedback.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await feedback.focus();
    await feedback.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expectVisibleKeyboardFocus(feedback);
    await expect(feedback).toHaveAttribute('href','https://github.com/HAIXIN-ZHANG/vibe-coding-then-what/issues');
    await expect(page.locator('.reading-attribution')).toHaveCount(0);
    async function measure() {
      return footer.evaluate(element => {
        const title = element.querySelector('.footer-identity > p:first-child, .v4-reader-footer-credits p:first-child > a');
        const byline = element.querySelector('.footer-byline, .v4-reader-footer-credits p:first-child > span')!;
        const feedback = element.querySelector('a[href$="/issues"]');
        const rect = (e: Element | null) => { const r=e!.getBoundingClientRect(); return { left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height }; };
        return { title:rect(title),byline:rect(byline),feedback:rect(feedback),font:window.getComputedStyle(byline).fontSize,
          overflow:document.documentElement.scrollWidth>window.innerWidth,bylineOverflow:byline.scrollWidth>byline.clientWidth };
      });
    }
    await footer.scrollIntoViewIfNeeded(); const geometry=await measure();
    expect(geometry.byline!.top).toBeGreaterThanOrEqual(geometry.title!.bottom);
    expect(geometry.overflow).toBe(false); expect(geometry.bylineOverflow).toBe(false);
    expect(geometry.byline!.left).toBeGreaterThanOrEqual(0); expect(geometry.byline!.right).toBeLessThanOrEqual(width);
    if (width<768) expect(geometry.feedback!.top).toBeGreaterThanOrEqual(geometry.byline!.bottom);
    observations.push({ width,theme,path:route.path,...geometry });
    await footer.screenshot({ path:testInfo.outputPath(`footer-${index}-${route.locale}-${theme}-${width}.png`) });
    if (width===320) {
      // Double actual text metrics; this tests text amplification, not native browser zoom.
      await footer.evaluate(element => {
        const metrics=[...element.querySelectorAll<HTMLElement>('p,a,.v4-reader-footer-credits span')].map(e=>({ e,size:parseFloat(window.getComputedStyle(e).fontSize),line:parseFloat(window.getComputedStyle(e).lineHeight) }));
        for (const { e,size,line } of metrics) { e.style.fontSize=`${size*2}px`; e.style.lineHeight=`${line*2}px`; }
      });
      const enlarged=await measure(); expect(parseFloat(enlarged.font)).toBeGreaterThan(parseFloat(geometry.font));
      expect(enlarged.byline!.top).toBeGreaterThanOrEqual(enlarged.title!.bottom);
      expect(enlarged.feedback!.top).toBeGreaterThanOrEqual(enlarged.byline!.bottom);
      expect(enlarged.overflow).toBe(false); expect(enlarged.bylineOverflow).toBe(false);
      await footer.screenshot({ path:testInfo.outputPath(`footer-${index}-${route.locale}-${theme}-320-amplified.png`) });
    }
  }
  await testInfo.attach('footer-locales-geometry',{ body:JSON.stringify(observations,null,2),contentType:'application/json' });
});
