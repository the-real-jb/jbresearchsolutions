import { test, expect } from '@playwright/test';

test('skip link moves keyboard focus to the main landmark', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
});

test('desktop navigation links update the URL and focus each destination', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  await expect(nav.getByRole('link')).toHaveText(['JB Research Solutions', 'Pipeline', 'Work', 'Engagements', 'About', 'Contact']);
  for (const [name, hash] of [['JB Research Solutions', 'hero'], ['Pipeline', 'pipeline'], ['Work', 'work'], ['Engagements', 'offers'], ['About', 'about'], ['Contact', 'contact']]) {
    await nav.getByRole('link', { name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp('#' + hash + '$'));
    await expect(page.locator('#' + hash)).toBeFocused();
    await expect(page.locator('#' + hash)).toBeInViewport();
  }
});

test('mobile menu closes, hands off keyboard focus, and has no horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  const toggle = nav.getByRole('button', { name: 'Open navigation menu' });
  await toggle.press('Enter');
  await expect(nav.getByRole('link', { name: 'Engagements' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveCSS('border-top-left-radius', '999px');
  await expect(toggle).toHaveCSS('outline-style', 'solid');
  await toggle.press('Enter');
  const engagement = nav.getByRole('link', { name: 'Engagements' });
  await page.keyboard.press('Tab');
  await expect(nav.getByRole('link', { name: 'Pipeline', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(nav.getByRole('link', { name: 'Work', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(engagement).toBeFocused();
  await expect(engagement).toHaveCSS('border-top-left-radius', '10px');
  await expect(engagement).toHaveCSS('outline-style', 'solid');
  await engagement.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#offers')).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
