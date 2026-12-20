import { test, expect } from '@playwright/test';

test('the byline identifies the operator without unsupported success claims', async ({ page }) => {
  await page.goto('/#about');
  const about = page.locator('#contact #about');
  await expect(about).toBeInViewport();
  await expect(about).toHaveText('I’m a software quality engineer based in Greenville, South Carolina.');
  await expect(about.locator('figure, img')).toHaveCount(0);
  await expect(about).not.toContainText(/trading platform|100%|50\+/);
});
