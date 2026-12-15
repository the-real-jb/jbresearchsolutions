import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { containsPrivateName, PRIVATE_NAME_HASHES } from '../../scripts/check-public-artifacts.mjs';

const explorerSection = (page) => page.getByTestId('architecture-explorer-section');
const explorerFrame = (page) => explorerSection(page).getByTestId('architecture-explorer-frame').contentFrame();
const standalone = '/work/architecture-reference/explorer/';

test('interactively compares the symptom and repair and supports keyboard inspection', async ({ page }) => {
  await page.goto('/');
  const work = page.getByTestId('selected-work-section');
  await work.getByRole('tab', { name: 'Architecture', exact: true }).click();
  await work.getByRole('link', { name: 'Follow the repair step by step' }).click();
  const progression = page.getByTestId('repair-progression-section');
  await expect(progression.getByRole('heading', { name: 'Start with the user need' })).toBeInViewport();
  await progression.getByRole('link', { name: /Explore the before and after/ }).click();
  const frame = explorerFrame(page);
  await expect(frame.getByRole('button', { name: 'Compare before and repair' })).toHaveAttribute('aria-pressed', 'true');
  await expect(frame.locator('figure')).toHaveCount(2);
  await frame.getByRole('button', { name: 'Tangled path' }).click();
  await frame
    .getByRole('group', { name: 'Before: one result could mean two things' })
    .getByRole('button', { name: 'Failure / empty' })
    .press('Enter');
  await expect(frame.locator('#detail-text')).toContainText('successful scan with no matches');
  await frame.getByRole('button', { name: 'Clear selection' }).click();
  await expect(frame.locator('#detail-text')).toContainText('Select a node');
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

test('embedded explorer exports a public diagram', async ({ page }) => {
  await page.goto('/#live-demo');
  const frame = explorerFrame(page);
  await frame.getByRole('button', { name: 'Repair', exact: true }).click();
  const download = page.waitForEvent('download');
  await frame.getByRole('button', { name: 'Download diagrams' }).click();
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
  await page.goto('/#live-demo');
  await explorerSection(page).getByRole('link', { name: 'Open the repair walkthrough' }).click();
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
