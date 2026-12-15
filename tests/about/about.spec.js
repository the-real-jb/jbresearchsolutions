import { test, expect } from '@playwright/test';

test('shows the operator rather than unsupported success claims', async ({ page }) => {
  await page.goto('/#about');
  const about = page.locator('#about');
  await expect(about.getByRole('heading')).toContainText('James Bolding');
  await expect(about.locator('figure, img')).toHaveCount(0);
  await expect(about.getByText(/100%|50\+/)).toHaveCount(0);
});
