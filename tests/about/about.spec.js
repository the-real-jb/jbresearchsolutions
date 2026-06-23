import { test, expect } from '@playwright/test';

test.describe('about section', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('renders about heading and core metric stats and descriptions', async ({ page }) => {
    const about = page.locator('#about');
    await about.scrollIntoViewIfNeeded();

    await expect(about.getByRole('heading', { level: 2 })).toContainText('JB RESEARCH');

    const stats = [
      { description: 'Years Experience', value: '10+' },
      // { description: 'Clients Served', value: '50+' },
      { description: 'Projects Completed', value: '50+' },
      { description: 'Success Rate', value: '100%' },
    ];

    for (const stat of stats) {
      await expect(about.getByText(stat.value, { exact: true })).toBeVisible();
      await expect(about.getByText(stat.description, { exact: true })).toBeVisible();
    }
  });
});
