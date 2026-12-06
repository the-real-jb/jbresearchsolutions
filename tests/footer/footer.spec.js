import { test, expect } from '@playwright/test';

test('footer links have destinations, including the contact privacy notice', async ({ page }) => {
  await page.goto('/');
  const footer = page.locator('footer');
  await expect(footer.getByText('JB Research Solutions', { exact: true })).toBeVisible();
  await expect(footer.getByText(new RegExp(new Date().getFullYear().toString()))).toBeVisible();
  await expect(footer.locator('a[href="#"], a[href=""]')).toHaveCount(0);
  await expect(footer.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/the-real-jb');
  await footer.getByRole('link', { name: 'Contact privacy' }).click();
  await expect(page.locator('#contact-privacy')).toBeInViewport();
});
