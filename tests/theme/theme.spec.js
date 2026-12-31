import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { auditPaint } from '../accessibility/signal-paint.js';
import { explorer, interactiveStates, routes, visit } from '../accessibility/signal-room.js';

const root = page => page.locator('html');
const themeSwitch = page => page.getByRole('banner').getByRole('switch', { name: 'Dark theme' });
const surface = page => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const light = 'rgb(239, 239, 237)';
const dark = 'rgb(26, 27, 29)';

for (const scheme of ['light', 'dark']) {
  test.describe(`system ${scheme}`, () => {
    test.use({ colorScheme: scheme });

    test(`every page follows a ${scheme} system setting on the first visit`, async ({ page, request }) => {
      for (const path of await routes(request)) {
        await visit(page, path, 1440);
        await expect.soft(root(page), path).toHaveAttribute('data-theme', scheme);
        await expect.soft(themeSwitch(page), path).toHaveAttribute('aria-checked', String(scheme === 'dark'));
        expect.soft(await surface(page), path).toBe(scheme === 'dark' ? dark : light);
      }
    });

    test.describe('without JavaScript', () => {
      test.use({ javaScriptEnabled: false });
      test(`pages still use the ${scheme} system setting and hide the switch`, async ({ page }) => {
        for (const path of ['/work/', '/guides/', explorer]) {
          await page.goto(path);
          await expect.soft(page.locator('body'), path).toHaveCSS('background-color', scheme === 'dark' ? dark : light);
          await expect.soft(themeSwitch(page), path).toHaveCount(0);
        }
      });
    });
  });
}

test('the switch works by keyboard and the choice carries to other pages and reloads', async ({ page }) => {
  await page.goto('/');
  await themeSwitch(page).focus();
  await page.keyboard.press('Space');
  await expect(root(page)).toHaveAttribute('data-theme', 'dark');
  await expect(themeSwitch(page)).toBeFocused();
  await expect(themeSwitch(page)).toHaveAttribute('aria-checked', 'true');
  for (const path of ['/work/', '/guides/', '/news/', explorer, '/']) {
    await page.goto(path);
    await expect(root(page), path).toHaveAttribute('data-theme', 'dark');
    await expect(themeSwitch(page), path).toHaveAttribute('aria-checked', 'true');
  }
  await themeSwitch(page).click();
  await page.reload();
  await expect(root(page)).toHaveAttribute('data-theme', 'light');
});

test('a live system change applies until the visitor chooses a theme', async ({ page }) => {
  await page.goto('/work/');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(root(page)).toHaveAttribute('data-theme', 'dark');
  await themeSwitch(page).click();
  await page.emulateMedia({ colorScheme: 'light' });
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(root(page)).toHaveAttribute('data-theme', 'light');
});

test('blocked storage still lets the visitor switch themes', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }));
  await page.goto('/work/');
  await themeSwitch(page).click();
  await expect(root(page)).toHaveAttribute('data-theme', 'dark');
  expect(errors).toEqual([]);
});

for (const width of [390, 1440]) {
  test(`dark theme text and control edges meet WCAG at ${width}px`, async ({ page, request }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    for (const path of await routes(request)) {
      await visit(page, path, width);
      const measure = async state => {
        const { findings } = await page.evaluate(auditPaint);
        expect.soft(findings, `${path} ${state}`).toEqual({ text: [], edge: [], radius: [], human: [] });
      };
      await measure('default');
      await interactiveStates(page, path, width, measure);
    }
  });
}

// The fallback font is wider, and readers see it until the web font arrives.
for (const [width, fonts] of [[320, 'web'], [320, 'fallback'], [390, 'web'], [390, 'fallback'], [768, 'web'], [1440, 'web']]) {
  test(`the switch fits the header with a 44px target at ${width}px in the ${fonts} font`, async ({ page }) => {
    if (fonts === 'fallback') await page.route('**/*.woff2', route => route.abort());
    for (const path of ['/', '/work/', '/work/agentic-sdlc/', explorer]) {
      await visit(page, path, width);
      const box = await themeSwitch(page).boundingBox();
      expect.soft(Math.min(box.width, box.height), path).toBeGreaterThanOrEqual(44);
      const brand = await page.getByRole('banner').getByRole('link', { name: 'JB Research Solutions' }).boundingBox();
      if (width < 768) expect.soft(Math.abs(box.y + box.height / 2 - brand.y - brand.height / 2), `${path}: same row as the brand`).toBeLessThanOrEqual(2);
      expect.soft(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(width);
    }
  });
}

test('closing bands have no slanted edge', async ({ page, request }) => {
  let bands = 0;
  for (const path of await routes(request)) {
    await visit(page, path, 1440);
    const shapes = await page.locator('.journal-close').evaluateAll(nodes => nodes.flatMap(node =>
      ['::before', '::after'].map(pseudo => getComputedStyle(node, pseudo).clipPath)));
    bands += shapes.length;
    expect.soft(shapes.filter(shape => shape.includes('polygon')), path).toEqual([]);
  }
  expect(bands).toBeGreaterThan(0);
});

test('explorer diagrams follow the switch without a reload', async ({ page }) => {
  const paint = () => page.locator('#diagrams svg').evaluateAll(svgs => svgs.map(svg => [
    getComputedStyle(svg.querySelector(':scope > rect')).fill,
    getComputedStyle(svg.querySelector(':scope > path')).stroke,
  ]));
  await page.emulateMedia({ colorScheme: 'dark' });
  await visit(page, explorer, 1440);
  const dark = await paint();
  await page.emulateMedia({ colorScheme: 'light' });
  await visit(page, explorer, 1440);
  expect(dark.length).toBeGreaterThan(0);
  expect(await paint()).not.toEqual(dark);
  await themeSwitch(page).click();
  expect(await paint()).toEqual(dark);
});

test('a downloaded diagram keeps its colors outside the page', async ({ page }) => {
  await visit(page, explorer, 1440);
  const saved = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download diagrams' }).click();
  const svg = readFileSync(await (await saved).path(), 'utf8');
  expect(svg).not.toContain('var(');
  const paint = selector => page.locator(selector).first().evaluate(el => {
    const { fill, stroke } = getComputedStyle(el);
    return { fill, stroke };
  });
  const parts = ['rect', 'path', '.node rect', '.node text'];
  const shown = [];
  for (const part of parts) shown.push(await paint(`#diagrams svg > ${part}`));
  await page.setContent(svg);
  for (const [i, part] of parts.entries()) expect.soft(await paint(`svg > g > ${part}`), part).toEqual(shown[i]);
});
