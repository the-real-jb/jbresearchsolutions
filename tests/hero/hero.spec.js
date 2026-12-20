import { test, expect } from '@playwright/test';

test('the hero has one heading and the demo replaces the old illustrations', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.getByText('Signal trace', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Illustrative trace, not a captured run.', { exact: true })).toHaveCount(0);
  await page.getByRole('link', { name: 'Try the demo' }).click();
  await expect(page).toHaveURL(/#demo$/);
  await expect(page.getByRole('heading', { name: 'How a change gets from request to release.' })).toBeInViewport();
});
