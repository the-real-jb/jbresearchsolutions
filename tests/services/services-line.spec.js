import { test, expect } from '@playwright/test';

test('the services anchor shows one compact line and routes inquiries to Contact', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#services');
  const engagements = page.getByTestId('qa-engagements-section');
  const more = engagements.getByTestId('qa-engagements-services');
  await expect(engagements.getByRole('heading', { level: 2 })).toHaveText('Ways to start');
  await expect(engagements.getByRole('article')).toHaveCount(3);
  await expect(more).toBeInViewport();
  await expect(more).toContainText('I also take on Playwright and CI automation, AI coding-agent evaluation, k6 load testing, AWS testing and ongoing pipeline tuning.');
  await expect(page.getByRole('button', { name: /learn more/i })).toHaveCount(0);
  await more.getByRole('link', { name: 'Ask about other work' }).press('Enter');
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.getByRole('heading', { name: 'Let’s design your pipeline.' })).toBeInViewport();
  await expect(page.getByRole('dialog', { includeHidden: true })).toHaveCount(0);
});
