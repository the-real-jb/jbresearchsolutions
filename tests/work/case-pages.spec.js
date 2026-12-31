import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { auditPaint } from '../accessibility/signal-paint.js';
import { caseRoutes, visit } from '../accessibility/signal-room.js';

// Captured from the built 5f7ac97 archive at 1440px. Hash nonblank visible text
// nodes in DOM order, retaining punctuation, inline spaces and preformatted text.
// Re-recorded when the AI News link and the theme switch joined the header; without
// those labels the text still matched 5f7ac97.
const baselineText = JSON.parse(readFileSync(new URL('../fixtures/case-text-5f7ac97.json', import.meta.url), 'utf8'));
const prose = 'main p:not(.lead, .case-context, .note, figure p, :has(.journal-button))';

for (const path of caseRoutes) {
  test(`${path} preserves the visible text from the base`, async ({ page }) => {
    await visit(page, path, 1440);
    const text = await page.locator('body').evaluate(body => {
      const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) {
        const { data, parentElement } = walker.currentNode;
        if (data.trim() && parentElement.checkVisibility({ visibilityProperty: true })) nodes.push(data);
      }
      return nodes;
    });
    expect(createHash('sha256').update(JSON.stringify(text)).digest('hex')).toBe(baselineText[path]);
  });

  test(`${path} sets narrative paragraphs to 65 to 72ch`, async ({ page }, info) => {
    await visit(page, path, 1440);
    const measures = await page.locator(prose).evaluateAll(paragraphs => paragraphs.map(p => {
      const probe = document.createElement('span');
      probe.style.cssText = 'display: block; position: absolute; width: 100ch; visibility: hidden';
      p.append(probe);
      const measure = 100 * p.getBoundingClientRect().width / probe.getBoundingClientRect().width;
      probe.remove();
      return measure;
    }));
    expect(measures.length).toBeGreaterThan(0);
    for (const measure of measures) {
      expect.soft(measure).toBeGreaterThanOrEqual(65);
      expect.soft(measure).toBeLessThanOrEqual(72);
    }
    await info.attach('prose-ch', { body: JSON.stringify(measures), contentType: 'application/json' });
  });

  test(`${path} starts with a hero band and ends with a full-width closing band`, async ({ page }) => {
    await visit(page, path, 1440);
    const h1 = page.getByRole('heading', { level: 1 });
    expect(await h1.evaluate(heading => {
      const band = heading.closest('.journal-hero');
      return Boolean(band && band.getBoundingClientRect().width === innerWidth
        && !['rgba(0, 0, 0, 0)', getComputedStyle(document.body).backgroundColor].includes(getComputedStyle(band).backgroundColor));
    })).toBe(true);
    const back = page.getByRole('main').getByRole('link', { name: 'Back to the case files' });
    expect(await back.evaluate(link => link.closest('.journal-close')?.getBoundingClientRect().width)).toBe(1440);
  });
}

// The four case studies contain no HTML tables. Exercise the reusable table style
// with a captioned fixture rather than changing the published inquiry-path list.
test('a captioned case table fits at 320px and can be scrolled with the keyboard', async ({ page }) => {
  await visit(page, '/work/contact-recovery/', 320);
  const firstParagraph = page.locator(prose).first();
  await firstParagraph.evaluate(p => p.insertAdjacentHTML('beforebegin', `
    <div class="case-table-region" role="region" tabindex="0" aria-labelledby="table-probe-caption">
      <table>
        <caption id="table-probe-caption">Case table probe</caption>
        <thead><tr><th scope="col">Stage</th><th scope="col">Observation</th><th scope="col">Result</th></tr></thead>
        <tbody><tr><td>Start</td><td>Waiting for completion</td><td>Complete</td></tr></tbody>
      </table>
    </div>`));
  const region = page.getByRole('region', { name: 'Case table probe' });
  await expect(region.getByRole('table', { name: 'Case table probe' })).toBeVisible();
  await expect(region).toHaveAttribute('tabindex', '0');
  expect(await region.evaluate(el => getComputedStyle(el).overflowX)).toBe('auto');
  expect(await region.evaluate(el => el.scrollWidth)).toBeGreaterThan(await region.evaluate(el => el.clientWidth));
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    if (await region.evaluate(el => el === document.activeElement)) break;
  }
  await expect(region).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => region.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the case prose link stays underlined and distinguishes default, visited, hover and keyboard focus', async ({ page }) => {
  await visit(page, '/work/agentic-sdlc/', 1440);
  const link = page.getByRole('main').getByRole('link', { name: 'Hermes Agent', exact: true });
  const paint = () => link.evaluate(el => {
    const style = getComputedStyle(el);
    return { color: style.color, line: style.textDecorationLine, thickness: style.textDecorationThickness };
  });
  const normal = await paint();
  await link.hover();
  const hover = await paint();
  expect.soft(hover).not.toEqual(normal);
  expect.soft((await page.evaluate(auditPaint)).findings.text).toEqual([]);
  await page.mouse.move(0, 0);
  // Wordmark, five header links and the theme switch precede the prose link on desktop.
  for (let i = 0; i < 8; i++) await page.keyboard.press('Tab');
  await expect(link).toBeFocused();
  expect(await link.evaluate(el => el.matches(':focus-visible'))).toBe(true);
  const focus = await paint();
  expect.soft(focus).not.toEqual(normal);
  expect.soft(focus).not.toEqual(hover);
  expect.soft((await page.evaluate(auditPaint)).findings.text).toEqual([]);
  for (const state of [normal, hover, focus]) expect.soft(state.line).toContain('underline');

  // Browsers intentionally conceal computed visited paint. Resolve the color of
  // the matching, unconditional CSS declaration without using browser history.
  const visited = await link.evaluate(el => {
    const rule = Array.from(document.styleSheets).flatMap(sheet => Array.from(sheet.cssRules))
      .find(rule => rule.selectorText?.includes(':visited')
        && el.matches(rule.selectorText.replaceAll(':visited', ':any-link'))
        && rule.style.getPropertyValue('color'));
    if (!rule) return null;
    const probe = document.createElement('span');
    probe.style.color = rule.style.getPropertyValue('color');
    el.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  });
  expect(visited).not.toBeNull();
  expect([normal.color, hover.color, focus.color]).not.toContain(visited);
});
