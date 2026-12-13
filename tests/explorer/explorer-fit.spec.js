import { test, expect } from '@playwright/test';

for (const [width, height] of [[1440, 900], [1280, 720], [900, 720]]) {
  test(`initial comparison fits the embed at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/#live-demo');
    const embed = page.getByTestId('architecture-explorer-frame');
    await embed.scrollIntoViewIfNeeded();
    const frame = embed.contentFrame();
    await expect(frame.getByRole('heading', { level: 1 })).toHaveClass('sr-only');
    await expect(frame.locator('#diagrams figure')).toHaveCount(2);
    const lastFigure = frame.locator('#diagrams figure').last();
    const inspector = frame.locator('#detail-text');
    await expect(inspector).toContainText('Select a node');
    const box = await embed.boundingBox();
    for (const visibleContent of [lastFigure, inspector]) {
      const contentBox = await visibleContent.boundingBox();
      expect(contentBox.y + contentBox.height).toBeLessThanOrEqual(box.y + box.height);
    }
  });
}

test('narrow visitors get a static comparison and a working standalone link', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#live-demo');
  const explorer = page.getByTestId('architecture-explorer-section');
  const fallback = explorer.getByTestId('architecture-explorer-fallback');
  await expect(explorer.locator('iframe')).toHaveCount(0);
  await expect(fallback.getByRole('img')).toHaveCount(2);
  await expect(fallback).toBeVisible();
  await page.setViewportSize({ width: 900, height: 844 });
  await expect(explorer.getByTestId('architecture-explorer-frame')).toBeAttached();
  await page.setViewportSize({ width: 899, height: 844 });
  await expect(explorer.locator('iframe')).toHaveCount(0);
  await fallback.getByRole('link', { name: 'Open the interactive explorer' }).press('Enter');
  await expect(page.getByRole('heading', { name: 'Architecture explorer' })).toBeVisible();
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
