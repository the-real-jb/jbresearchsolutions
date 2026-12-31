import { test, expect } from '@playwright/test';
import { auditPaint } from './signal-paint.js';
import { explorer, interactiveStates, routes, visit } from './signal-room.js';

function focusOutline() {
  const node = document.activeElement;
  if (!node || node.tagName === 'BODY') return null;
  if (node.tagName === 'IFRAME') return 'frame';
  const target = node.matches('.pipeline-options input') ? node.nextElementSibling : node;
  const outline = getComputedStyle(target);
  // Bands that stay dark in the light theme carry a light ring.
  const expected = node.closest('.home-hero') ? 'rgb(255, 255, 255)'
    : node.closest('.journal-close, .journal-footer') ? 'rgb(241, 241, 239)' : 'rgb(28, 29, 31)';
  return { expected, label: node.id || node.getAttribute('aria-label') || node.localName, width: parseFloat(outline.outlineWidth), style: outline.outlineStyle, color: outline.outlineColor };
}

function checkOutline(focus, path) {
  expect.soft(focus.width, `${path}: ${focus.label}`).toBeGreaterThanOrEqual(2);
  expect.soft(focus.style, `${path}: ${focus.label}`).toBe('solid');
  expect.soft(focus.color, `${path}: ${focus.label}`).toBe(focus.expected);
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
        expect.soft(findings.human, `${path} ${state}: blue outside human approval`).toEqual([]);
        expect.soft(findings.radius, `${path} ${state}: radius scale`).toEqual([]);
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
      // The bound only stops a focus trap from looping forever; ending below it proves
      // every Tab stop on the page was checked. The model-routing guide has about 226.
      const maxTabStops = 400;
      let count = 0;
      for (; count < maxTabStops; count++) {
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
      expect(count, path).toBeLessThan(maxTabStops);
      if (path === '/guides/model-routing/') {
        const baseline = width === 390 ? 222 : 226;
        expect(count, `model-routing Tab stops at ${width}px`).toBeLessThanOrEqual(baseline);
      }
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

async function paintProbe(page, css, markup = '<div id="paint-probe">Paint probe</div>') {
  await visit(page, '/guides/model-routing/', 390);
  await page.locator('body').evaluate((body, html) => body.insertAdjacentHTML('afterbegin', html), markup);
  if (css) await page.addStyleTag({ content: css });
  return page.evaluate(auditPaint);
}

for (const [name, css, markup] of [
  ['outline-color', '#paint-probe { outline: 2px solid var(--human); }'],
  ['box-shadow', '#paint-probe { box-shadow: 0 0 1px #fff, inset 0 0 2px var(--human); }'],
  ['text-decoration-color', '#paint-probe { text-decoration: underline var(--human); }'],
  ['caret-color', '#paint-probe { caret-color: var(--human); }', '<input id="paint-probe" type="text" aria-label="Paint probe">'],
  ['blue near hue 219', '#paint-probe { background-color: hsl(219 80% 55%); }'],
]) {
  test(`guide paint probe flags ${name} outside human approval`, async ({ page }) => {
    const { findings } = await paintProbe(page, css, markup);
    expect(findings.human).toContainEqual(expect.stringContaining('#paint-probe'));
  });
}

test('guide paint probe allows blue on human approval only', async ({ page }) => {
  const { findings } = await paintProbe(page, '#paint-probe { color: var(--human); }',
    '<button id="paint-probe">Approve</button>');
  expect(findings.human).toContainEqual(expect.stringContaining('#paint-probe'));
  await page.getByRole('button', { name: 'Approve', exact: true }).evaluate(el => el.setAttribute('data-human-approval', ''));
  expect((await page.evaluate(auditPaint)).findings.human).not.toContainEqual(expect.stringContaining('#paint-probe'));
});

for (const [name, css, markup, target] of [
  ['a ::before radius of 5px', '#paint-probe::before { content: "Probe"; border-radius: 5px; }', undefined, '#paint-probe::before'],
  ['an ::after radius of 5px', '#paint-probe::after { content: "Probe"; border-radius: 5px; }', undefined, '#paint-probe::after'],
  ['clip-path inset round 5px', '#paint-probe { clip-path: inset(0 round 5px); }', undefined, '#paint-probe'],
  ['clip-path inset round 5px with a geometry box', '#paint-probe { clip-path: inset(0 round 5px) padding-box; }', undefined, '#paint-probe'],
  ['SVG rect rx=3 outside .node', '', '<svg width="32" height="32"><rect id="paint-probe" width="32" height="32" rx="3" /></svg>', '#paint-probe'],
]) {
  test(`guide paint probe flags ${name}`, async ({ page }) => {
    const { findings } = await paintProbe(page, css, markup);
    expect(findings.radius).toContainEqual(expect.stringContaining(target));
  });
}

test('guide paint probe allows status pass and fail tokens', async ({ page }) => {
  const { findings } = await paintProbe(page, '',
    '<span id="paint-probe-pass" class="status status--pass">Pass</span> <span id="paint-probe-fail" class="status status--fail">Fail</span>');
  expect(findings.human).not.toContainEqual(expect.stringContaining('#paint-probe-'));
});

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
