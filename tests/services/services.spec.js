import { test, expect } from '@playwright/test';

test.describe('services section', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('renders all service cards and Learn More actions', async ({ page }) => {
    const serviceNames = [
      'AI in SDLC',
      'AI Agents',
      'Site Reliability Automation',
      'Full Stack Testing',
      'AWS Testing',
      'Automation Strategy',
    ];

    for (const name of serviceNames) {
      await expect(page.locator('#services').getByRole('heading', { name, exact: true })).toBeVisible();
    }

    await expect(page.getByRole('button', { name: /learn more/i })).toHaveCount(6);
  });

  test('opens and closes service detail modal', async ({ page }) => {
    await page.getByRole('button', { name: /learn more/i }).first().click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('heading', { level: 2 })).toBeVisible();
    await expect(dialog).toHaveAccessibleDescription(/Integrate artificial intelligence/);
    await expect(dialog.getByText(/How AI is incorporated/i)).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
  });

  test('automation strategy resources use safe external link attributes', async ({ page }) => {
    await page.getByRole('button', { name: /learn more/i }).nth(5).click();

    const dialog = page.getByRole('dialog');
    const resourceLinks = dialog.locator('a[href^="http"]');

    await expect(resourceLinks).toHaveCount(4);

    const count = await resourceLinks.count();
    for (let i = 0; i < count; i++) {
      const link = resourceLinks.nth(i);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noopener/);
      await expect(link).toHaveAttribute('rel', /noreferrer/);
    }
  });
});
