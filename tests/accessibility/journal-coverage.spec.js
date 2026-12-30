import { expect, test } from '@playwright/test';
import { explorer, routes } from './signal-room.js';

// Exact CSSOM selector arms that require a non-default browser or UI state.
const stateOnly = new Set([
  '.journal-button:active', // Pointer held down on a primary action.
  '.journal-button:disabled', // Contact submission pending.
  '.journal-button:hover', // Pointer over a primary action.
  '.journal-footer a:focus-visible', // Keyboard focus on a footer link.
  '.journal-footer a:hover', // Pointer over a footer link.
  '.journal-header .journal-nav-contact:focus-visible', // Keyboard focus on Contact.
  '.journal-header .journal-nav-contact:hover', // Pointer over Contact.
  '.journal-header .journal-navlink:hover', // Pointer over a navigation link.
  '.journal-header :is(a, button):focus-visible', // Keyboard focus on a header control.
  '.journal-input:user-invalid', // Validation after editing an invalid value.
  '.journal-input:user-valid:not(:placeholder-shown)', // Validation after editing a valid, nonempty value.
  '.journal-link:hover', // Pointer over a styled prose or proof link.
  '.record:focus-within::before', // Portfolio lamp while a record descendant has focus.
  '.record:hover::before', // Portfolio lamp while the record is hovered.
  ':root:not([data-theme])', // System dark setting when theme.js has not run.
  ':root[data-theme="dark"]', // Dark theme.
  '[data-theme="dark"] .theme-switch > span:first-child', // Dark theme.
  '[data-theme="dark"] .theme-switch > span:last-child', // Dark theme.
  'html:not([data-theme]) .theme-switch', // Switch hidden when theme.js has not run.
  '.roadblock-controls button:focus-visible', // Keyboard focus on a roadblock button.
  '.roadblock-controls button:hover', // Pointer over a roadblock button.
  '.roadblock-log:not([data-stepped]) .roadblock-bar::before', // No JavaScript.
  '.roadblock-sign:hover', // Pointer over the closing contact link.
  '[data-fixed] .roadblock-scene .broken', // Fixed roadblock.
  '[data-fixed] .roadblock-scene .fixed', // Fixed roadblock.
  '[data-fixed] .roadblock-scene .gate-chip', // Fixed roadblock.
  '[data-fixed] .roadblock-scene .hidden-work', // Fixed roadblock.
  '[data-fixed] .roadblock-scene .lamp', // Fixed roadblock.
  '[data-fixed] .roadblock-scene .mail', // Fixed roadblock.
  '[data-fixed] .roadblock-scene :is(.beam, .door)', // Fixed roadblock.
  '[data-fixed] .roadblock-story', // Fixed roadblock.
  '[data-repaired] .roadblock-bar::before', // Fixed roadblock.
  '[data-repaired] .roadblock-switch::before', // Fixed roadblock.
  '[data-stepped] [data-fixed] .roadblock-broke', // Fixed roadblock.
  ':focus-visible', // Generic indicator after keyboard focus moves to a control.
  'a:hover', // Pointer over an ordinary link.
  'a:not(.journal-button):focus-visible', // Keyboard focus on a non-button link.
]);

test('every journal.css selector arm matches a sitemap route or a documented state', async ({ page, request }) => {
  test.setTimeout(60_000);
  const selectors = new Set();
  const matched = new Set();
  const paths = await routes(request);
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    for (const path of paths) {
      expect((await page.goto(path)).ok(), path).toBe(true);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const result = await page.evaluate(() => {
        const sheet = [...document.styleSheets].find(s => s.href && new URL(s.href).pathname === '/journal.css');
        if (!sheet) return null;
        const all = [], hits = [];

        // Commas inside :is(), :not(), or quoted attributes are not list separators.
        function split(text) {
          const arms = [];
          let depth = 0, quote = '', start = 0;
          for (let i = 0; i < text.length; i++) {
            const char = text[i];
            if (char === '\\') { i++; continue; }
            if (quote) { if (char === quote) quote = ''; continue; }
            if (char === '"' || char === "'") quote = char;
            else if (char === '(' || char === '[') depth++;
            else if (char === ')' || char === ']') depth--;
            else if (char === ',' && depth === 0) { arms.push(text.slice(start, i).trim()); start = i + 1; }
          }
          return [...arms, text.slice(start).trim()];
        }

        function walk(rules, active = true) {
          for (const rule of rules) {
            if (rule instanceof CSSStyleRule) {
              for (const arm of split(rule.selectorText)) {
                all.push(arm);
                if (!active) continue;
                // Query pseudo-elements' originating element. Chromium masks :visited.
                const candidate = arm.replaceAll(':visited', ':any-link')
                  .replace(/::[\w-]+(?:\([^)]*\))?/g, '') || ':root';
                if (document.querySelector(candidate)) hits.push(arm);
              }
            } else if (rule instanceof CSSMediaRule) {
              walk(rule.cssRules, active && matchMedia(rule.conditionText).matches);
            } else if (rule instanceof CSSSupportsRule) {
              walk(rule.cssRules, active && CSS.supports(rule.conditionText));
            } else if (rule.cssRules) {
              walk(rule.cssRules, active);
            }
          }
        }
        walk(sheet.cssRules);
        return { all, hits };
      });
      // The explorer has its own inline stylesheet under a strict CSP.
      if (path === explorer && !result) continue;
      expect(result?.all.length, `${path} loads journal.css`).toBeGreaterThan(0);
      for (const arm of result.all) selectors.add(arm);
      for (const arm of result.hits) matched.add(arm);
    }
  }
  const missing = [...selectors].filter(arm => !matched.has(arm)).sort();
  expect(missing.filter(arm => !stateOnly.has(arm)), 'Selector arms unmatched on every default snapshot').toEqual([]);
  expect([...stateOnly].filter(arm => !missing.includes(arm)), 'Stale state-only exceptions').toEqual([]);
});
