import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import type { Browser, Page } from '@playwright/test';

const coreRoutes = ['/', '/about/', '/consulting/', '/devai/', '/research/', '/resume/'];
const articleRoutes = ['/devai/hrm-architecture/', '/research/conformant-planning-manipulation/'];

interface LayoutShift extends PerformanceEntry {
  value: number;
  hadRecentInput: boolean;
}

interface FirstPaintProbe {
  heading?: Element | null;
  replaced?: boolean;
  fallback?: boolean;
  cls: number;
}

declare global {
  interface Window {
    firstPaintProbe: FirstPaintProbe;
  }
}

async function assertStyled(page: Page) {
  const result = await page.locator('#root[data-prerendered] main h1').evaluate((heading) => ({
    fontSize: parseFloat(getComputedStyle(heading).fontSize),
    weight: Number(getComputedStyle(heading).fontWeight),
    layout: getComputedStyle(document.querySelector('#root > div')!).display,
    overflow: document.documentElement.scrollWidth > window.innerWidth,
  }));
  assert.ok(result.fontSize >= 24 && result.weight >= 600 && result.layout === 'flex', JSON.stringify(result));
  assert.equal(result.overflow, false, 'horizontal overflow');
  const navigation = page.locator('#root nav').first();
  const toggle = page.getByRole('button', { name: 'Toggle navigation menu' });
  assert.ok(await navigation.isVisible() || await toggle.isVisible());
}

async function assertBackup(page: Page) {
  const grid = page.locator('#flagship');
  assert.equal(await grid.locator('article').count(), 6);
  const card = grid.locator('article').filter({ hasText: 'BackUp' });
  assert.equal(await card.count(), 1);
  assert.equal(await card.getByRole('link', { name: 'Open the live BackUp page' }).getAttribute('href'), 'https://arii.github.io/backup/app/');
  assert.equal(await card.getByRole('link', { name: 'Source Repo for BackUp on GitHub' }).getAttribute('href'), 'https://github.com/arii/backup');
  assert.equal(await page.locator('#smaller-tools').getByText('BackUp', { exact: true }).count(), 0);
  const image = card.getByRole('img', { name: /BackUp desktop posture coach/ });
  await image.scrollIntoViewIfNeeded();
  assert.equal(await image.evaluate((img) => getComputedStyle(img).opacity), '1');
  await page.waitForFunction(() => [...document.images].some((img) => /backup-app\.webp$/.test(img.currentSrc) && img.naturalWidth > 0));
  const schemas = await page.locator('script[type="application/ld+json"]').allTextContents();
  assert.ok(schemas.some((schema) => schema.includes('SoftwareApplication') && schema.includes('https://github.com/arii/backup')));
}

export async function checkFirstPaint(browser: Browser, siteUrl: (route: string) => string) {
  const screenshotDir = process.env.PRERENDER_SCREENSHOTS;
  if (screenshotDir) await fs.mkdir(screenshotDir, { recursive: true });
  for (const [device, viewport] of [
    ['desktop', { width: 1440, height: 900 }],
    ['mobile', { width: 390, height: 844 }],
  ] as const) {
    const withoutJs = await browser.newPage({ viewport, javaScriptEnabled: false, serviceWorkers: 'block' });
    for (const route of [...coreRoutes, ...articleRoutes]) {
      const response = await withoutJs.goto(siteUrl(route));
      assert.equal(response?.status(), 200, route);
      await assertStyled(withoutJs);
      if (route === '/devai/') await assertBackup(withoutJs);
      if (screenshotDir && (route === '/' || route === '/devai/')) {
        const view = route === '/' ? 'home' : 'devai';
        await withoutJs.screenshot({ path: `${screenshotDir}/${device}-${view}-no-js.png`, fullPage: true });
      }
    }
    await withoutJs.close();

    const page = await browser.newPage({ viewport, serviceWorkers: 'block' });
    await page.addInitScript(() => {
      const probe = window.firstPaintProbe = { cls: 0 } as FirstPaintProbe;
      let sessionStart = 0, lastEntry = 0, session = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as LayoutShift[]) {
          if (entry.hadRecentInput) continue;
          if (entry.startTime - lastEntry >= 1000 || entry.startTime - sessionStart >= 5000) {
            sessionStart = entry.startTime;
            session = 0;
          }
          lastEntry = entry.startTime;
          session += entry.value;
          probe.cls = Math.max(probe.cls, session);
        }
      }).observe({ type: 'layout-shift', buffered: true });
      new MutationObserver(() => {
        if (probe.heading && !probe.heading.isConnected) probe.replaced = true;
        if (document.querySelector('#root .animate-spin')) probe.fallback = true;
      }).observe(document, { childList: true, subtree: true });
    });
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (/hydrat|Minified React error #(418|423|425)/i.test(message.text())) errors.push(message.text());
    });

    for (const route of [...coreRoutes, ...articleRoutes]) {
      errors.length = 0;
      let releaseJs!: () => void;
      const gate = new Promise<void>((resolve) => { releaseJs = resolve; });
      await page.route('**/*.js', async (request) => {
        if (new URL(request.request().url()).origin === new URL(siteUrl(route)).origin) await gate;
        await request.continue();
      });
      try {
        await page.goto(siteUrl(route), { waitUntil: 'commit' });
        await assertStyled(page);
        await page.evaluate(() => { window.firstPaintProbe.heading = document.querySelector('main h1'); });
      } finally {
        releaseJs();
      }
      await page.waitForLoadState('load');
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      });
      const result = await page.evaluate(() => {
        const { cls, replaced, fallback } = window.firstPaintProbe;
        return { cls, replaced: !!replaced, fallback: !!fallback };
      });
      assert.deepEqual(errors, [], `${device} ${route} hydration errors`);
      assert.equal(result.replaced, false, `${device} ${route} replaced the prerendered heading`);
      assert.equal(result.fallback, false, `${device} ${route} showed a fallback`);
      assert.ok(result.cls < 0.05, `${device} ${route} CLS ${result.cls}`);
      if (route === '/devai/') await assertBackup(page);
      console.log(`${device} ${route} CLS ${result.cls.toFixed(4)}; styled HTML and clean hydration`);
      await page.unroute('**/*.js');
    }
    await page.close();
  }
}
