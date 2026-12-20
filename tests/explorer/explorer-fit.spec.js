import { test, expect } from '@playwright/test';

const explorer = '/work/architecture-reference/explorer/';

for (const [width, height] of [[1440, 900], [1280, 720], [900, 720]]) {
  test(`initial comparison fits the supported compact explorer at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(`${explorer}?embed=1`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveClass('sr-only');
    await expect(page.locator('#diagrams figure')).toHaveCount(2);
    const lastFigure = page.locator('#diagrams figure').last();
    const inspector = page.locator('#detail-text');
    await expect(inspector).toContainText('Select a node');
    for (const visibleContent of [lastFigure, inspector]) {
      const contentBox = await visibleContent.boundingBox();
      expect(contentBox.y + contentBox.height).toBeLessThanOrEqual(height);
    }
  });
}

test('narrow visitors reach the standalone comparison and can inspect at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('main iframe')).toHaveCount(0);
  await page.getByRole('link', { name: 'Open the interactive explorer' }).press('Enter');
  await expect(page.getByRole('heading', { name: 'Architecture explorer' })).toBeVisible();
  await expect(page.locator('#diagrams figure')).toHaveCount(2);
  await page.setViewportSize({ width: 320, height: 844 });
  await page.getByRole('button', { name: 'Zoom out' }).click();
  const node = page.getByRole('group', { name: 'Before: one result could mean two things' })
    .getByRole('button', { name: 'Wait for result' });
  const bounds = await node.boundingBox();
  expect(bounds.height).toBeGreaterThanOrEqual(44);
  expect(bounds.width).toBeGreaterThanOrEqual(44);
  const labelPx = await node.locator('text').evaluate(label =>
    parseFloat(getComputedStyle(label).fontSize) * label.getScreenCTM().d);
  expect(labelPx).toBeGreaterThanOrEqual(14);
  await node.press('Enter');
  await expect(page.locator('#detail-text')).toContainText('Slow work can outlast that wait.');
});
