import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const sitemap = readFileSync(new URL('../../public/sitemap.xml', import.meta.url), 'utf8');
const routes = [...new Set([
  ...Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => new URL(url).pathname),
  '/work/architecture-reference/explorer/',
])];

for (const route of routes) {
  test(`${route}: primary and existing inbound links resolve on the built site`, async ({ page, context, request }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(route);
    const nav = page.getByRole('navigation', { name: 'Main navigation' });
    const primary = [
      ['How it works', '#pipeline'], ['Work Portfolio', '#work'], ['Guides', '/guides/'], ['Contact', '#contact'],
    ];
    for (const [name, destination] of primary) {
      await expect(nav.getByRole('link', { name, exact: true })).toHaveAttribute('href',
        route === '/' || !destination.startsWith('#') ? destination : `/${destination}`, { timeout: 1500 });
    }
    const footer = page.getByRole('navigation', { name: 'Footer navigation' });
    const homeFragments = [['Engagements', '#offers'], ['About', '#about']];
    for (const [name, fragment] of homeFragments) {
      await expect(footer.getByRole('link', { name, exact: true })).toHaveAttribute('href', route === '/' ? fragment : `/${fragment}`);
    }
    const legacyLinks = await page.locator('main a[href="/#work"], main a[href="/#contact"]').evaluateAll(nodes => nodes.map(a => a.href));
    const expectedLegacy = /^\/work\/[^/]+\/$/.test(route) ? 2 :
      /^\/guides\/[^/]+\/$/.test(route) ? 1 : 0;
    expect(legacyLinks).toHaveLength(expectedLegacy);
    const guides = await request.get('/guides/');
    expect(guides.ok()).toBe(true);
    expect(await guides.text()).toContain('<main');
    const destinationPage = await context.newPage();
    const homeLinks = [...primary, ...homeFragments].filter(([, href]) => href.startsWith('#')).map(([, href]) => `/${href}`);
    for (const href of new Set([...legacyLinks, ...homeLinks])) {
      const url = new URL(href, page.url());
      const response = await destinationPage.goto(url.href);
      if (response) expect(response.ok()).toBe(true);
      await expect(destinationPage.locator(url.hash)).toHaveCount(1);
    }
  });
}
