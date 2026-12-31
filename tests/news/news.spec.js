import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const path = '/news/';
const { entries } = JSON.parse(readFileSync(new URL('../../docs/research/ai-news.json', import.meta.url), 'utf8'));
const newestFirst = entries.toSorted((a, b) => b.date.localeCompare(a.date));

test('the news page is served, listed in the sitemap, and marked current in the navigation', async ({ page, request }) => {
  expect((await page.goto(path)).status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('AI news');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://jbresearchsolutions.com${path}`);
  await expect(page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'AI News', exact: true }))
    .toHaveAttribute('aria-current', 'page');
  const sitemap = await request.get('/sitemap.xml');
  expect(await sitemap.text()).toContain(`<loc>https://jbresearchsolutions.com${path}</loc>`);
});

test('every entry shows its date, summary and source, newest first', async ({ page }) => {
  await page.goto(path);
  const items = page.getByRole('main').getByRole('article');
  await expect(items.getByRole('heading', { level: 2 })).toHaveText(newestFirst.map(entry => entry.title));
  for (const [index, entry] of newestFirst.entries()) {
    const item = items.nth(index);
    await expect(item.locator('time')).toHaveAttribute('datetime', entry.date);
    await expect(item.locator('time')).toHaveText(/^[A-Z][a-z]+ \d{1,2}, \d{4}$/);
    await expect(item.getByText(entry.summary, { exact: true })).toBeVisible();
    await expect(item.getByRole('link')).toHaveAttribute('href', entry.source.url);
    await expect(item.getByRole('link')).toHaveText(`Source: ${entry.source.name}`);
  }
});

test('the work page ends with the three newest entries, each linked to its note on the news page', async ({ page }) => {
  await page.goto('/work/');
  const strip = page.getByRole('region', { name: 'What changed in agentic development' });
  const links = strip.getByRole('listitem').getByRole('link');
  await expect(links).toHaveText(newestFirst.slice(0, 3).map(entry => entry.title));
  await expect(strip.getByRole('listitem').locator('time')).toHaveText([/^[A-Z][a-z]{2} \d{1,2}$/, /^[A-Z][a-z]{2} \d{1,2}$/, /^[A-Z][a-z]{2} \d{1,2}$/]);
  await expect(strip.getByRole('link', { name: 'All AI news' })).toHaveAttribute('href', path);
  const hrefs = await links.evaluateAll(nodes => nodes.map(node => node.getAttribute('href')));
  await page.goto(path);
  for (const [index, href] of hrefs.entries()) {
    const [target, id] = href.split('#');
    expect(target).toBe(path);
    await expect(page.locator(`[id="${id}"]`).getByRole('heading')).toHaveText(newestFirst[index].title);
  }
});
