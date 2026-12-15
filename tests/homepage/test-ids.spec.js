import { test, expect } from '@playwright/test';

const allowedTestIds = [
  'intro-section',
  'signal-trace-section',
  'selected-work-section',
  'selected-work-record-agentic-sdlc',
  'selected-work-record-architecture-reference',
  'selected-work-record-contact-recovery',
  'selected-work-record-obd-lab',
  'selected-work-proof-toggle',
  'repair-progression-section',
  'qa-engagements-section',
  'qa-engagements-services',
  'architecture-explorer-section',
  'architecture-explorer-frame',
  'architecture-explorer-fallback',
  'pipeline-section',
  'pipeline-lane-selector',
  'pipeline-station-scout',
  'pipeline-station-analyst',
  'pipeline-station-architect',
  'pipeline-station-coder',
  'pipeline-station-qa',
  'delegation-trace',
  'contact-us-form',
];

test('homepage test IDs match the allowlist across desktop and mobile', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const testIds = page.locator('[data-testid]');
  const readIds = () => testIds.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-testid')));

  await expect(page.getByTestId('architecture-explorer-frame')).toBeVisible();
  const desktopIds = await readIds();

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByTestId('architecture-explorer-fallback')).toBeVisible();
  const mobileIds = await readIds();

  expect([...new Set([...desktopIds, ...mobileIds])].sort()).toEqual([...allowedTestIds].sort());
});
