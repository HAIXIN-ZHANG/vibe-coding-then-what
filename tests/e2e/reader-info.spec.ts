import { test as base, expect, type Page } from '@playwright/test';
import { withBasePath } from '../../site/config/deployment.ts';
import { expectUsableCredit, expectVisibleKeyboardFocus } from './support/reading-assertions.ts';
import { localEntries } from '../../site/content/local-edition.ts';

const at = (path: string) => withBasePath(path, process.env.NEXT_PUBLIC_BASE_PATH);
const chapter = '/zh/read/browser-foundations/';
const test = base.extend<{ health: void }>({ health: [async ({ page }, use) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type()==='error') errors.push(m.text()); });
  await use(undefined); expect(errors).toEqual([]);
}, { auto:true }] });

async function reader(page: Page) {
  await page.goto(at(chapter));
  await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced','true');
}
async function settleContents(page: Page) {
  const navigation = visibleNavigation(page);
  await expect(navigation).toBeVisible();
  // The sheet scales in and the desktop rail slides in before focus and target sizes settle.
  await navigation.evaluate(async nav => {
    const surface = nav.closest('dialog, .reader-wide-contents, .reading-disclosure-body')!;
    await Promise.all(surface.getAnimations().map(animation => animation.finished));
  });
}

async function info(page: Page) {
  await settleContents(page);
  await expect(page.locator('.site-footer')).toBeHidden();
  await expect(page.getByRole('contentinfo')).toHaveCount(0);
  await page.locator('.site-footer a').evaluate(e=>e.focus());
  expect(await page.locator('.site-footer a').evaluate(e=>document.activeElement===e)).toBe(false);
  const dock=page.getByRole('region',{name:'本书信息',exact:true});
  await expect(dock).toHaveCount(1);
  await expect(dock.locator('.book-info-label')).toHaveText('作者');
  await expect(dock.locator('.book-info-name')).toHaveText('缸子太子与世界');
  const feedback=dock.getByRole('link',{name:'提问与纠错',exact:true});
  await expect(feedback).toHaveAttribute('href','https://github.com/HAIXIN-ZHANG/vibe-coding-then-what/issues');
  await expectUsableCredit(dock);
  await expect(visibleNavigation(page)).not.toContainText('缸子太子与世界');
  await expect(page.locator('article')).toHaveAttribute('data-source-sha256',localEntries.find(entry => entry.id === 'F01')!.sha256);
  return {dock,feedback};
}

function visibleNavigation(page: Page) {
  return page.getByRole('navigation', { name: '全书导航', exact: true });
}

function contentsTrigger(page: Page) {
  return page.locator('.reader-contents .reader-dock-action');
}

async function tabToFeedback(page: Page) {
  await visibleNavigation(page).getByRole('link').last().focus();
  await page.keyboard.press('Tab');
  const feedback = page.getByRole('region', { name: '本书信息', exact: true })
    .getByRole('link', { name: '提问与纠错', exact: true });
  await expect(feedback).toBeFocused();
  await expect(feedback).toBeInViewport();
}

test('desktop book information stays outside the chapter links and is reachable at both ends of the book', async ({ page }, testInfo) => {
  for (const { width, theme } of [{ width: 1325, theme: 'light' }, { width: 1006, theme: 'dark' }] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ colorScheme: theme });
    await reader(page);
    const menu = contentsTrigger(page);
    const nav = visibleNavigation(page);
    await menu.press('Enter');
    const { dock, feedback } = await info(page);
    expect(await dock.evaluate(element => Boolean(element.previousElementSibling?.querySelector('nav[aria-label="全书导航"]') ||
      element.previousElementSibling?.matches('nav[aria-label="全书导航"]')))).toBe(true);
    await nav.locator('a').last().focus();
    await page.keyboard.press('Tab');
    await expect(feedback).toBeFocused();
    await expect(feedback).toBeInViewport();
    await feedback.press('Escape');
    await expectVisibleKeyboardFocus(menu);
    await page.locator('.chapter-pagination').scrollIntoViewIfNeeded();
    await menu.press('Enter');
    await settleContents(page);
    await nav.locator('a').last().focus();
    await page.keyboard.press('Tab');
    await expect(feedback).toBeFocused();
    await expect(feedback).toBeInViewport();
    await page.screenshot({ path: testInfo.outputPath(`reader-credit-end-${width}.png`) });
  }
});

test('short desktop disclosure scrolls and exposes enlarged book information to wheel and Tab', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1006, height: 360 });
  await reader(page);
  const summary = contentsTrigger(page);
  await summary.press('Enter');
  const { feedback } = await info(page);
  const panel = page.locator('.reader-contents .reading-disclosure-body');
  await panel.evaluate(element => {
    for (const entry of element.querySelectorAll<HTMLElement>('a, p')) {
      const styles = window.getComputedStyle(entry);
      entry.style.fontSize = `${parseFloat(styles.fontSize) * 2}px`;
      entry.style.lineHeight = `${parseFloat(styles.lineHeight) * 2}px`;
    }
  });
  const box = await panel.boundingBox();
  await page.mouse.move(box!.x + 50, box!.y + 60);
  await page.mouse.wheel(0, 10000);
  await expect(feedback).toBeInViewport();
  expect(await panel.evaluate(element => element.scrollTop)).toBeGreaterThan(0);
  await visibleNavigation(page).getByRole('link').last().focus();
  await page.keyboard.press('Tab');
  await expect(feedback).toBeFocused();
  await expect(feedback).toBeInViewport();
  await page.screenshot({ path: testInfo.outputPath('reader-credit-short-amplified.png') });
});

for(const javaScriptEnabled of [true,false]) test(`mobile chapter disclosure keeps information reachable with JavaScript ${javaScriptEnabled?'on':'off'}`,async({browser,baseURL},testInfo)=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled}),page=await context.newPage(),errors: string[]=[];
  page.on('pageerror',e=>errors.push(e.message)); page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  try {
    for(const {width,theme} of [{width:320,theme:'dark'},{width:390,theme:'light'}] as const) {
      await page.setViewportSize({width,height:844}); await page.emulateMedia({colorScheme:theme}); await page.goto(at(chapter));
      await expect(page.locator('.site-footer')).toBeHidden(); await expect(page.getByRole('contentinfo')).toHaveCount(0);
      if (javaScriptEnabled) await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced','true');
      const summary=contentsTrigger(page); await summary.click();
      const {dock,feedback}=await info(page);
      const panel=page.locator(javaScriptEnabled ? '.reader-v4-sheet[open] .reader-sheet-body' : '.reader-contents .reading-disclosure-body');
      await panel.locator('nav[aria-label="全书导航"] a').last().focus(); await page.keyboard.press('Tab'); await expect(feedback).toBeFocused(); await expect(feedback).toBeInViewport();
      expect(await panel.evaluate(e=>e.scrollTop)).toBeGreaterThan(0);
      expect(await dock.evaluate(e=>e.previousElementSibling?.querySelector('nav')?.getAttribute('aria-label'))).toBe('全书导航');
      await page.screenshot({path:testInfo.outputPath(`reader-info-${width}-${theme}-js-${javaScriptEnabled}.png`)});
      if(width===320){
        await panel.evaluate(e=>{
          const metrics=[...e.querySelectorAll<HTMLElement>('a,p,li,.book-info-label,.book-info-name')].map(e=>({e,size:parseFloat(window.getComputedStyle(e).fontSize),line:parseFloat(window.getComputedStyle(e).lineHeight)}));
          for(const {e,size,line} of metrics){e.style.fontSize=`${size*2}px`;e.style.lineHeight=`${line*2}px`;}
        });
        await panel.locator('nav[aria-label="全书导航"] a').last().focus();await page.keyboard.press('Tab');
        await expect(feedback).toBeFocused();await expect(feedback).toBeInViewport();
        expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
        await page.screenshot({path:testInfo.outputPath(`reader-info-320-${theme}-js-${javaScriptEnabled}-amplified.png`)});
      }
      if(javaScriptEnabled){await feedback.press('Escape');await expect(summary).toBeFocused();}
      else await summary.click();
      await expect(page.getByRole('region',{name:'本书信息'})).toHaveCount(0);
    }
    expect(errors).toEqual([]);
  } finally {await context.close();}
});

test('English directory retains its footer and opens the actual Chinese reader dock',async({page})=>{
  await page.setViewportSize({width:320,height:844});await page.goto(at('/read/'));
  await expect(page.getByRole('contentinfo').locator('.footer-byline')).toHaveText('Author: Jar & Prince Explore the World');
  await page.locator(`.available-chapters a[href="${at(chapter.replace('/zh/', '/'))}"]`).click();
  await page.locator('article aside a[hreflang="zh"]').click();
  await expect.poll(()=>new URL(page.url()).pathname).toBe(at(chapter));
  await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced','true');
  await contentsTrigger(page).click();await info(page);
});

test('credit and feedback remain readable and focusable in the desktop disclosure',async({page},testInfo)=>{
  for(const theme of ['light','dark'] as const){
    await page.setViewportSize({width:1261,height:900});await page.emulateMedia({colorScheme:theme});await reader(page);
    await contentsTrigger(page).press('Enter');
    const {dock,feedback}=await info(page);
    const lastChapter = visibleNavigation(page).getByRole('link').last();
    await tabToFeedback(page);
    await expectVisibleKeyboardFocus(feedback);
    await dock.screenshot({path:testInfo.outputPath(`credit-${theme}-focus.png`)});
    await dock.evaluate(e=>{
      const metrics=[...e.querySelectorAll<HTMLElement>('a,.book-info-label,.book-info-name')].map(e=>({e,size:parseFloat(window.getComputedStyle(e).fontSize),line:parseFloat(window.getComputedStyle(e).lineHeight)}));
      for(const{e,size,line}of metrics){e.style.fontSize=`${size*2}px`;e.style.lineHeight=`${line*2}px`;}
    });
    await expectUsableCredit(dock);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
    await expect(dock.locator('.book-info-name')).toBeVisible();
    await expect(feedback).toBeInViewport();
    await dock.screenshot({path:testInfo.outputPath(`credit-${theme}-amplified.png`)});
    await page.emulateMedia({forcedColors:'active'});await lastChapter.focus();await page.keyboard.press('Tab');
    await expectVisibleKeyboardFocus(feedback);
    const icon=feedback.locator('.book-info-icon'); await expect(icon).toBeVisible();
    expect(await icon.evaluate(e=>window.getComputedStyle(e).backgroundColor)).not.toBe('rgba(0, 0, 0, 0)');
    await dock.screenshot({path:testInfo.outputPath(`credit-${theme}-forced.png`)});
    await page.emulateMedia({forcedColors:'none'});
  }
});
