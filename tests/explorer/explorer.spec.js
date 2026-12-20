import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { containsPrivateName, PRIVATE_NAME_HASHES } from '../../scripts/check-public-artifacts.mjs';

const standalone = '/work/architecture-reference/explorer/';

test('interactively compares the symptom and repair and supports keyboard inspection', async ({ page }) => {
  await page.goto('/work/');
  const artifacts = page.getByRole('region', { name: 'Artifacts' });
  const progression = artifacts.getByRole('article').filter({ hasText: 'Start with the user need' });
  await expect(progression.getByText('Start with the user need')).toBeVisible();
  await progression.getByRole('link', { name: 'Follow the repair step by step' }).click();
  await expect(page.getByRole('button', { name: 'Repair', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Compare before and repair' }).press('Enter');
  await expect(page.getByRole('button', { name: 'Compare before and repair' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('figure')).toHaveCount(2);
  await page.getByRole('button', { name: 'Tangled path' }).click();
  await page
    .getByRole('group', { name: 'Before: one result could mean two things' })
    .getByRole('button', { name: 'Failure / empty' })
    .press('Enter');
  await expect(page.locator('#detail-text')).toContainText('successful scan with no matches');
  await page.getByRole('button', { name: 'Clear selection' }).click();
  await expect(page.locator('#detail-text')).toContainText('Select a node');
});

test('mobile walkthrough shows evidence, zooms and filters generalized nodes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(standalone);
  await page.getByRole('button', { name: 'QA evidence', exact: true }).click();
  await expect(page.locator('figcaption')).toContainText('QA: test the handoffs');
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await expect(page.locator('#zoom-readout')).toHaveText('120%');
  await page.getByRole('button', { name: 'Fit' }).click();
  await expect(page.locator('#zoom-readout')).toHaveText('100%');
  await page.getByRole('searchbox').fill('browser');
  await expect(page.locator('#trace-count')).toHaveText('2 of 3 nodes shown');
  await page.getByRole('button', { name: 'Next design target' }).click();
  await expect(page.locator('figure p')).toContainText('proposal');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('the standalone explorer exports a public diagram', async ({ page }) => {
  await page.goto(standalone);
  await page.getByRole('button', { name: 'Repair', exact: true }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download diagrams' }).click();
  const saved = await download;
  expect(saved.suggestedFilename()).toBe('public-workflow-repair.svg');
  const xml = await readFile(await saved.path(), 'utf8');
  const svg = await page.evaluate(markup => {
    const parsed = new DOMParser().parseFromString(markup, 'image/svg+xml');
    return parsed.querySelector('parsererror') ? '' : parsed.querySelector('svg')?.textContent;
  }, xml);
  expect(svg).toContain('Track job status');
});

test('repair walkthrough deep-link opens without embedding the original architecture', async ({ page, request }) => {
  await page.goto('/');
  await page.locator('#work').getByRole('link', { name: 'Open the repair walkthrough' }).click();
  await expect(page).toHaveURL(/explorer\/\?view=repair$/);
  await expect(page.getByRole('button', { name: 'Repair', exact: true })).toHaveAttribute('aria-pressed', 'true');
  const response = await request.get(standalone);
  expect(response.ok()).toBeTruthy();
  const html = await response.text();
  await expect(page.getByText('Private full-stack product / Public walkthrough', { exact: true })).toBeVisible();
  expect(html).toContain('public reconstruction');
  expect(html).not.toMatch(/web-model-data|\/api\/|backend\/|localhost|\.env\b/i);
  expect(containsPrivateName(html, PRIVATE_NAME_HASHES), 'Standalone explorer HTML must not include private project names').toBe(false);
});
