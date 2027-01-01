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
      ['How it works', '#demo'], ['Work Portfolio', '/work/'], ['Guides', '/guides/'], ['AI News', '/news/'], ['Contact', '#contact'],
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
    const casePage = /^\/work\/[^/]+\/$/.test(route);
    const workLinks = [nav.getByRole('link', { name: 'Work Portfolio', exact: true }),
      footer.getByRole('link', { name: 'Selected work', exact: true })];
    if (casePage) workLinks.push(page.getByRole('main').getByRole('link', { name: 'Back to the case files', exact: true }));
    for (const link of workLinks) await expect(link).toHaveAttribute('href', '/work/');
    await expect(page.locator('a[href="#pipeline"], a[href="/#pipeline"]')).toHaveCount(0);
    await expect(page.locator('a[href="#work"], a[href="/#work"]')).toHaveCount(0);
    const contactLinks = await page.locator('main a[href="/#contact"]').evaluateAll(nodes => nodes.map(a => a.href));
    const expectedContact = casePage || route === '/work/' || /^\/guides\/[^/]+\/$/.test(route) ? 1 : 0;
    expect(contactLinks).toHaveLength(expectedContact);
    const guides = await request.get('/guides/');
    expect(guides.ok()).toBe(true);
    expect(await guides.text()).toContain('<main');
    const destinationPage = await context.newPage();
    expect((await destinationPage.goto('/work/')).status()).toBe(200);
    await expect(destinationPage.getByRole('heading', { level: 1, name: 'No AI-written code ships unchecked.' })).toBeVisible();
    const homeLinks = [...primary, ...homeFragments].filter(([, href]) => href.startsWith('#')).map(([, href]) => `/${href}`);
    for (const href of new Set([...contactLinks, ...homeLinks])) {
      const url = new URL(href, page.url());
      const response = await destinationPage.goto(url.href);
      if (response) expect(response.ok()).toBe(true);
      await expect(destinationPage.locator(url.hash)).toHaveCount(1);
    }
  });
}
