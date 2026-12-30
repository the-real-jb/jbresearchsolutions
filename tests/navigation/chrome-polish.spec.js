import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const sitemap = readFileSync(new URL('../../public/sitemap.xml', import.meta.url), 'utf8');
const routes = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => new URL(url).pathname);
const mobileRoutes = ['/', '/work/', '/work/obd-lab/', '/guides/model-routing/', '/work/architecture-reference/explorer/'];
const left = async locator => (await locator.boundingBox()).x;
const textLeft = locator => locator.evaluate(element => {
  const range = document.createRange();
  range.selectNodeContents(element);
  return range.getBoundingClientRect().left;
});
const expectAligned = (edges, description) => {
  expect(Math.max(...edges) - Math.min(...edges), `${description}: x=${edges.join(', ')}`).toBeLessThanOrEqual(1);
};

for (const route of routes) {
  for (const width of [768, 1440]) {
    test(`${route} ${width}: header, main content and footer share a left edge`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);
      const brand = page.getByRole('banner').getByRole('link', { name: 'JB Research Solutions', exact: true });
      const main = page.getByRole('main');
      const footer = page.getByRole('contentinfo').getByText('JB Research Solutions', { exact: true });
      const edges = [await left(brand), await left(main.getByRole('heading', { level: 1 })), await left(footer)];
      if (route === '/') edges.push(await left(main.locator('#contact').getByRole('heading', { level: 2 })));
      expectAligned(edges, 'wordmark, page heading, footer brand, and contact heading (Home only)');
    });
  }
}

for (const route of mobileRoutes) {
  test.describe(`${route} 390`, () => {
    test.use({ viewport: { width: 390, height: 900 } });

    test('the menu button names and shows the current action', async ({ page }) => {
      await page.goto(route);
      const toggle = page.getByRole('banner').getByRole('button');
      await expect(toggle).toHaveAccessibleName('Open navigation menu');
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(toggle).toHaveText('Menu');
      await toggle.press('Enter');
      await expect(toggle).toHaveAccessibleName('Close navigation menu', { timeout: 1500 });
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      await expect(toggle).toHaveText('Close');
      await toggle.click();
      await expect(toggle).toHaveAccessibleName('Open navigation menu');
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(toggle).toHaveText('Menu');
    });

    test('the open menu has an opaque background', async ({ page }) => {
      await page.goto(route);
      const header = page.getByRole('banner');
      await header.getByRole('button', { name: 'Open navigation menu' }).click();
      const nav = header.getByRole('navigation', { name: 'Main navigation' });
      const alpha = await nav.evaluate(element => {
        const context = document.createElement('canvas').getContext('2d');
        context.fillStyle = getComputedStyle(element).backgroundColor;
        context.fillRect(0, 0, 1, 1);
        return context.getImageData(0, 0, 1, 1).data[3] / 255;
      });
      expect(alpha).toBe(1);
      const panelTop = (await nav.boundingBox()).y;
      const headerBox = await header.boundingBox();
      expect(Math.abs(panelTop - (headerBox.y + headerBox.height)), 'no gap that exposes the page behind the menu').toBeLessThanOrEqual(1);
    });

    test('the Contact pill starts at the text links’ inset', async ({ page }) => {
      await page.goto(route);
      const header = page.getByRole('banner');
      await header.getByRole('button', { name: 'Open navigation menu' }).click();
      const nav = header.getByRole('navigation', { name: 'Main navigation' });
      const contact = nav.getByRole('link', { name: 'Contact', exact: true });
      const links = await Promise.all(['How it works', 'Work Portfolio', 'Guides', 'AI News']
        .map(name => textLeft(nav.getByRole('link', { name, exact: true }))));
      expectAligned([await left(contact), ...links], 'Contact pill and text links');
    });

    test('footer link text starts at the brand and copyright inset without shrinking targets', async ({ page }) => {
      await page.goto(route);
      const footer = page.getByRole('contentinfo');
      const links = footer.getByRole('navigation', { name: 'Footer navigation' }).getByRole('link');
      const brand = footer.getByText('JB Research Solutions', { exact: true });
      const note = footer.getByText(/^©/);
      expectAligned([await textLeft(brand), await textLeft(links.first()), await textLeft(note)], 'footer brand, links, and copyright');
      for (const link of await links.all()) {
        const box = await link.boundingBox();
        expect(box.width).toBeGreaterThanOrEqual(44);
        expect(box.height).toBeGreaterThanOrEqual(44);
      }
    });
  });
}
