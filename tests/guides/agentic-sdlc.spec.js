import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

const route = '/guides/agentic-sdlc/';
const sectionIds = [
  'what-is-an-agent', 'models', 'orchestration', 'request-to-release', 'dev-team',
  'soul-md', 'agents-md', 'improvements', 'token-costs', 'faq',
];

test('serves the primer, lists it in the sitemap, and navigates to every section', async ({ page, request }) => {
  const response = await page.goto(route);
  expect(response.status()).toBe(200);
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.status()).toBe(200);
  expect(await sitemap.text()).toContain(`<loc>https://jbresearchsolutions.com${route}</loc>`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  const sections = page.locator('main article > section');
  await expect(sections).toHaveCount(sectionIds.length);
  expect(await sections.evaluateAll(elements => elements.map(section => section.id))).toEqual(sectionIds);

  const links = page.getByRole('navigation', { name: 'On this page' }).getByRole('link');
  expect(await links.evaluateAll(anchors => anchors.map(anchor => anchor.getAttribute('href'))))
    .toEqual(sectionIds.map(id => `#${id}`));
  for (const [index, id] of sectionIds.entries()) {
    await links.nth(index).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(`${route}#${id}`);
    const section = page.locator(`#${id}`);
    await expect(section).toBeFocused();
    await expect(section.getByRole('heading', { level: 2 })).toBeInViewport();
  }
});

test('does not add data-testid attributes to the primer', async ({ page }) => {
  const response = await page.goto(route);
  expect(response.status()).toBe(200);
  await expect(page.locator('[data-testid]')).toHaveCount(0);
});

test('keeps horizontal scrolling inside the keyboard-accessible team table at 390px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(route);
  const team = page.locator('#dev-team');
  const region = team.getByRole('region', { name: /team roles/i });
  await expect(region.getByRole('table', { name: 'Roles in a hypothetical agentic dev team' })).toBeVisible();
  await expect(region.getByRole('columnheader')).toHaveCount(5);
  await expect(region.getByRole('rowheader')).toHaveCount(10);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

  await team.getByRole('link', { name: 'model catalog' }).focus();
  await page.keyboard.press('Tab');
  await expect(region).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => region.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
  expect(await page.evaluate(() => window.scrollX)).toBe(0);
});

test('does not include private identifiers or the draft banner in the served HTML', async ({ request }) => {
  const response = await request.get(route);
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).not.toMatch(/James|Bolding|gametime|\/Users\/|\.hermes|hermes_cli|DRAFT for owner approval/i);
});

test('Hermes documentation links appear in the primer source ledger', async ({ page }) => {
  const sources = await readFile(new URL('../../docs/research/agentic-sdlc-primer-sources.md', import.meta.url), 'utf8');
  const sourceRefs = new Set(sources.match(/(?:https:\/\/hermes-agent\.nousresearch\.com)?\/docs[^\s;|,)`]*/g));
  await page.goto(route);
  const links = await page.locator('a[href]').evaluateAll(anchors => anchors.map(anchor => anchor.href));
  const hermesLinks = [...new Set(links)].map(href => new URL(href))
    .filter(url => url.hostname === 'hermes-agent.nousresearch.com');
  expect(hermesLinks.length).toBeGreaterThan(0);
  for (const url of hermesLinks) {
    const relative = `${url.pathname}${url.search}${url.hash}`;
    expect(sourceRefs.has(url.href) || sourceRefs.has(relative), url.href).toBe(true);
  }
});

test('has the iterate-on-the-process subsection in section 4 and no pitfalls links', async ({ page }) => {
  await page.goto(route);
  const iterate = page.locator('#request-to-release #iterate-on-the-process');
  const heading = page.getByRole('heading', {
    level: 3, name: 'Iterate on the process, not just the code', exact: true,
  });
  await expect(iterate.and(heading)).toHaveCount(1);
  await expect(page.locator('a[href*="/guides/pitfalls/"]')).toHaveCount(0);
  await expect(page.locator('a[href="/guides/risks/"]')).toHaveCount(1);
});
