import { test, expect } from '@playwright/test';

test.describe('navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('shows brand and primary navigation actions', async ({ page }) => {
    const nav = page.getByRole('navigation', { name: 'Main navigation' });
    await expect(nav).toBeVisible();
    await expect(nav.getByText('JB RESEARCH')).toBeVisible();

    for (const label of ['Services', 'About', 'Contact']) {
      await expect(nav.getByRole('button', { name: label }).first()).toBeVisible();
    }
  });

  test('desktop nav actions scroll to each target section', async ({ page }) => {
    const targets = [
      { label: 'Services', id: '#services' },
      { label: 'About', id: '#about' },
      { label: 'Contact', id: '#contact' },
    ];

    for (const target of targets) {
      await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name: target.label }).first().click();
      await expect(page.locator(target.id)).toBeInViewport({ timeout: 5000 });
    }
  });

  test('mobile menu opens and closes after selecting section', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    const mobileToggle = page.locator('button[class*="md:hidden"]');
    await expect(mobileToggle).toBeVisible();
    await mobileToggle.click();

    const mobileServicesButton = page.locator('nav button:visible', { hasText: 'Services' });
    await expect(mobileServicesButton).toBeVisible();

    await mobileServicesButton.click();
    await expect(page.locator('#services')).toBeInViewport({ timeout: 5000 });
    await expect(page.locator('nav button:visible', { hasText: 'Services' })).toHaveCount(0);
  });
});
