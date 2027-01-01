import { test, expect } from '@playwright/test';

test('skip link moves keyboard focus to the main landmark', async ({ page }) => {
  await page.goto('/');
  const skipLink = page.getByRole('link', { name: 'Skip to content' });
  // React can finish drawing just after the load event; a Tab before that goes nowhere.
  await expect(skipLink).toBeAttached();
  await page.keyboard.press('Tab');
  await expect(skipLink).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
});

test('desktop navigation links update the URL and focus each destination', async ({ page }) => {
  await page.goto('/');
  const header = page.getByRole('banner');
  await expect(header.getByRole('link')).toHaveText(['JB Research Solutions', 'How it works', 'Work Portfolio', 'Guides', 'AI News', 'Contact']);
  for (const [name, hash] of [['JB Research Solutions', 'hero'], ['How it works', 'demo'], ['Contact', 'contact']]) {
    await header.getByRole('link', { name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp('#' + hash + '$'));
    await expect(page.locator('#' + hash)).toBeFocused();
    await expect(page.locator('#' + hash)).toBeInViewport();
  }
  await header.getByRole('link', { name: 'Work Portfolio', exact: true }).click();
  await expect(page).toHaveURL(/\/work\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'No AI-written code ships unchecked.' })).toBeVisible();
  await header.getByRole('link', { name: 'Guides', exact: true }).click();
  await expect(page).toHaveURL(/\/guides\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Guides' })).toBeVisible();
});

test('mobile menu closes, hands off keyboard focus, and has no horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const header = page.getByRole('banner');
  const nav = header.getByRole('navigation', { name: 'Main navigation' });
  const toggle = header.getByRole('button', { name: 'Open navigation menu' });
  await toggle.press('Enter');
  await expect(nav.getByRole('link', { name: 'Work Portfolio' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveCSS('border-top-left-radius', '8px');
  await expect(toggle).toHaveCSS('outline-style', 'solid');
  await toggle.press('Enter');
  const work = nav.getByRole('link', { name: 'Work Portfolio', exact: true });
  await page.keyboard.press('Tab');
  await expect(nav.getByRole('link', { name: 'How it works', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(work).toBeFocused();
  await expect(work).toHaveCSS('border-top-left-radius', '8px');
  await expect(work).toHaveCSS('outline-style', 'solid');
  await work.press('Enter');
  await expect(page).toHaveURL(/\/work\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'No AI-written code ships unchecked.' })).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
