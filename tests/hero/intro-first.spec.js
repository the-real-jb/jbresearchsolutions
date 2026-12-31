import { test, expect } from '@playwright/test';

for (const [width, height] of [[1440, 900], [390, 844]]) {
  test(`the offer and primary CTA are above the fold at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const intro = page.locator('#hero');
    await expect(intro.getByRole('heading', { level: 1, name: 'An agentic SDLC for the work your team keeps putting off' })).toBeInViewport({ ratio: 1 });
    await expect(intro.getByText(/AI agents audit everything first/)).toBeInViewport({ ratio: 1 });
    await expect(intro.getByRole('link', { name: "Tell me what's slowing you down" })).toBeInViewport({ ratio: 1 });
    await expect(intro.locator('.journal-button')).toHaveCount(1);
    await expect(intro.locator('dl, iframe, [data-testid^="selected-work-record-"]')).toHaveCount(0);
    if (width === 1440) await expect(intro.getByText('Release and watch', { exact: true })).toBeInViewport();
  });
}

test('primary CTA stays still under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const cta = page.getByRole('link', { name: "Tell me what's slowing you down" });
  await cta.hover({ position: { x: 10, y: 10 } });
  await expect(cta).toHaveCSS('transform', 'none');
  await expect(cta).toHaveCSS('transition-duration', '1e-05s');
});

test('the primary CTA is stable on touch and focuses the form', async ({ browser }) => {
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 390, height: 844 } });
  try {
    await page.goto('/');
    const cta = page.getByRole('link', { name: "Tell me what's slowing you down" });
    await cta.tap({ position: { x: 10, y: 10 } });
    await expect(page).toHaveURL(/#contact$/);
    await expect(page.getByTestId('contact-us-form')).toBeFocused();
    await expect(cta).toHaveCSS('transform', 'none');
  } finally {
    await page.close();
  }
});
