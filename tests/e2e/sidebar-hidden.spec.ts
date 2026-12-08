import { test as base, expect } from '@playwright/test';
import { withBasePath } from '../../site/config/deployment.ts';
import { chapterManifest, chapterPath } from '../../site/content/manifest.ts';
import { writeFile } from 'node:fs/promises';
import { expectCenteredReader } from './support/reading-assertions.ts';

const at=(path: string): string=>withBasePath(path,process.env.NEXT_PUBLIC_BASE_PATH);
const test=base.extend<{ health: void }>({health:[async({page},use)=>{
  const errors: string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await use(undefined);expect(errors).toEqual([]);
},{auto:true}]});

test('centered reading column survives reload, adjacent links and responsive navigation', async ({ page }, testInfo) => {
  test.setTimeout(60_000);
  const records = [];
  for (const { width, theme, mobileWidth } of [
    { width: 900, theme: 'light', mobileWidth: 320 },
    { width: 1161, theme: 'dark', mobileWidth: 390 },
    { width: 1440, theme: 'light', mobileWidth: 320 },
  ] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ colorScheme: theme });
    await page.goto(at(chapterPath(chapterManifest[0])));
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    const opening = await expectCenteredReader(page);
    await page.reload();
    expect(await expectCenteredReader(page)).toEqual(opening);
    for (const entry of chapterManifest.slice(1)) {
      await page.locator('.chapter-pagination a[rel="next"]').click();
      await expect.poll(() => new URL(page.url()).pathname).toBe(at(chapterPath(entry)));
      await expect(page.locator('article')).toHaveAttribute('data-source-sha256', entry.sha256);
      records.push({ width, theme, id: entry.id, ...await expectCenteredReader(page) });
    }
    await page.setViewportSize({ width: mobileWidth, height: 844 });
    await expectCenteredReader(page);
    const menu = page.locator('.reader-contents summary');
    await menu.press('Enter');
    await expect(page.getByRole('region', { name: '本书信息', exact: true })).toBeVisible();
    await menu.press('Escape');
    await expect(menu).toBeFocused();
    await page.setViewportSize({ width, height: 900 });
    await expect(menu).toBeFocused();
    await expectCenteredReader(page);
  }
  const path = testInfo.outputPath('centered-reader-geometry.json');
  await writeFile(path, JSON.stringify(records, null, 2));
  await testInfo.attach('centered-reader-geometry', { path, contentType: 'application/json' });
});
