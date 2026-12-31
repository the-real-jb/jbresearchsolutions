import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { auditPaint } from '../accessibility/signal-paint.js';

const sitemap = readFileSync(new URL('../../public/sitemap.xml', import.meta.url), 'utf8');
const routes = [...new Set([
  ...Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => new URL(url).pathname),
  '/work/architecture-reference/explorer/',
])];
const names = ['How it works', 'Work Portfolio', 'Guides', 'AI News', 'Contact'];
const widths = [320, 390, 768, 1440];
const navFor = page => page.getByRole('navigation', { name: 'Main navigation', includeHidden: true });
const linksFor = nav => nav.getByRole('link', { includeHidden: true });

test('explorer chrome uses the same tokens and retains its standalone CSP', async ({ page }) => {
  const tokens = ['surface-0', 'surface-1', 'surface-2', 'surface-band', 'text-1', 'text-2', 'text-3',
    'separator', 'control-edge', 'focus-ring', 'accent', 'accent-strong', 'on-accent', 'radius-input', 'radius-control', 'radius-pill'];
  const read = () => page.evaluate(names => names.map(name => getComputedStyle(document.documentElement)
    .getPropertyValue(`--${name}`).trim()), tokens);
  await page.goto('/');
  const journal = await read();
  expect(journal.every(Boolean)).toBe(true);
  await page.goto('/work/architecture-reference/explorer/');
  expect(await read()).toEqual(journal);
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute('content',
    "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src 'self'; base-uri 'none'; form-action 'none'");
});

async function checkFocus(locator) {
  await expect(locator).toBeFocused();
  const ring = await locator.evaluate(el => {
    const style = getComputedStyle(el);
    const swatch = document.createElement('span');
    swatch.style.color = 'var(--focus-ring)';
    el.append(swatch);
    const color = getComputedStyle(swatch).color;
    swatch.remove();
    return { visible: el.matches(':focus-visible'), style: style.outlineStyle,
      width: parseFloat(style.outlineWidth), neutral: style.outlineColor === color };
  });
  expect(ring).toMatchObject({ visible: true, style: 'solid', neutral: true });
  expect(ring.width).toBeGreaterThanOrEqual(2);
}

for (const route of routes) {
  for (const width of widths) {
    test(`${route} ${width}: shared header structure and current page`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      expect((await page.goto(route)).ok()).toBe(true);
      const header = page.getByRole('banner');
      await expect(header).toHaveCount(1, { timeout: 1500 });
      await expect(header.getByRole('link', { name: 'JB Research Solutions' })).toBeVisible();
      const nav = navFor(page);
      await expect(linksFor(nav)).toHaveText(names, { timeout: 1500 });
      expect(await header.locator(':scope > div > :is(a, button, nav)').evaluateAll(nodes => nodes.map(el => el.tagName)))
        .toEqual(['A', 'BUTTON', 'NAV']);
      const current = nav.locator('[aria-current]');
      await expect(current).toHaveCount(['/work/', '/news/'].includes(route) || route.startsWith('/guides/') ? 1 : 0);
      if (route.startsWith('/guides/')) await expect(current).toHaveText('Guides');
      if (['/work/', '/news/'].includes(route)) {
        await expect(current).toHaveText(route === '/work/' ? 'Work Portfolio' : 'AI News');
        await expect(current).toHaveAttribute('aria-current', 'page');
      }
      const toggle = header.getByRole('button', { name: 'Open navigation menu', includeHidden: true });
      if (width < 768) {
        await expect(toggle).toHaveCount(1);
        await toggle.click();
        const { findings } = await page.evaluate(auditPaint);
        expect(findings).toEqual({ text: [], edge: [], radius: [], human: [] });
      } else {
        await expect(toggle).toHaveCount(1);
        await expect(toggle).toBeHidden();
      }
      for (const link of await linksFor(nav).all()) await expect(link).toBeVisible();
      const footer = page.getByRole('contentinfo');
      await expect(footer).toHaveCount(1);
      const profile = footer.getByRole('link', { name: 'GitHub', exact: true });
      await expect(profile).toHaveAttribute('href', 'https://github.com/the-real-jb');
      await expect(profile).toHaveAttribute('rel', 'noopener');
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });

    test(`${route} ${width}: keyboard navigation, neutral focus and tap targets`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);
      const header = page.getByRole('banner');
      const brand = header.getByRole('link', { name: 'JB Research Solutions' });
      await expect(brand).toHaveCount(1, { timeout: 1500 });
      const skip = page.getByRole('link', { name: 'Skip to content' });
      await page.keyboard.press('Tab');
      if (await skip.count()) await page.keyboard.press('Tab');
      await checkFocus(brand);
      const controls = [brand];
      const toggle = header.getByRole('button', { name: /^(Open|Close) navigation menu$/ });
      const nav = navFor(page);
      if (width < 768) {
        await expect(toggle).toHaveAttribute('aria-expanded', 'false', { timeout: 1500 });
        await expect(toggle).toHaveAttribute('aria-controls', await nav.getAttribute('id'));
        await expect(nav).toBeHidden();
        await page.keyboard.press('Tab');
        await checkFocus(toggle);
        controls.push(toggle);
        await page.keyboard.press('Enter');
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      }
      for (const name of names) {
        const link = nav.getByRole('link', { name, exact: true });
        await expect(link).toHaveCount(1, { timeout: 1500 });
        await page.keyboard.press('Tab');
        await checkFocus(link);
        controls.push(link);
      }
      if (width < 768) {
        for (const control of controls) {
          const box = await control.boundingBox();
          expect(box.height).toBeGreaterThanOrEqual(44);
          expect(box.width).toBeGreaterThanOrEqual(44);
        }
        await page.keyboard.press('Escape');
        await expect(nav).toBeHidden();
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
        await checkFocus(toggle);
      }
    });
  }

  if (route !== '/') {
    test.describe(`${route} without JavaScript`, () => {
      test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 900 } });
      test('keeps every primary destination reachable', async ({ page }) => {
        await page.goto(route);
        const nav = navFor(page);
        await expect(linksFor(nav)).toHaveText(names, { timeout: 1500 });
        for (const link of await linksFor(nav).all()) await expect(link).toBeVisible();
      });
    });
  }
}
