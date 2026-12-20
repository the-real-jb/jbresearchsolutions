import { test, expect } from '@playwright/test';
import { auditPaint } from './signal-paint.js';
import { explorer, interactiveStates, routes, visit } from './signal-room.js';

function focusOutline() {
  const node = document.activeElement;
  if (!node || node.tagName === 'BODY') return null;
  if (node.tagName === 'IFRAME') return 'frame';
  const target = node.matches('.pipeline-options input') ? node.nextElementSibling : node;
  const outline = getComputedStyle(target);
  return { label: node.id || node.getAttribute('aria-label') || node.localName, width: parseFloat(outline.outlineWidth), style: outline.outlineStyle, color: outline.outlineColor };
}

function checkOutline(focus, path) {
  expect.soft(focus.width, `${path}: ${focus.label}`).toBeGreaterThanOrEqual(2);
  expect.soft(focus.style, `${path}: ${focus.label}`).toBe('solid');
  expect.soft(focus.color, `${path}: ${focus.label}`).toBe('rgb(232, 234, 227)');
}

for (const width of [390, 1440]) {
  test(`visible text and control edges meet WCAG at ${width}px`, async ({ page, request }, info) => {
    const measurements = [];
    for (const path of await routes(request)) {
      await visit(page, path, width);
      const measure = async state => {
        const { findings, minima } = await page.evaluate(auditPaint);
        expect.soft(findings.text, `${path} ${state}: visible text`).toEqual([]);
        expect.soft(findings.edge, `${path} ${state}: control edges`).toEqual([]);
        expect.soft(findings.amber, `${path} ${state}: amber outside human approval`).toEqual([]);
        measurements.push({ path, state, ...minima });
      };
      await measure('default');
      await interactiveStates(page, path, width, measure);
    }
    await info.attach('contrast', { body: JSON.stringify(measurements), contentType: 'application/json' });
  });

  test(`visible containers and buttons use the radius scale at ${width}px`, async ({ page, request }) => {
    for (const path of await routes(request)) {
      await visit(page, path, width);
      const { findings } = await page.evaluate(auditPaint);
      expect.soft(findings.radius, path).toEqual([]);
    }
  });

  test(`keyboard Tab stops have a visible outline at ${width}px`, async ({ page, request }) => {
    for (const path of await routes(request)) {
      await visit(page, path, width);
      let count = 0;
      for (; count < 200; count++) {
        await page.keyboard.press('Tab');
        const focus = await page.evaluate(focusOutline);
        if (!focus) break;
        if (focus === 'frame') {
          const embed = page.frame({ url: /[?]embed=1/ });
          if (embed) {
            const inside = await embed.evaluate(focusOutline);
            if (inside) checkOutline(inside, `${path} embedded explorer`);
          }
        } else {
          checkOutline(focus, path);
        }
      }
      expect(count, path).toBeGreaterThan(0);
      expect(count, path).toBeLessThan(200);
      if (path === '/' && width < 768) {
        const menu = page.getByRole('button', { name: 'Open navigation menu' });
        await menu.press('Enter');
        const links = page.locator('#mobile-nav').getByRole('link');
        expect(await links.count()).toBeGreaterThan(0);
        for (const link of await links.all()) {
          await page.keyboard.press('Tab');
          await expect(link).toBeFocused();
          checkOutline(await page.evaluate(focusOutline), `${path} open mobile menu`);
        }
      }
    }
  });
}

test('the independent explorer uses the same palette as the journal', async ({ page }) => {
  const tokens = ['surface-0', 'surface-1', 'surface-2', 'text-1', 'text-2', 'separator', 'control-edge', 'focus-ring', 'accent'];
  const read = () => page.evaluate(names => names.map(name => getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim().toLowerCase()), tokens);
  await page.goto('/');
  const journal = await read();
  expect(journal.every(Boolean)).toBe(true);
  await page.goto(explorer);
  expect(await read()).toEqual(journal);
  const svg = await page.locator('.node rect').first().evaluate(rect => {
    const text = rect.nextElementSibling;
    return [getComputedStyle(rect).fill, getComputedStyle(rect).stroke, getComputedStyle(text).fill];
  });
  expect(svg).toEqual([2, 6, 3].map(i => `rgb(${journal[i].slice(1).match(/../g).map(byte => parseInt(byte, 16)).join(', ')})`));
});
