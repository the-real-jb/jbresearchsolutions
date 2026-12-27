import { createHash } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { auditPaint } from '../accessibility/signal-paint.js';
import { explorer, routes, visit } from '../accessibility/signal-room.js';

const guideRoutes = async request => (await routes(request)).filter(path => path.startsWith('/guides/'));
const digest = value => createHash('sha256').update(value).digest('hex');

// Built Chromium, dcdc569. Hash ordered visible text nodes without normalizing
// their whitespace, so punctuation and preformatted examples are checked too.
// The 1440px hashes were re-recorded when the AI News link joined the header;
// without that one label the text still matched dcdc569.
const baseline = {
  '/guides/': ['18ba6d95629d0a42dee752e06f1189a26e593bf08312877edff6d243cc3c86b8', '824f65014e950bea5341e3067f26eef3e908c79b95254571332659cbaf25d02d'],
  '/guides/risks/': ['b942806688482fe503ee7de5d633b3f8f238729cb1b64d28e0eae34686da5128', '19a1002017a1f945ae336927b494b178e9d0a7b08e655bc1c2d00a710e5dfe4e'],
  '/guides/guardrails/': ['375ce3ab08d53c6553682f62b5eac79a931b162240de0ffbf9d6b35a2c4b9e2c', '3977e08132d5978557d6b4501f00dad02cc5599e6419fbcb200ad27aa61d3977'],
  '/guides/self-hosted/': ['1f14c48a92f83fd3fcc689c14192296c802ee6857e7c937d3c1d17a8eb94e104', 'e49fc6e28ac8214f703ce234a8a6ea345c51b13ccf57e3c3c8e3ba06ef294a0b'],
  '/guides/token-costs/': ['d85308b45ca4257a88c54973f86d6589a37cfb02675a92fc3b697c474f7be3de', '40f921185c7ebfb449b23b9c2b59e5c8efb1c5e3f1f0f25e5195f3c0e418517d'],
  '/guides/model-routing/': ['da9c9350c51e4c3d2029185b4ff022d25c693fb44fdf3f773b8b9f6595472ac1', '69fa26d20d126748d13962e28a6f169c7c2af808ba607996569f2b6e98152f54'],
  '/guides/agentic-sdlc/': ['f99f8641903f767ff1f9c93f09c79c98f46c62e3ec1e0a185fce332ada62b6d4', '960af2337efa2327ab4ba6ff49c86aa43ff31c3bea3c0f33819debc837d1a522'],
  [explorer]: ['aee8be19f6eaf66d26debd7f47881c19246138df95dad9404de3c2c82c1a021e', 'eda07c389bf5b5d146ead2d3deae09412550ba175f92273bd6c688b4aa5f8d57'],
};

for (const [index, width] of [390, 1440].entries()) {
  test(`guide and explorer text matches dcdc569 at ${width}px`, async ({ page, request }) => {
    const audited = await routes(request);
    expect(audited).toContain(explorer);
    const paths = [...await guideRoutes(request), explorer];
    expect(paths.sort()).toEqual(Object.keys(baseline).sort());
    for (const path of paths) {
      await visit(page, path, width);
      const texts = await page.evaluate(() => {
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const texts = [];
        while (walker.nextNode()) {
          const node = walker.currentNode;
          if (node.data.trim() && node.parentElement.checkVisibility({ visibilityProperty: true })) texts.push(node.data);
        }
        return texts;
      });
      expect.soft(digest(JSON.stringify(texts)), path).toBe(baseline[path][index]);
    }
  });
}

for (const width of [390, 1440]) {
  test(`model IDs stay on one line at ${width}px`, async ({ page }) => {
    await visit(page, '/guides/model-routing/', width);
    const chips = page.getByRole('main').getByRole('table').locator('code');
    await expect(chips).toHaveCount(136);
    const wrapped = await chips.evaluateAll(elements => elements.filter(chip => {
      const range = document.createRange();
      range.selectNodeContents(chip);
      return range.getClientRects().length !== 1;
    }).map(chip => chip.textContent));
    expect(wrapped, `${wrapped.length} wrapped model IDs`).toEqual([]);
  });
}

test('guide directory dividers align with the closing seam at 1440px', async ({ page }) => {
  await visit(page, '/guides/', 1440);
  const seam = await page.locator('.journal-seam').boundingBox();
  const rows = page.getByRole('main').getByRole('listitem');
  expect(await rows.count()).toBeGreaterThan(0);
  for (const row of await rows.all()) {
    const { x, width } = await row.boundingBox();
    expect.soft(x).toBeCloseTo(seam.x, 0);
    expect.soft(x + width).toBeCloseTo(seam.x + seam.width, 0);
  }
});

test('guide prose measures 65 to 72ch at 1440px', async ({ page, request }, info) => {
  const measurements = {};
  for (const path of await guideRoutes(request)) {
    await visit(page, path, 1440);
    const prose = page.locator('main > .lead, main section > p:not([class]), .guide-directory p');
    expect(await prose.count(), path).toBeGreaterThan(0);
    const widths = await prose.evaluateAll(paragraphs => paragraphs.map(p => {
      const { width, font } = getComputedStyle(p);
      const ruler = document.createElement('span');
      Object.assign(ruler.style, { position: 'absolute', visibility: 'hidden', font, width: '100ch' });
      p.append(ruler);
      const ch = parseFloat(width) / ruler.getBoundingClientRect().width * 100;
      ruler.remove();
      return Number(ch.toFixed(2));
    }));
    for (const width of widths) {
      expect.soft(width, path).toBeGreaterThanOrEqual(65);
      expect.soft(width, path).toBeLessThanOrEqual(72);
    }
    measurements[path] = [...new Set(widths)];
  }
  await info.attach('prose-ch', { body: JSON.stringify(measurements), contentType: 'application/json' });
});

test('guide tables have captions and scroll with the keyboard without moving the page sideways', async ({ page, request }) => {
  const counts = {};
  for (const path of await guideRoutes(request)) {
    await visit(page, path, 390);
    const tables = await page.getByRole('main').getByRole('table').all();
    if (tables.length) counts[path] = tables.length;
    for (const table of tables) {
      const caption = table.locator('caption');
      await expect(caption).toBeVisible();
      const name = (await caption.innerText()).trim();
      await expect(table).toHaveAccessibleName(name);
      const region = table.locator('..');
      await expect(region).toHaveRole('region');
      await expect(region).toHaveAccessibleName(/\S/);
      await expect(region).toHaveAttribute('tabindex', '0');
      await region.press('ArrowRight');
      await expect(region).toBeFocused();
      await expect.poll(() => region.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
      await expect(region).toHaveCSS('outline-color', 'rgb(232, 234, 227)');
      await expect(region).toHaveCSS('outline-style', 'solid');
      await expect(region).toHaveCSS('border-top-color', 'rgb(127, 138, 129)');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    }
  }
  expect(counts).toEqual({ '/guides/self-hosted/': 1, '/guides/token-costs/': 1, '/guides/model-routing/': 6, '/guides/agentic-sdlc/': 1 });
});

test('reading links stay underlined in default, visited, hover and focus states', async ({ page, request }) => {
  for (const path of [...await guideRoutes(request), explorer]) {
    await visit(page, path, 1440);
    await page.mouse.move(0, 0);
    const link = page.getByRole('main').locator('a[href]:not(.journal-button)').first();
    await expect(link).toHaveCSS('text-decoration-line', 'underline');
    await expect(link).toHaveCSS('color', 'rgb(111, 211, 190)');
    // Browsers intentionally hide history-sensitive computed styles. Check a
    // matching visited rule with explicit paint, then exercise hover and focus.
    const visited = await link.evaluate(el => {
      const rules = [...document.styleSheets].flatMap(sheet => [...sheet.cssRules]);
      return rules.some(rule => rule.selectorText?.includes(':visited') && rule.style.color &&
        el.matches(rule.selectorText.replaceAll(':visited', ':any-link')));
    });
    expect.soft(visited, `${path}: explicit visited state`).toBe(true);
    await link.hover();
    await expect.soft(link).toHaveCSS('color', 'rgb(145, 228, 209)', { timeout: 700 });
    await expect(link).toHaveCSS('text-decoration-line', 'underline');
    await page.mouse.move(0, 0);
    await link.press('Shift');
    await expect(link).toBeFocused();
    await expect(link).toHaveCSS('outline-style', 'solid');
    await expect(link).toHaveCSS('outline-color', 'rgb(232, 234, 227)');
    await expect(link).toHaveCSS('text-decoration-line', 'underline');
  }
});

for (const width of [390, 768, 1440]) {
  test(`explorer wordmark, heading and footer share the same edge at ${width}px`, async ({ page }) => {
    await visit(page, explorer, width);
    const edges = await Promise.all([
      page.getByRole('banner').getByRole('link', { name: 'JB Research Solutions' }),
      page.getByRole('heading', { level: 1 }),
      page.getByRole('contentinfo').getByText('JB Research Solutions', { exact: true }),
    ].map(async locator => (await locator.boundingBox()).x));
    expect(Math.max(...edges) - Math.min(...edges), `x = ${edges.join(', ')}`).toBeLessThanOrEqual(1);
  });
}

test('explorer inspection keeps focus visible on the selected node and clear action', async ({ page }) => {
  await visit(page, explorer, 390);
  await page.getByRole('button', { name: 'Repair', exact: true }).press('Enter');
  const node = page.getByRole('button', { name: 'Track job status' }).first();
  await node.press('Enter');
  await expect(node).toBeFocused();
  await expect(node).toHaveAttribute('aria-pressed', 'true');
  await expect(node).toHaveCSS('outline-color', 'rgb(232, 234, 227)');
  const inspector = page.getByRole('region', { name: 'Node inspector' });
  await expect(inspector).toContainText('whose status it can follow through completion');
  await expect(inspector).toHaveCSS('background-color', 'rgb(43, 51, 42)');
  const clear = inspector.getByRole('button', { name: 'Clear selection' });
  await clear.press('Shift');
  await expect(clear).toBeFocused();
  await expect(clear).toHaveCSS('outline-style', 'solid');
  await expect(clear).toHaveCSS('outline-color', 'rgb(232, 234, 227)');
  expect((await page.evaluate(auditPaint)).findings).toEqual({ text: [], edge: [], radius: [], amber: [] });
  await clear.press('Enter');
  await expect(inspector).toContainText('Select a node');
});

test('the served explorer CSP meta tag is byte-identical to dcdc569', async ({ request }) => {
  const response = await request.get(explorer);
  expect(response.ok()).toBe(true);
  const tags = (await response.text()).match(/<meta http-equiv="Content-Security-Policy"[^>]*>/g);
  expect(tags).toHaveLength(1);
  expect(digest(tags[0])).toBe('8b739afc7cec9f4c084398a9fe0c2f73370963d21262a79f5f6e18d326766bf6');
});
