import { expect, test } from '@playwright/test';
import { auditPaint } from '../accessibility/signal-paint.js';

const log = page => page.getByRole('region', { name: "It broke. Here's how I fixed it." });
const entries = page => log(page).getByRole('listitem');
const repair = page => log(page).getByRole('button', { name: /^(Fix it|Break it)$/ });
const next = page => log(page).getByRole('button', { name: 'Next roadblock' });

test('each roadblock starts broken, can be fixed, and the log wraps around', async ({ page }) => {
  await page.goto('/work/');
  const total = await log(page).locator('li').count();
  expect(total).toBeGreaterThan(2);
  const titles = [];
  for (let i = 0; i < total; i++) {
    await expect(entries(page)).toHaveCount(1);
    titles.push(await entries(page).getByRole('heading').textContent());
    const broke = entries(page).locator('.roadblock-broke');
    const fix = entries(page).locator('.roadblock-fix');
    await expect(repair(page)).toHaveText('Fix it');
    await expect(broke).toBeVisible();
    await expect(fix).toBeHidden();
    await repair(page).press('Enter');
    await expect(repair(page)).toBeFocused();
    await expect(repair(page)).toHaveText('Break it');
    await expect(fix).toBeVisible();
    await expect(broke).toBeHidden();
    await expect(log(page).getByRole('status')).toHaveText(await fix.textContent());
    await next(page).press('Enter');
    await expect(next(page)).toBeFocused();
  }
  expect(new Set(titles).size).toBe(total);
  await expect(entries(page).getByRole('heading')).toHaveText(titles[0]);
  await expect(repair(page)).toHaveText('Fix it');
});

for (const colorScheme of ['light', 'dark']) {
  test(`every scene is readable broken and fixed in the ${colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/work/');
    const total = await log(page).locator('li').count();
    const settled = () => page.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished.catch(() => {}))));
    for (let i = 0; i < total * 2; i++) {
      await settled();
      const { findings } = await page.evaluate(auditPaint);
      expect.soft(findings, `step ${i}`).toEqual({ text: [], edge: [], radius: [], amber: [] });
      await (i % 2 ? next(page) : repair(page)).click();
    }
  });
}

test('fixing and changing stories does not move the page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/work/');
  const height = () => page.evaluate(() => document.documentElement.scrollHeight);
  const before = await height();
  for (let i = 0; i < 4; i++) {
    await repair(page).click();
    expect(await height()).toBe(before);
    await next(page).click();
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
  test('every story shows what broke and what fixed it, with no dead buttons', async ({ page }) => {
    await page.goto('/work/');
    const total = await log(page).locator('li').count();
    expect(total).toBeGreaterThan(2);
    await expect(entries(page)).toHaveCount(total);
    for (const line of await log(page).locator('.roadblock-lines p').all()) await expect(line).toBeVisible();
    await expect(log(page).getByRole('button')).toHaveCount(0);
  });
});
