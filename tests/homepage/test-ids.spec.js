import { test, expect } from '@playwright/test';

for (const width of [390, 1440]) {
  test(`only the contact flow needs a test ID on Home at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const form = page.getByTestId('contact-us-form');
    await expect(form.getByRole('button', { name: 'Send message' })).toBeVisible();
    expect(await page.locator('[data-testid]').evaluateAll(nodes => nodes.map(node => node.dataset.testid))).toEqual(['contact-us-form']);
  });
}
