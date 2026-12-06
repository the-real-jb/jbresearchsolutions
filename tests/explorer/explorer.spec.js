import { test, expect } from '@playwright/test';

const demo = 'iframe[title="Interactive TheRealGameTime architecture explorer"]';
const standalone = '/work/architecture-reference/explorer/';

test('embedded explorer compares architectures and supports keyboard trace inspection', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Try the architecture explorer' }).click();
  await expect(page).toHaveURL(/#live-demo$/);
  const frame = page.frameLocator(demo);
  await expect(frame.getByRole('button', { name: /Compare: Current/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(frame.locator('#panel-web')).toBeVisible();
  await expect(frame.locator('#panel-detangled')).toBeVisible();
  await frame.getByRole('button', { name: /Current Tangled Web/ }).click();
  const node = frame.locator('[data-node-id="ui-hunter"]');
  await node.press('Enter');
  await expect(frame.locator('#insp-title')).toContainText(/options-hunter/i);
  await expect(frame.locator('#insp-list li').first()).toContainText('→');
  await frame.locator('#insp-clear').click();
  await expect(frame.locator('#insp-list li')).toHaveCount(0);
});

test('mobile explorer loads the roadmap, fits the view, and filters real traces', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(standalone);
  await page.getByRole('button', { name: /7-Lane/ }).click();
  await expect(page.locator('#panel-roadmap')).toBeVisible();
  await expect(page.locator('#panel-web')).toBeHidden();
  const readout = page.locator('#zoom-readout');
  const fitted = await readout.textContent();
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await expect(readout).not.toHaveText(fitted);
  await page.getByRole('button', { name: 'Fit', exact: true }).click();
  await expect(readout).toHaveText(fitted);
  const count = page.locator('#trace-count');
  const full = await count.textContent();
  await page.locator('#trace-q').fill('hunter');
  await expect(count).not.toHaveText(full);
  await expect(page.locator('#trace-tbody tr:visible').first()).toContainText(/hunter/i);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('embedded explorer still exports the active SVG', async ({ page }) => {
  await page.goto('/#live-demo');
  const frame = page.frameLocator(demo);
  await frame.getByRole('button', { name: /Target Detangled Web/ }).click();
  await frame.getByText('Display & export', { exact: true }).click();
  const download = page.waitForEvent('download');
  await frame.getByRole('button', { name: 'Download active SVG' }).click();
  expect((await download).suggestedFilename()).toBe('architecture-web-detangled.svg');
});

test('portfolio example opens a real, preselected Options Hunter trace', async ({ page }) => {
  await page.goto('/#live-demo');
  await page.getByRole('link', { name: 'Trace Options Hunter' }).click();
  await expect(page).toHaveURL(/explorer\/\?trace=ui-hunter$/);
  await expect(page.locator('#insp-title')).toContainText(/options-hunter/i);
  await expect(page.locator('#insp-list li').first()).toContainText('→');
});
