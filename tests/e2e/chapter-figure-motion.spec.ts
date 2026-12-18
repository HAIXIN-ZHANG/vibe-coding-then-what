import { scrollKeyOptions } from './support/keyboard-input.ts';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { withBasePath } from '../../site/config/deployment.ts';

test.use({ viewport: { width: 390, height: 844 } });

async function figureAtReadingPosition(page: Page) {
  await page.goto(withBasePath('/zh/read/browser-foundations/', process.env.NEXT_PUBLIC_BASE_PATH));
  const figure = page.locator('#chapter-figure-2-1');
  const trigger = figure.getByRole('link', { name: '查看大图 · 图 2-1', exact: true });
  await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await figure.evaluate(element => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await trigger.focus();
  const inline = figure.locator('.chapter-figure-content svg');
  const { scroll, origin } = await inline.evaluate(async element => {
    const geometry = () => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return { scroll: scrollY, origin: { x, y, width, height } };
    };
    let previous = geometry();
    for (let stable = 0; stable < 2;) {
      await new Promise(requestAnimationFrame);
      const current = geometry();
      stable = current.origin.width && current.origin.height && JSON.stringify(current) === JSON.stringify(previous) ? stable + 1 : 0;
      previous = current;
    }
    return previous;
  });
  const modal = figure.locator('dialog');
  const image = modal.locator('.chapter-figure-dialog-scroll svg');
  const passage = page.locator('#chapter-figure-2-1 + p[data-passage-section], #chapter-figure-2-1 + .chapter-figure-original + p[data-passage-section]');
  return { figure, trigger, scroll, origin, modal, image, passage };
}

async function observeFlight(modal: Locator, phase: 'opening' | 'closing') {
  // Observe the first actual transform before the click. A Playwright round trip
  // after opening may already be several spring frames late on a busy machine.
  return modal.evaluateHandle((element, expected) => {
    let observed: string | null = null;
    const done = new Promise<number[]>(resolve => {
      const flight = element.querySelector('.chapter-figure-flight')!;
      const positions: number[] = [];
      function sample() {
        if (!element.hasAttribute('data-figure-motion')) return resolve(positions);
        positions.push(flight.getBoundingClientRect().y);
        requestAnimationFrame(sample);
      }
      const observer = new MutationObserver(() => {
        if (element.getAttribute('data-figure-motion') !== expected) return;
        observed = expected;
        observer.disconnect();
        sample();
      });
      observer.observe(element, { attributes: true, attributeFilter: ['data-figure-motion'] });
    });
    return { phase: () => observed, done };
  }, phase);
}

async function timedMouseSwipe(page: Page, modal: Locator, x: number, y: number, destinationY: number, intervalMs: number) {
  const input = page.context().browser()?.browserType().name() === 'webkit' ? null : await page.context().newCDPSession(page);
  const start = Date.now() / 1000;
  const distance = 105;
  const send = async (type: 'mouseMoved' | 'mousePressed' | 'mouseReleased',
    offset: number, elapsedMs: number, held: boolean) => {
    // WebKit has no CDP clock. Pace the same mouse input against elapsed time.
    if (!input) {
      const remaining = elapsedMs - (Date.now() - start * 1000);
      if (remaining > 0) await page.waitForTimeout(remaining);
      if (type === 'mouseMoved') return page.mouse.move(x, y + offset);
      if (type === 'mousePressed') return page.mouse.down();
      return page.mouse.up();
    }
    return input.send('Input.dispatchMouseEvent', {
      type,
      x,
      y: y + offset,
      timestamp: start + elapsedMs / 1000,
      button: type === 'mouseMoved' && !held ? 'none' : 'left',
      buttons: held ? 1 : 0,
      force: held ? 0.5 : 0,
      clickCount: type === 'mouseMoved' ? 0 : 1,
    });
  };

  try {
    // Use browser-generated pointer events with fixed sample and release times.
    // Hover first so Chromium starts the drag at the intended hit target.
    await send('mouseMoved', 0, 0, false);
    await send('mousePressed', 0, 1, true);
    for (let step = 1; step <= 4; step++) {
      await send('mouseMoved', Math.round(distance * step / 4), intervalMs * step, true);
    }
    await expect(modal).toHaveAttribute('data-figure-motion', 'dragging');
    const flight = (await modal.locator('.chapter-figure-flight').boundingBox())!;
    expect(flight.y - destinationY).toBeCloseTo(distance, 0);
    await send('mouseReleased', distance, intervalMs * 4 + 12, false);
  } finally {
    await input?.detach();
  }
}

test('figure 2-1 springs between its real placements and remains reversible and scrollable', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const { figure, trigger, scroll, origin, modal, image, passage } = await figureAtReadingPosition(page);
  const readingWidth = await page.evaluate(() => document.documentElement.offsetWidth);
  const sampler = await observeFlight(modal, 'opening');
  // The zoom link covers the illustration. Exercise the actual centre of the SVG.
  const centre = { x: origin.x + origin.width / 2, y: origin.y + origin.height / 2 };
  expect(await trigger.evaluate((link, { x, y }) => link.contains(document.elementFromPoint(x, y)), centre)).toBe(true);
  await page.mouse.click(centre.x, centre.y);
  await expect.poll(() => sampler.evaluate(trace => trace.phase())).toBe('opening');
  const opening = await sampler.evaluate(({ done }) => done);
  await sampler.dispose();
  const destination = (await image.boundingBox())!;
  expect(opening.length).toBeGreaterThan(3);
  expect(Math.abs(opening[0] - origin.y)).toBeLessThan(12);
  expect(Math.abs(opening.at(-1)! - destination.y)).toBeLessThan(2);
  expect(Math.abs(origin.y - destination.y)).toBeGreaterThan(15);

  const zoom = modal.getByRole('button', { name: '放大至 150%', exact: true });
  const zoomViewport = modal.getByRole('region', { name: '图像滚动区' });
  await zoom.press('Enter');
  const zoomedWidth = (await image.boundingBox())!.width;
  const zoomGeometry = await zoomViewport.evaluate(viewport => {
    const art = viewport.querySelector('.chapter-figure-art')!;
    const contentWidth = (box: Element) => {
      const { paddingLeft, paddingRight } = getComputedStyle(box);
      return box.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
    };
    return { viewport: contentWidth(viewport), art: art.getBoundingClientRect().width, artContent: contentWidth(art) };
  });
  expect(zoomGeometry.viewport).toBeGreaterThan(0);
  // The padded art wrapper is 150% of the zoomed scrollport's content box.
  // Allow a single CSS pixel for clientWidth rounding.
  expect(Math.abs(zoomGeometry.art - zoomGeometry.viewport * 1.5)).toBeLessThanOrEqual(1);
  expect(Math.abs(zoomedWidth - zoomGeometry.artContent)).toBeLessThanOrEqual(1);
  expect(zoomedWidth).toBeGreaterThan(destination.width);
  await zoomViewport.focus();
  await page.keyboard.press('ArrowRight', scrollKeyOptions(page));
  await expect.poll(() => zoomViewport.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
  const documentWidths = await page.evaluate(() => ({
    viewport: innerWidth,
    layout: document.documentElement.offsetWidth,
    content: document.documentElement.scrollWidth,
    offset: document.documentElement.scrollLeft,
    windowOffset: scrollX,
  }));
  expect(documentWidths.viewport).toBe(390);
  expect(documentWidths.layout).toBeGreaterThan(0);
  expect(documentWidths.layout).toBeLessThanOrEqual(documentWidths.viewport);
  // While the modal locks scroll, clientWidth can include the reserved scrollbar gutter.
  expect(documentWidths.layout).toBe(readingWidth);
  expect(documentWidths.content).toBe(documentWidths.layout);
  expect(documentWidths.offset).toBe(0);
  expect(documentWidths.windowOffset).toBe(0);
  await modal.getByRole('button', { name: '全图' }).press('Enter');

  const strip = (await modal.locator('.chapter-figure-dialog-actions').boundingBox())!;
  const x = Math.round(strip.x + 12);
  const y = Math.round(strip.y + 22);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y - 40);
  await expect(modal).toHaveAttribute('data-figure-motion', 'dragging');
  const up = (await modal.locator('.chapter-figure-flight').boundingBox())!.y;
  expect(up - destination.y).toBeCloseTo(-14, 0);
  await page.mouse.move(x, y + 56);
  const down = (await modal.locator('.chapter-figure-flight').boundingBox())!.y;
  expect(down - destination.y).toBeCloseTo(56, 0);
  // Let pointer velocity decay while it is held, isolating the distance check.
  await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 100)));
  await page.mouse.up();
  await expect(modal).not.toHaveAttribute('data-figure-motion', /./);
  await expect(modal).toBeVisible();
  expect(await page.evaluate(() => document.getSelection()?.isCollapsed)).toBe(true);

  // The same 105 px pull rebounds at low velocity and dismisses at high velocity.
  const rebound = await observeFlight(modal, 'opening');
  await timedMouseSwipe(page, modal, x, y, destination.y, 250);
  await expect.poll(() => rebound.evaluate(trace => trace.phase())).toBe('opening');
  await rebound.dispose();
  await expect(modal).not.toHaveAttribute('data-figure-motion', /./);
  await expect(modal).toBeVisible();

  const returnSampler = await observeFlight(modal, 'closing');
  await timedMouseSwipe(page, modal, x, y, destination.y, 12);
  await expect.poll(() => returnSampler.evaluate(trace => trace.phase())).toBe('closing');
  const closing = await returnSampler.evaluate(({ done }) => done);
  await returnSampler.dispose();
  expect(closing.length).toBeGreaterThan(3);
  expect(Math.abs(closing.at(-1)! - origin.y)).toBeLessThan(2);
  await expect(modal).toBeHidden();
  await expect(trigger).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(scroll);
  await expect(figure).toHaveAttribute('data-figure-returned', 'true');
  expect(await passage.evaluate(element => getComputedStyle(element).backgroundColor)).not.toBe('rgba(0, 0, 0, 0)');
  await page.screenshot({ path: info.outputPath('return-390.png') });

  // Reverse a new opening before it settles, using the same keyboard close path.
  await trigger.press('Enter');
  await expect(modal).toHaveAttribute('data-figure-motion', 'opening');
  const flight = modal.locator('.chapter-figure-flight');
  await expect.poll(async () => Math.abs((await flight.boundingBox())!.y - origin.y)).toBeGreaterThan(9);
  const turning = (await flight.boundingBox())!.y;
  await page.keyboard.press('Escape');
  await expect(modal).toHaveAttribute('data-figure-motion', 'closing');
  const afterEscape = (await flight.boundingBox())!.y;
  expect(Math.abs(afterEscape - turning)).toBeLessThan(22);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y - 25);
  await expect(modal).toHaveAttribute('data-figure-motion', 'dragging');
  await page.mouse.up();
  await expect(modal).not.toHaveAttribute('data-figure-motion', /./);
  await expect(modal).toBeVisible();
  await modal.getByRole('button', { name: '关闭大图' }).press('Enter');
  await expect(modal).toBeHidden();
  await expect(trigger).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(scroll);
  await trigger.press('Enter');
  await expect(modal).not.toHaveAttribute('data-figure-motion', /./);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 150);
  await expect(modal).toHaveAttribute('data-figure-motion', 'dragging');
  const longDrag = (await flight.boundingBox())!.y - destination.y;
  expect(longDrag).toBeCloseTo(150, 0);
  // Hold the real mouse still so closing exercises distance alone.
  await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 100)));
  await page.mouse.up();
  await expect(modal).toHaveAttribute('data-figure-motion', 'closing');
  await expect(modal).toBeHidden();
  await expect(trigger).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(scroll);

  console.log(JSON.stringify({ originY: origin.y, destinationY: destination.y, openFrames: opening.length,
    closeFrames: closing.length, upward: up - destination.y, downward: down - destination.y,
    projectedDismissDistance: 105, longDrag, turning, afterEscape, reopenedWhileClosing: true, scroll }));
});

test('the same figure opens and closes immediately with reduced motion and returns to the passage', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const { figure, trigger, scroll, modal, image, passage } = await figureAtReadingPosition(page);
  const raw = withBasePath('/figures/browser-foundations/title-to-screen.svg', process.env.NEXT_PUBLIC_BASE_PATH);
  await expect(trigger).toHaveAttribute('href', raw);
  const response = await page.request.get(raw);
  expect(response.ok()).toBeTruthy();
  expect(response.headers()['content-type']).toMatch(/^image\/svg\+xml/);

  await trigger.press('Enter');
  expect(await modal.evaluate(element => (element as HTMLDialogElement).open)).toBe(true);
  await expect(modal).not.toHaveAttribute('data-figure-motion', /./);
  await expect(modal.locator('.chapter-figure-flight svg')).toHaveCount(0);
  await expect(image).toBeVisible();
  await expect(modal.getByRole('button', { name: '关闭大图' })).toBeFocused();
  await page.keyboard.press('Escape');
  expect(await modal.evaluate(element => (element as HTMLDialogElement).open)).toBe(false);
  await expect(trigger).toBeFocused();
  await expect(figure).toHaveAttribute('data-figure-returned', 'true');
  expect(await passage.evaluate(element => getComputedStyle(element).backgroundColor)).not.toBe('rgba(0, 0, 0, 0)');
  expect(await page.evaluate(() => scrollY)).toBe(scroll);
  await expect(figure).not.toHaveAttribute('data-figure-returned', 'true');
  expect(await passage.evaluate(element => getComputedStyle(element).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
  console.log(JSON.stringify({ reducedMotion: 'immediate', scroll, originalSvg: raw, staticTint: true }));
});
