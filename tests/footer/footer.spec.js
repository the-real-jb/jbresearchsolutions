import { test, expect } from '@playwright/test';

test.describe('footer', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.locator('footer').scrollIntoViewIfNeeded();
  });

  test('shows brand and current-year copyright', async ({ page }) => {
    const footer = page.locator('footer');

    await expect(footer.getByText('JB RESEARCH', { exact: true })).toBeVisible();

    const year = new Date().getFullYear().toString();
    await expect(footer.getByText(new RegExp(year))).toBeVisible();
  });

  test('shows social links', async ({ page }) => {
    const footer = page.locator('footer');

    await expect(footer.getByRole('link', { name: /github/i })).toBeVisible();
    await expect(footer.getByRole('link', { name: /linkedin/i })).toBeVisible();
    await expect(footer.getByRole('link', { name: /twitter/i })).toBeVisible();
  });
});
