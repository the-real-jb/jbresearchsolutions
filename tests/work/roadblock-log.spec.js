import { expect, test } from '@playwright/test';

const log = page => page.getByRole('region', { name: 'Roadblock log' });
const entries = page => log(page).getByRole('listitem');

test('the roadblock log steps through every story and wraps around', async ({ page }) => {
  await page.goto('/work/');
  const total = await log(page).locator('li').count();
  expect(total).toBeGreaterThan(2);
  const next = log(page).getByRole('button', { name: 'Next' });
  const titles = [];
  for (let i = 0; i < total; i++) {
    await expect(entries(page)).toHaveCount(1);
    await expect(log(page).getByRole('status')).toContainText(`${i + 1} of ${total}`);
    titles.push(await entries(page).getByRole('heading').textContent());
    await next.press('Enter');
    await expect(next).toBeFocused();
  }
  expect(new Set(titles).size).toBe(total);
  await expect(entries(page).getByRole('heading')).toHaveText(titles[0]);
  await log(page).getByRole('button', { name: 'Previous' }).click();
  await expect(entries(page).getByRole('heading')).toHaveText(titles.at(-1));
});

test('changing the story does not move the page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/work/');
  const height = () => page.evaluate(() => document.documentElement.scrollHeight);
  const before = await height();
  for (let i = 0; i < 4; i++) {
    await log(page).getByRole('button', { name: 'Next' }).click();
    expect(await height()).toBe(before);
  }
});

test('each story links to a published case study', async ({ page, request }) => {
  await page.goto('/work/');
  const links = await log(page).locator('li a').all();
  expect(links).toHaveLength(await log(page).locator('li').count());
  expect(links.length).toBeGreaterThan(2);
  for (const link of links) {
    const href = await link.getAttribute('href');
    expect(href).toMatch(/^\/work\/[\w-]+\/$/);
    expect((await request.get(href)).ok(), href).toBe(true);
  }
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('every story is readable and there are no dead buttons', async ({ page }) => {
    await page.goto('/work/');
    expect(await entries(page).count()).toBe(await log(page).locator('li').count());
    expect(await entries(page).count()).toBeGreaterThan(2);
    await expect(log(page).getByRole('button')).toHaveCount(0);
  });
});
