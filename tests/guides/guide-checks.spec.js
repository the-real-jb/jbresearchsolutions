import { expect, test } from '@playwright/test';
import { auditCopy, reviewDateProblem } from './guide-checks.js';

const now = new Date('2027-03-10T12:00:00Z');

for (const date of ['December 2026', 'January 2027', 'March 2027']) {
  test(`review date check accepts ${date}`, () => {
    expect(reviewDateProblem(`Last reviewed: ${date}`, now)).toBeNull();
  });
}

for (const [date, problem] of [
  ['April 2027', 'in the future'],
  ['December 2025', 'before the guides were published'],
  ['Decembre 2026', 'is not'],
  ['2027-01', 'is not'],
  ['', 'is not'],
]) {
  test(`review date check flags "${date}"`, () => {
    expect(reviewDateProblem(`Last reviewed: ${date}`, now)).toContain(problem);
  });
}

const clean = { hidden: [], empty: [], garbled: [] };
const guide = body => `<main><h1>Guide</h1><section id="one"><h2>One</h2>${body}</section></main>`;

for (const [name, body] of [
  ['any wording', '<p>Any wording at all, with <a href="/">a link</a> &amp; punctuation.</p>'],
  ['Markdown shown as code', '<pre>**bold** and [text](url)</pre>'],
  ['a table hint hidden on a wide screen', '<p>Copy.</p><p class="guide-table-hint" style="display:none">Scroll.</p>'],
]) {
  test(`guide copy check allows ${name}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.setContent(guide(body));
    expect(await page.evaluate(auditCopy)).toEqual(clean);
  });
}

for (const [name, body, finding] of [
  ['hidden copy', '<p style="display:none">Lost</p>', { hidden: ['Lost'] }],
  ['transparent copy', '<p style="opacity:0">Lost</p>', { hidden: ['Lost'] }],
  ['a table hint hidden on a narrow screen', '<p class="guide-table-hint" style="display:none">Scroll.</p>', { hidden: ['Scroll.'] }],
  ['an empty section', '', { empty: ['section #one'] }],
  ['an empty paragraph', '<p> </p>', { empty: ['<p> </p>'] }],
  ['broken encoding', '<p>It\u00E2\u20AC\u2122s</p>', { garbled: ['It\u00E2\u20AC\u2122s'] }],
  ['a double-escaped entity', '<p>a &amp;amp; b</p>', { garbled: ['a &amp; b'] }],
  ['leaked Markdown', '<p>**bold**</p>', { garbled: ['**bold**'] }],
]) {
  test(`guide copy check flags ${name}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.setContent(guide(body));
    expect(await page.evaluate(auditCopy)).toEqual({ ...clean, ...finding });
  });
}
