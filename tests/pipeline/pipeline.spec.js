import { test, expect } from '@playwright/test';

const roles = ['scout', 'analyst', 'architect', 'coder', 'qa'];
const station = (pipeline, role) => pipeline.getByTestId(`pipeline-station-${role}`);

async function expectSkipped(pipeline, skipped) {
  for (const role of roles) {
    const item = station(pipeline, role);
    const inactive = skipped.includes(role);
    await expect(item).toHaveAttribute('data-active', String(!inactive));
    const label = item.getByText('Skipped in this lane', { exact: true });
    if (inactive) await expect(label).toBeVisible();
    else await expect(label).toHaveCount(0);
  }
}

test('the lane selector routes via native keyboard controls and labels skipped stations', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  await page.getByRole('banner').getByRole('button', { name: 'Open navigation menu' }).press('Enter');
  await nav.getByRole('link', { name: 'How it works', exact: true }).press('Enter');
  const pipeline = page.getByTestId('pipeline-section');
  await expect(pipeline).toBeFocused();
  const selector = pipeline.getByTestId('pipeline-lane-selector').and(pipeline.getByRole('group', { name: 'Routing lane' }));
  const standard = selector.getByRole('radio', { name: 'Standard' });
  const status = pipeline.getByRole('status');
  await expect(status).toHaveAttribute('aria-live', 'polite');
  await expect(status).toHaveClass('sr-only');
  await expect(status).toHaveText('Standard: scout and architect skipped.');
  await page.keyboard.press('Tab');
  await expect(standard).toBeFocused();
  await expect(standard).toBeChecked();
  await expect(selector).toContainText('A new endpoint or UI feature.');
  await expectSkipped(pipeline, ['scout', 'architect']);
  await page.keyboard.press('ArrowLeft');
  await expect(selector.getByRole('radio', { name: 'Fast path' })).toBeChecked();
  await expect(selector).toContainText('Typos, single-file fixes, config tweaks.');
  await expectSkipped(pipeline, ['scout', 'analyst', 'architect']);
  await expect(status).toHaveText('Fast path: scout, analyst and architect skipped.');
  await page.keyboard.press('ArrowLeft');
  await expect(selector.getByRole('radio', { name: 'High-risk' })).toBeChecked();
  await expect(selector).toContainText('Money, auth, schema or concurrency.');
  await expectSkipped(pipeline, []);
  await expect(status).toHaveText('High-risk: all five specialists active.');
  await page.keyboard.press('ArrowLeft');
  await expect(standard).toBeChecked();
  await expect(status).toHaveText('Standard: scout and architect skipped.');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('the tailoring and record sections explain what carries forward to a client', async ({ page }) => {
  await page.goto('/#tailoring');
  const tailoring = page.getByRole('region', { name: 'Reusable core, tailored to your business.', exact: true });
  await expect(tailoring.getByRole('heading', { name: 'Stays the same' })).toBeInViewport();
  await expect(tailoring.getByRole('heading', { name: 'Tailored to you', exact: true })).toBeVisible();
  await expect(tailoring.getByRole('listitem')).toHaveCount(11);
  const record = page.getByRole('region', { name: 'The pipeline documents itself.', exact: true });
  await expect(record.getByRole('term')).toHaveCount(7);
  await expect(record.getByText('Reference build: a private full-stack trading platform. The same workflow runs this site’s repository.')).toBeVisible();
});

test.describe('no JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the built noscript pipeline presents the complete station list and lane descriptions', async ({ page }) => {
    await page.goto('/');
    const pipeline = page.locator('noscript').getByTestId('pipeline-section');
    await expect(pipeline.getByRole('radio')).toHaveCount(0);
    await expect(pipeline.locator('[aria-live]')).toHaveCount(0);
    for (const [index, role] of roles.entries()) {
      const item = station(pipeline, role);
      await expect(item.getByRole('heading')).toHaveText(['Scout', 'Analyst', 'Architect', 'Coder', 'QA'][index]);
      await expect(item.getByRole('term')).toHaveText(['Runs on:', 'Hands off:']);
    }
    await expectSkipped(pipeline, []);
    for (const description of ['Typos, single-file fixes, config tweaks.', 'A new endpoint or UI feature.', 'Money, auth, schema or concurrency.']) {
      await expect(pipeline.getByText(description, { exact: false })).toBeVisible();
    }
  });
});
