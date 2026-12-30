const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const firstReview = 2026 * 12 + months.indexOf('December'); // The guides were first published in December 2026.

// Any real month from first publication to now is fine. Returns the problem, or null.
export function reviewDateProblem(text, now = new Date()) {
  const [, month, year] = text.trim().match(/^Last reviewed: ([A-Z][a-z]+) (\d{4})$/) ?? [];
  if (!months.includes(month)) return `"${text}" is not "Last reviewed: <Month> <Year>"`;
  const reviewed = Number(year) * 12 + months.indexOf(month);
  if (reviewed < firstReview) return `"${text}" is before the guides were published`;
  if (reviewed > now.getUTCFullYear() * 12 + now.getUTCMonth()) return `"${text}" is in the future`;
  return null;
}

// Runs in the page. Reports copy that a reader cannot see or that is visibly
// broken, whatever the wording is.
export function auditCopy() {
  const main = document.querySelector('main');
  const findings = { hidden: [], empty: [], garbled: [] };
  // Table scroll hints are only shown on narrow screens, by design.
  const wideHints = innerWidth >= 960 ? '.guide-table-hint, .primer-table-hint, .guide-scroll-hint' : null;
  const garbled = /\uFFFD|\u00C3[\u0080-\u00BF]|\u00E2\u20AC|\[object Object\]|&(?:amp|lt|gt|quot|nbsp|#\d+);|lorem ipsum/i;
  const markdown = /\*\*|\]\(/;
  const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const text = walker.currentNode.data.trim();
    const parent = walker.currentNode.parentElement;
    if (!text || parent.closest('script, style')) continue;
    if (!(wideHints && parent.closest(wideHints)) &&
      !parent.checkVisibility({ visibilityProperty: true, opacityProperty: true })) findings.hidden.push(text);
    if (garbled.test(text) || (!parent.closest('code, pre') && markdown.test(text))) findings.garbled.push(text);
  }
  for (const element of main.querySelectorAll('h1, h2, h3, p, li, caption, th, td')) {
    if (!element.textContent.trim()) findings.empty.push(element.outerHTML);
  }
  for (const section of main.querySelectorAll('section')) {
    if (!section.querySelector('p, li, td, pre')) findings.empty.push(`section #${section.id}`);
  }
  return findings;
}
