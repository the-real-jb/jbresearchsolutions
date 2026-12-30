import { test, expect } from '@playwright/test';

function luminance(hex) {
  if (!/^#[a-f\d]{6}$/i.test(hex)) throw new Error(`Expected an opaque hex color, received ${hex}`);
  return hex.slice(1).match(/../g).map(value => parseInt(value, 16) / 255)
    .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4)
    .reduce((sum, value, i) => sum + value * [.2126, .7152, .0722][i], 0);
}

const ratio = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);

for (const theme of ['light', 'dark']) test(`${theme} palette meets WCAG contrast thresholds`, async ({ page }) => {
  await page.emulateMedia({ colorScheme: theme });
  const surfaces = ['surface-0', 'surface-band', 'surface-1', 'surface-2'];
  const statuses = ['status-pass', 'status-fail', 'status-unverified'];
  const checks = [
    ...surfaces.flatMap(surface => [
      ...['text-1', 'text-2', 'text-3', 'accent', 'accent-strong', 'human', 'error-text', ...statuses].map(text => [text, surface, 4.5]),
      ...['focus-ring', 'control-edge'].map(edge => [edge, surface, 3]),
    ]),
    ['on-accent', 'accent', 4.5], ['on-accent', 'accent-strong', 4.5], ['on-human', 'human-fill', 4.5],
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
    expect(colors[a], `missing --${a}`).not.toBe('');
    expect(colors[b], `missing --${b}`).not.toBe('');
    const contrast = ratio(luminance(resolve(a)), luminance(resolve(b)));
    expect.soft(contrast, `${a} on ${b}: ${contrast.toFixed(2)}:1`).toBeGreaterThanOrEqual(threshold);
  }
});

test('model routing guide text and links meet WCAG contrast thresholds', async ({ page }) => {
  await page.goto('/guides/model-routing/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Which model for which job');
  const checks = await page.evaluate(() => {
    const groups = {
      'body text': 'body, main :is(.lead, section > p, .lifecycle-steps li, .guide-example dd)',
      'table text': 'table :is(caption, th, td, .guide-detail, .guide-catalog-only)',
      links: 'body a',
    };
    return Object.entries(groups).map(([group, selector]) => {
      const pairs = new Map();
      for (const node of document.querySelectorAll(selector)) {
        if (!node.getClientRects().length) continue;
        const foreground = getComputedStyle(node).color;
        // Transparent table cells and links show the nearest painted surface.
        let surface = node;
        while (surface && getComputedStyle(surface).backgroundColor === 'rgba(0, 0, 0, 0)') {
          surface = surface.parentElement;
        }
        if (!surface) throw new Error(`No painted background for ${group}: ${node.tagName}`);
        const background = getComputedStyle(surface).backgroundColor;
        pairs.set(`${foreground}/${background}`, [foreground, background]);
      }
      return [group, [...pairs.values()]];
    });
  });
  const toHex = color => {
    const rgb = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(color);
    if (!rgb) throw new Error(`Expected opaque computed RGB color, received ${color}`);
    return `#${rgb.slice(1).map(channel => Number(channel).toString(16).padStart(2, '0')).join('')}`;
  };
  for (const [group, pairs] of checks) {
    expect(pairs.length, group).toBeGreaterThan(0);
    for (const [foreground, background] of pairs) {
      const contrast = ratio(luminance(toHex(foreground)), luminance(toHex(background)));
      expect.soft(contrast, `${group}, ${foreground} on ${background}: ${contrast.toFixed(2)}:1`).toBeGreaterThanOrEqual(4.5);
    }
  }
});
