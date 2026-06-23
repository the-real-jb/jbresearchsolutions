import { test, expect } from '@playwright/test';

test.describe('about section', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('renders about heading and key metrics', async ({ page }) => {
    const about = page.locator('#about');
    await about.scrollIntoViewIfNeeded();

    await expect(about.getByRole('heading', { level: 2 })).toContainText('JB RESEARCH');

    for (const stat of ['10+', '50+', '200+', '98%']) {
      await expect(about.getByText(stat, { exact: true })).toBeVisible();
    }
  });
});
