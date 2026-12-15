import { test, expect } from '@playwright/test';

test('the intro links to the pipeline and the page has matching metadata', async ({ page }) => {
  await page.goto('/');
  const title = 'Agentic SDLC Specialist | JB Research Solutions, a force multiplier';
  await expect(page).toHaveTitle(title);
  for (const selector of ['meta[property="og:title"]', 'meta[name="twitter:title"]']) {
    await expect(page.locator(selector)).toHaveAttribute('content', title);
  }
  const intro = page.getByTestId('intro-section');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  const trace = intro.getByTestId('delegation-trace');
  await expect(trace.getByText('Illustrative trace, not a captured run.')).toBeVisible();
  await expect(trace.getByRole('listitem')).toHaveText([
    'task fix(api): stale quote after reconnect · lane standard',
    'scout · fast model · file:line map',
    'analyst · balanced model · 4 acceptance criteria',
    'coder · code model · branch + tests',
    'QA · second model family · 4 of 4 met, 1 skip recorded',
    'owner · merge gate',
  ]);
  await intro.getByRole('link', { name: 'See how it works' }).click();
  await expect(page).toHaveURL(/#pipeline$/);
  await expect(page.getByTestId('pipeline-section')).toBeInViewport();
  const description = 'A reusable multi-agent SDLC pipeline on Hermes Agent, tailored to your team: specialized analyst, architect, coder and QA agents with independent checks. Based in Greenville, SC.';
  for (const selector of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) {
    await expect(page.locator(selector)).toHaveCount(1);
    await expect(page.locator(selector)).toHaveAttribute('content', description);
  }
});
