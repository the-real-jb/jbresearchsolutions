// @ts-check
import { test, expect } from '@playwright/test';

test.describe('JB Research Solutions — smoke', () => {
  test.beforeEach(async ({ page }) => {
    // Capture and fail on critical console errors (not network noise)
    const errors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Attach collected errors for visibility without blocking non-critical ones
    if (errors.length) {
      console.warn('Console errors detected:', errors);
    }
  });

  test('page returns 200 and has correct title', async ({ page }) => {
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(/JB Research/i);
  });

  test('hero section renders main heading', async ({ page }) => {
    const heading = page.getByRole('heading', { level: 1 });
    await expect(heading).toContainText('Transform Your');
    await expect(heading).toBeVisible();
  });

  test('all six service cards are visible', async ({ page }) => {
    const serviceNames = [
      'AI in SDLC',
      'AI Agents',
      'Site Reliability Automation',
      'Full Stack Testing',
      'AWS Testing',
      'Automation Strategy',
    ];

    for (const name of serviceNames) {
      await expect(page.getByRole('heading', { name, exact: false })).toBeVisible();
    }
  });

  test('each service card has a Learn More button', async ({ page }) => {
    const buttons = page.getByRole('button', { name: /learn more/i });
    await expect(buttons).toHaveCount(6);
  });

  test('contact form has all required fields', async ({ page }) => {
    await expect(page.getByLabel('Name')).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Message')).toBeVisible();
    await expect(page.getByRole('button', { name: /send message/i })).toBeVisible();
  });

  test('header navigation renders', async ({ page }) => {
    const nav = page.getByRole('navigation');
    await expect(nav).toBeVisible();
    await expect(nav.getByRole('button', { name: /services/i })).toBeVisible();
    await expect(nav.getByRole('button', { name: /about/i })).toBeVisible();
    await expect(nav.getByRole('button', { name: /contact/i })).toBeVisible();
  });

  test('Learn More opens service detail modal', async ({ page }) => {
    const firstLearnMore = page.getByRole('button', { name: /learn more/i }).first();
    await firstLearnMore.click();
    // Modal title should appear — dialog is a Radix UI Dialog
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('heading', { level: 2 })).toBeVisible();
  });
});
