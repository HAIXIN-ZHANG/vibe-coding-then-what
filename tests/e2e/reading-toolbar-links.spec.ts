import { test as base, expect, type Locator, type Page } from '@playwright/test';
import { withBasePath } from '../../site/config/deployment.ts';
import { expectVisibleKeyboardFocus } from './support/reading-assertions.ts';
import { localEntries } from '../../site/content/local-edition.ts';

const at=(path: string): string=>withBasePath(path,process.env.NEXT_PUBLIC_BASE_PATH);
const route='/zh/read/browser-foundations/';
const test=base.extend<{ health: void }>({health:[async({page},use)=>{
  const errors: string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await use(undefined);expect(errors).toEqual([]);
},{auto:true}]});
const bodyLinks=['DOM，Document Object Model','web.dev 的关键路径说明'];

async function reader(page: Page,width=1188,theme: 'light' | 'dark'='light'){
  await page.setViewportSize({width,height:900});await page.emulateMedia({colorScheme:theme});await page.goto(at(route));
  await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced','true');
}
async function clearance(target: Locator, panelSelector?: string) {
  await expect.poll(() => target.evaluate((element, selector) => {
    const heading = element.getBoundingClientRect();
    const header = document.querySelector('.reader-header')!.getBoundingClientRect();
    const dock = document.querySelector('.reader-dock')!.getBoundingClientRect();
    const panel = selector ? document.querySelector(selector)!.getBoundingClientRect() : null;
    const clear = (box: DOMRect) => heading.top >= box.bottom - 1 || heading.bottom <= box.top + 1;
    return heading.top >= header.bottom - 1 && heading.bottom <= window.innerHeight &&
      clear(dock) && (!panel || clear(panel));
  }, panelSelector)).toBe(true);
}

test('nearby tools preserve native disclosure focus and stay reachable across widths',async({page},testInfo)=>{
  for(const {width,theme} of [{width:1188,theme:'light'},{width:390,theme:'dark'},{width:320,theme:'light'}] as const){
    await reader(page,width,theme);const status=page.locator('.chapter-context'),tools=page.locator('.reading-tools'),summary=page.locator('.reader-contents .reader-dock-action');
    await expect(status).toHaveText('中文 · 完整版');expect(await status.evaluate(e=>e.closest('.reading-tools'))).toBeNull();
    await expect(summary).toHaveAccessibleName('目录');expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const position=await page.evaluate(()=>window.scrollY),top=await page.locator('article').evaluate(e=>e.getBoundingClientRect().top);
    await summary.focus();
    await summary.press('Enter');
    await expect(page.locator('.reader-outline nav')).toBeVisible();
    if (width < 600) {
      const sheet = page.getByRole('dialog', { name: '目录', exact: true });
      await expectVisibleKeyboardFocus(sheet.getByRole('button', { name: '完成' }));
    } else {
      await expect(page.locator('.reader-contents details')).toHaveAttribute('open', '');
      await expectVisibleKeyboardFocus(summary);
    }
    expect(await page.locator('article').evaluate(e=>e.getBoundingClientRect().top)).toBe(top);
    expect(await page.evaluate(()=>window.scrollY)).toBe(position);
    await page.screenshot({path:testInfo.outputPath(`toolbar-${width}-${theme}-open.png`)});
    await page.keyboard.press('Escape');
    await expect(page.locator('.reader-outline nav')).toBeHidden();
    await expectVisibleKeyboardFocus(summary);
    await page.evaluate(()=>window.scrollTo(0,600));
    expect(await status.evaluate(e=>e.getBoundingClientRect().bottom)).toBeLessThan(0);
    await expect(tools).toBeInViewport();
    await page.screenshot({path:testInfo.outputPath(`toolbar-${width}-${theme}-scrolled.png`)});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  }
  await reader(page, 1261);
  const outline = page.locator('.reader-wide-contents');
  const summary = page.locator('[data-wide-contents-trigger]');
  await expect(summary).toBeInViewport();
  await summary.press('Enter');
  await expect(outline.locator('.reader-current-chapter-outline nav')).toBeVisible();
  await page.keyboard.press('Escape');
  await expectVisibleKeyboardFocus(summary);
});

test('real inline links preserve source text and readable focus in both themes',async({page},testInfo)=>{
  for(const theme of ['light','dark'] as const){
    await reader(page,1188,theme);
    for(const name of bodyLinks){
      const link=page.getByRole('link',{name,exact:true});await link.scrollIntoViewIfNeeded();
      const s=await link.evaluate(e=>{const s=window.getComputedStyle(e),p=window.getComputedStyle(e.parentElement!);return{font:s.fontSize,line:s.lineHeight,weight:s.fontWeight,parent:[p.fontSize,p.lineHeight,p.fontWeight],display:s.display,whiteSpace:s.whiteSpace,underline:s.textDecorationLine,text:e.textContent,next:e.nextSibling?.textContent};});
      expect([s.font,s.line,s.weight]).toEqual(s.parent);
      expect(s.display).toBe('inline');expect(s.whiteSpace).not.toBe('nowrap');expect(s.underline).toContain('underline');
      expect(s.text).toBe(name);await expect(link).toHaveAttribute('href',/^https:\/\//);
      if(name===bodyLinks[1])expect(s.next!.startsWith('区分了这两类依赖。')).toBe(true);
      await link.hover();await expect(link).toBeVisible();
      await page.mouse.move(1,1);await link.focus();await link.press('Shift+Tab');await page.keyboard.press('Tab');await expectVisibleKeyboardFocus(link);
    }
    await page.screenshot({path:testInfo.outputPath(`prose-link-${theme}-focus.png`)});
    await expect(page.locator('article')).toHaveAttribute('data-source-sha256',localEntries.find(entry => entry.id === 'F01')!.sha256);
  }
});

test('enlarged inline English and Chinese links wrap without chips, clipping or page overflow and remain visible in forced colors',async({page},testInfo)=>{
  await reader(page,320,'dark');
  const before=await page.getByRole('link',{name:bodyLinks[0],exact:true}).evaluate(e=>parseFloat(window.getComputedStyle(e).fontSize));
  await page.evaluate(()=>{document.documentElement.style.fontSize='200%';});
  for(const name of bodyLinks){
    const link=page.getByRole('link',{name,exact:true});await link.scrollIntoViewIfNeeded();
    const g=await link.evaluate(e=>({font:window.getComputedStyle(e).fontSize,bg:window.getComputedStyle(e).backgroundColor,rects:[...e.getClientRects()].map(r=>({left:r.left,right:r.right})),width:window.innerWidth}));
    expect(parseFloat(g.font)).toBeGreaterThan(before);expect(g.rects.length).toBeGreaterThan(1);
    for(const r of g.rects){expect(r.left).toBeGreaterThanOrEqual(0);expect(r.right).toBeLessThanOrEqual(g.width);}
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
    await page.screenshot({path:testInfo.outputPath(`link-320-amplified-${bodyLinks.indexOf(name)}.png`)});
  }
  await page.emulateMedia({forcedColors:'active'});const link=page.getByRole('link',{name:bodyLinks[1],exact:true});await link.focus();await link.press('Shift+Tab');await page.keyboard.press('Tab');
  expect(await link.evaluate(e=>window.getComputedStyle(e).textDecorationLine)).toBe('underline');
  await expectVisibleKeyboardFocus(link);
  await page.screenshot({path:testInfo.outputPath('prose-link-forced-colors.png')});
});

for(const javaScriptEnabled of [true,false])test(`direct fragments and open native outline clear the real enlarged toolbar with JavaScript ${javaScriptEnabled?'on':'off'}`,async({browser,baseURL},testInfo)=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled}),page=await context.newPage(),errors: string[]=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  try{
    for(const width of [1188,390,320]){
      await page.setViewportSize({width,height:900});await page.goto(at(route));
      if (javaScriptEnabled) await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
      const href=await page.locator('.reader-outline a').nth(1).getAttribute('href'),id=decodeURIComponent(href!.slice(1));
      await page.goto(`${at(route)}${href}`);const target=page.locator(`[id="${id}"]`);await expect(target).toBeFocused();await clearance(target);
      await page.evaluate(()=>{document.documentElement.style.fontSize='200%';});
      const summary=page.locator('.reader-contents .reader-dock-action');await summary.focus();await summary.press('Enter');
      const panel=page.locator(javaScriptEnabled && width < 600 ? 'dialog[data-sheet=contents]' : '.reader-contents .reading-disclosure-body');await expect(panel).toBeVisible();
      const next=page.locator('.reader-outline a').nth(2),nextId=decodeURIComponent((await next.getAttribute('href'))!.slice(1));
      await next.click();const destination=page.locator(`[id="${nextId}"]`);await expect(destination).toBeFocused();
      if(javaScriptEnabled)await expect(panel).toBeHidden();else await expect(panel).toBeVisible();
      await clearance(destination, javaScriptEnabled ? undefined : '.reader-contents .reading-disclosure-body');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
      await page.screenshot({path:testInfo.outputPath(`toolbar-fragment-${width}-js-${javaScriptEnabled}.png`)});
    }
    expect(errors).toEqual([]);
  }finally{await context.close();}
});
