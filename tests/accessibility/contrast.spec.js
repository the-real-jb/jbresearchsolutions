import { test, expect } from '@playwright/test';

function luminance(hex) {
  if (!/^#[a-f\d]{6}$/i.test(hex)) throw new Error(`Expected an opaque hex color, received ${hex}`);
  return hex.slice(1).match(/../g).map(value => parseInt(value, 16) / 255)
    .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4)
    .reduce((sum, value, i) => sum + value * [.2126, .7152, .0722][i], 0);
}

const ratio = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);

test('Field Instrument palette meets WCAG contrast thresholds', async ({ page }) => {
  const surfaces = ['surface-0', 'surface-1', 'surface-2', 'surface-3', 'surface-inset'];
  const statuses = ['status-pass', 'status-fail', 'status-unverified'];
  const checks = [
    ...surfaces.flatMap(surface => [
      ...['text-1', 'text-2', 'text-3', 'accent', 'accent-strong', 'error-text', ...statuses].map(text => [text, surface, 4.5]),
      ...['focus-ring', 'control-edge'].map(edge => [edge, surface, 3]),
    ]),
    ['on-accent', 'accent', 4.5], ['on-accent', 'accent-strong', 4.5],
    ...statuses.flatMap(status => [[status, `${status}-bg`, 4.5], ['text-1', `${status}-bg`, 4.5]]),
  ];
  await page.goto('/');
  const names = [...new Set(checks.flatMap(([a, b]) => [a, b]))];
  const colors = await page.evaluate(names => {
    const styles = getComputedStyle(document.documentElement);
    return Object.fromEntries(names.map(name => [name, styles.getPropertyValue(`--${name}`).trim()]));
  }, names);
  // Resolve single token aliases, keeping the source palette in CSS.
  const resolve = name => colors[name].startsWith('var(--') ? resolve(colors[name].slice(6, -1)) : colors[name];
  for (const [a, b, threshold] of checks) {
    const contrast = ratio(luminance(resolve(a)), luminance(resolve(b)));
    expect.soft(contrast, `${a} on ${b}: ${contrast.toFixed(2)}:1`).toBeGreaterThanOrEqual(threshold);
  }
});
