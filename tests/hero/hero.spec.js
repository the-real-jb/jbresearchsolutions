import { test, expect } from '@playwright/test';

test('the intro links to selected work and retains the page description', async ({ page }) => {
  await page.goto('/');
  const intro = page.getByTestId('intro-section');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await intro.getByRole('link', { name: 'See selected work' }).click();
  await expect(page).toHaveURL(/#work$/);
  await expect(page.getByTestId('selected-work-section')).toBeInViewport();
  await expect(page.locator('meta[name="description"]')).toHaveCount(1);
});
