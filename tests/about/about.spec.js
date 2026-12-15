import { test, expect } from '@playwright/test';

test('shows the operator rather than unsupported success claims', async ({ page }) => {
  await page.goto('/#about');
  const about = page.locator('#about');
  await expect(about.getByRole('heading')).toHaveText('JB, founder and quality engineer');
  await expect(about.getByText('On a private full-stack trading platform, I run delivery through Hermes Agent with scout, analyst, architect, coder and QA profiles, each on a model chosen for its job. That platform is the reference build for the pipeline I tailor for clients.', { exact: true })).toBeVisible();
  await expect(about.locator('figure, img')).toHaveCount(0);
  await expect(about.getByText(/100%|50\+/)).toHaveCount(0);
});
