import { test, expect } from '@playwright/test';

test('homepage explains the offering and links to email and sample work', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('#hero');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('From tangled workflows to verified features.');
  await expect(hero.getByRole('link', { name: 'Try the architecture explorer' })).toHaveAttribute('href', '#live-demo');
  await expect(hero.getByRole('link', { name: 'Request a QA Sprint' })).toHaveAttribute('href', /^mailto:jb@jbresearchsolutions\.com\?subject=/);
  await hero.getByRole('link', { name: 'See Sample Work' }).click();
  await expect(page).toHaveURL(/#work$/);
  await expect(page.locator('#work')).toBeInViewport();
  await expect(page.locator('meta[name="description"]')).toHaveCount(1);
});
