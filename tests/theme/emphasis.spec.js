import { expect, test } from '@playwright/test';
import { routes, visit } from '../accessibility/signal-room.js';

const css = (locator, property) => locator.evaluate((node, name) => getComputedStyle(node).getPropertyValue(name), property);
const token = (page, name) => page.evaluate(value => {
  const probe = document.createElement('i');
  probe.style.color = `var(${value})`;
  document.body.append(probe);
  const { color } = getComputedStyle(probe);
  probe.remove();
  return color;
}, name);

test('no page heading is larger than 62px, section heading 38px or body text 17px', async ({ page, request }) => {
  for (const path of await routes(request)) {
    await visit(page, path, 1440);
    const largest = await page.evaluate(() => Object.fromEntries(['h1', 'h2', 'h3', 'main p, main li'].map(selector => [selector,
      Math.max(0, ...[...document.querySelectorAll(selector)].filter(node => !node.matches('.lead, .hero-deck'))
        .map(node => parseFloat(getComputedStyle(node).fontSize)))])));
    expect.soft(largest.h1, `${path} h1`).toBeLessThanOrEqual(62);
    expect.soft(largest.h2, `${path} h2`).toBeLessThanOrEqual(38);
    expect.soft(largest.h3, `${path} h3`).toBeLessThanOrEqual(24);
    expect.soft(largest['main p, main li'], `${path} text`).toBeLessThanOrEqual(17);
  }
});

for (const scheme of ['light', 'dark']) {
  test(`the header marks Contact loudly and the current page quietly in the ${scheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    for (const path of ['/work/', '/guides/', '/news/']) {
      await visit(page, path, 1440);
      const banner = page.getByRole('banner');
      const current = banner.locator('.journal-navlink[aria-current]');
      await expect(current).toHaveCount(1);
      expect.soft(await css(current, 'background-color'), path).toBe(await token(page, '--accent-soft'));
      expect.soft(await css(current, 'font-weight'), path).toBe('700');
      expect.soft(await css(banner.getByRole('link', { name: 'Contact', exact: true }), 'background-color'), path).toBe(await token(page, '--accent'));
      const other = banner.locator('.journal-navlink:not([aria-current])').first();
      expect.soft(await css(other, 'background-color'), path).toBe('rgba(0, 0, 0, 0)');
    }
  });
}

test('Home fills one offer and one work action, and keeps the rest quiet', async ({ page }) => {
  await visit(page, '/', 1440);
  const accent = await token(page, '--accent');
  const fills = nodes => nodes.map(node => getComputedStyle(node).backgroundColor);
  const offers = await page.locator('#offers article').evaluateAll(fills);
  expect(offers.map(fill => fill === accent)).toEqual([true, false, false]);
  const actions = await page.locator('#work .proof-links a').evaluateAll(fills);
  expect(actions.map(fill => fill === accent)).toEqual([true, false, false]);
});

test('the work page skip link appears on focus and moves focus to the content', async ({ page }) => {
  await visit(page, '/work/', 390);
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await page.keyboard.press('Tab');
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
});
