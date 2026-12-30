import { test, expect } from '@playwright/test';

import { caseRoutes, explorer, routes, visit } from './signal-room.js';

for (const width of [320, 390, 768, 1440]) {
  test(`all published routes reflow at ${width}px`, async ({ page, request }) => {
    for (const path of await routes(request)) {
      await visit(page, path, width);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect.soft(overflow, path).toBeLessThanOrEqual(0);
    }
  });
}

for (const width of [320, 390, 768, 1440]) {
  test(`Home and portfolio text, targets and reflow at ${width}px`, async ({ page, request }) => {
    const paths = (await routes(request)).filter(path => path === '/' || path === '/work/');
    for (const path of paths) {
      await visit(page, path, width);
      expect(await page.evaluate(textAndTargetIssues), path).toEqual([]);
    }
  });
}

for (const width of [320, 390, 768, 1440]) {
  test(`case page text, targets and reflow at ${width}px`, async ({ page }) => {
    for (const path of caseRoutes) {
      await visit(page, path, width);
      expect.soft(await page.evaluate(textAndTargetIssues), path).toEqual([]);
    }
  });
}

for (const width of [320, 390, 768, 1440]) {
  test(`guides, news and explorer text and standalone targets at ${width}px`, async ({ page, request }) => {
    const paths = (await routes(request)).filter(path => path.startsWith('/guides/') || path === '/news/' || path === explorer);
    expect(paths).toEqual(expect.arrayContaining([explorer, '/news/']));
    for (const path of paths) {
      await visit(page, path, width);
      expect.soft(await page.evaluate(textAndTargetIssues, { readingPage: true }), path).toEqual([]);
    }
  });
}

function textAndTargetIssues({ readingPage = false } = {}) {
  const issues = [];
  if (document.documentElement.scrollWidth > innerWidth) issues.push('Horizontal page overflow');
  const visible = (el) => !el.closest('.sr-only, [hidden]') && el.checkVisibility({ visibilityProperty: true });
  for (const el of document.querySelectorAll('a, button, input, select, textarea, summary')) {
    if (!visible(el) || (el.matches('a') && el.closest('p, dd') && !el.closest('.contact-methods'))) continue;
    if (readingPage && el.matches('main a:not(.journal-link, .journal-button, .portfolio-back)') &&
      !el.closest('nav, .guide-directory')) continue; // Inline references in prose and tables.
    const target = readingPage && el.matches('input[type=checkbox]') ? el.labels[0] ?? el : el;
    const { width, height } = target.getBoundingClientRect();
    if (width < 44 || height < 44) issues.push(`Target ${el.textContent.trim() || el.id}: ${width}×${height}`);
  }
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (!node.textContent.trim() || !visible(node.parentElement)) continue;
    const size = parseFloat(getComputedStyle(node.parentElement).fontSize);
    if (size < 14) issues.push(`Text ${node.textContent.trim().slice(0, 40)}: ${size}px`);
  }
  return issues;
}