import { test, expect } from '@playwright/test';

test.describe('hero', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('renders hero heading, badge, and CTA buttons', async ({ page }) => {
    const hero = page.locator('#hero');

    await expect(page.getByRole('heading', { level: 1 })).toContainText('Transform Your');
    await expect(page.getByText('AI-Powered Solutions')).toBeVisible();
    await expect(hero.getByRole('button', { name: /explore services/i })).toBeVisible();
    await expect(hero.getByRole('button', { name: /get in touch/i })).toBeVisible();
  });

  test('hero CTA buttons navigate to services and contact sections', async ({ page }) => {
    const hero = page.locator('#hero');

    await hero.getByRole('button', { name: /explore services/i }).click();
    await expect(page.locator('#services')).toBeInViewport({ timeout: 5000 });

    await hero.getByRole('button', { name: /get in touch/i }).click();
    await expect(page.locator('#contact')).toBeInViewport({ timeout: 5000 });
  });
});
