import { test, expect } from '@playwright/test';

for (const [width, height] of [[1440, 900], [390, 844]]) {
  test(`the offer and primary CTA are above the fold at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const intro = page.locator('#hero');
    await expect(intro.getByRole('heading', { level: 1, name: 'Ship AI-written code you can actually trust.' })).toBeInViewport({ ratio: 1 });
    await expect(intro.getByText(/I set up a team of AI agents/)).toBeInViewport({ ratio: 1 });
    await expect(intro.getByRole('link', { name: 'Tell me about your team' })).toBeInViewport({ ratio: 1 });
    await expect(intro.locator('.journal-button')).toHaveCount(1);
    await expect(intro.locator('dl, iframe, [data-testid^="selected-work-record-"]')).toHaveCount(0);
    if (width === 1440) await expect(intro.getByText('A team built for your stack')).toBeInViewport();
  });
}

test('primary CTA stays still under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const cta = page.getByRole('link', { name: 'Tell me about your team' });
  await cta.hover({ position: { x: 10, y: 10 } });
  await expect(cta).toHaveCSS('transform', 'none');
  await expect(cta).toHaveCSS('transition-duration', '1e-05s');
});

test('the primary CTA is stable on touch and focuses the form', async ({ browser }) => {
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 390, height: 844 } });
  try {
    await page.goto('/');
    const cta = page.getByRole('link', { name: 'Tell me about your team' });
    await cta.tap({ position: { x: 10, y: 10 } });
    await expect(page).toHaveURL(/#contact$/);
    await expect(page.getByTestId('contact-us-form')).toBeFocused();
    await expect(cta).toHaveCSS('transform', 'none');
  } finally {
    await page.close();
  }
});
