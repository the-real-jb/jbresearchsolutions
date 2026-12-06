import { test, expect } from '@playwright/test';

test('all three engagements and the standalone case study are accessible', async ({ page }) => {
  await page.goto('/');
  const offers = page.locator('#offers');
  await expect(offers.getByRole('article')).toHaveCount(3);
  for (const offer of ['Release QA Sprint', 'Playwright + CI Starter', 'AI Coding-Agent Evaluation']) {
    await expect(offers.getByRole('heading', { name: offer, exact: true })).toBeVisible();
    await expect(offers.getByRole('link', { name: 'Ask about ' + offer })).toHaveAttribute('href', /^mailto:/);
  }
  await page.getByRole('link', { name: 'Read the Market Mood case study' }).click();
  await expect(page).toHaveURL(/\/work\/market-mood\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('When a working dashboard hides a data failure');
  await expect(page.getByText(/does not claim that the proposed checks shipped/)).toBeVisible();
});

test('discovery files and social image are served as files, not homepage HTML', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.ok()).toBeTruthy();
  expect(robots.headers()['content-type']).toContain('text/plain');
  expect(await robots.text()).toContain('Sitemap: https://jbresearchsolutions.com/sitemap.xml');
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBeTruthy();
  expect(sitemap.headers()['content-type']).toContain('xml');
  expect(await sitemap.text()).toContain('<loc>https://jbresearchsolutions.com/work/market-mood/</loc>');
  const image = await request.get('/social-card.png');
  expect(image.ok()).toBeTruthy();
  expect(image.headers()['content-type']).toContain('image/png');
});
