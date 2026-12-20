import { test, expect } from '@playwright/test';

test('the mobile navigation hands keyboard focus to the lane picker', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  await page.getByRole('button', { name: 'Open navigation menu' }).press('Enter');
  await nav.getByRole('link', { name: 'How it works', exact: true }).press('Enter');
  await expect(page.locator('#demo')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('radio', { name: /^Small fix/ })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: /^New feature/ })).toBeChecked();
  await expect(page.locator('#demo [aria-live="polite"]')).toHaveText('Simulated run: 3 agents finished, 2 skipped. Waiting for your approval.');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('the primer shows which parts are repo-specific and where decision records live', async ({ page }) => {
  await page.goto('/guides/agentic-sdlc/');
  await expect(page.locator('#agents-md')).toContainText('The build steps, test commands and conventions', { ignoreCase: true });
  await expect(page.locator('#improvements')).toContainText('Decisions land in the plan or pull request, not in a chat that disappears.');
  await expect(page.locator('#improvements')).toContainText('Scope, public claims and release stay with a person.');
});

test.describe('no JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the static primer shows the specialist handoffs without pretending to run a lane', async ({ page }) => {
    await page.goto('/guides/agentic-sdlc/');
    const table = page.getByRole('table').filter({ has: page.getByRole('rowheader', { name: 'Scout', exact: true }) });
    for (const role of ['Scout', 'Analyst', 'Architect', 'Coder', 'QA']) {
      const row = table.getByRole('row').filter({ has: page.getByRole('rowheader', { name: role, exact: true }) });
      await expect(row.getByRole('cell')).toHaveCount(4);
      await expect(row).toBeVisible();
    }
    await expect(page.locator('#token-costs')).toContainText('Small fixes use the fast path and do not pay for an architect.');
    await expect(page.getByRole('radio')).toHaveCount(0);
  });
});
