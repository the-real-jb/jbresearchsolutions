import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { containsPrivateName, PRIVATE_NAME_HASHES } from '../../scripts/check-public-artifacts.mjs';

const path = '/guides/model-routing/';
const catalog = JSON.parse(readFileSync(new URL('../../docs/research/model-catalog.json', import.meta.url), 'utf8'));
const modelsByProvider = Object.groupBy(catalog.models, model => model.provider);

test('the guide is served, listed in the sitemap, and links to contact and home', async ({ page, request }) => {
  const response = await page.goto(path);
  expect(response.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Which model for which job');
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.status()).toBe(200);
  expect(await sitemap.text()).toContain(`<loc>https://jbresearchsolutions.com${path}</loc>`);
  await expect(page.getByRole('link', { name: 'Plan your pipeline' })).toHaveAttribute('href', '/#contact');
  await expect(page.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/');
});

test('all catalog IDs appear once per provider, with evidence or a catalog-only label', async ({ page }) => {
  await page.goto(path);
  await expect(page.getByTestId(/^provider-/)).toHaveCount(Object.keys(modelsByProvider).length);
  for (const [provider, models] of Object.entries(modelsByProvider)) {
    const rows = await page.getByTestId(`provider-${provider}`).locator('tbody tr').evaluateAll(nodes => nodes.map(row => ({
      id: row.querySelector('th[scope="row"] code')?.textContent,
      tier: row.cells[1]?.textContent,
      goodAt: row.cells[2]?.textContent,
      hasAccountLabel: row.cells[0]?.textContent.includes('Account-discovered'),
      hasSources: row.cells[5]?.querySelectorAll('a[href]').length > 0,
      sourceUrls: Array.from(row.querySelectorAll('a[href]'), link => link.getAttribute('href')),
      cellCount: row.cells.length,
    })));
    expect(rows.map(row => row.id).sort(), provider).toEqual(models.map(model => model.id).sort());
    for (const model of models) {
      const row = rows.find(row => row.id === model.id);
      const name = `${provider}/${model.id}`;
      expect(row.tier, name).toBe(model.tier);
      expect(row.hasAccountLabel, name).toBe(model.hermes_listing === 'account-discovered');
      if (model.confidence === 'verified-vendor') {
        expect(row.hasSources, name).toBe(true);
        expect(row.sourceUrls, name).toEqual([...new Set(model.sources.filter(source => /^https?:\/\//.test(source)))].map(source => new URL(source).href));
        if (!model.strengths) expect(row.goodAt, name).toMatch(/^Not documented/);
      } else {
        expect(row.cellCount, name).toBe(3);
        expect(row.goodAt, name).toBe('Hermes catalog only');
        expect(row.sourceUrls, name).toEqual([]);
      }
    }
  }
});

test('the guide includes the catalog profile recommendations and worked documentation examples', async ({ page }) => {
  await page.goto(path);
  await expect(page.getByTestId('model-guide-profiles').getByRole('rowheader')).toHaveText(catalog.role_recommendations.map(profile => profile.role));
  await expect(page.getByTestId('model-guide-doc-examples').getByRole('heading', { level: 3 })).toHaveText(
    catalog.documentation_delegation_examples.map(example => example.task),
  );
});

for (const width of [390, 1440]) {
  test(`tables are labelled, keyboard-scrollable when needed, and contained at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 840 });
    await page.goto(path);
    const tables = page.getByRole('table');
    await expect(tables).toHaveCount(Object.keys(modelsByProvider).length + 1);
    for (const table of await tables.all()) {
      await expect(table).toHaveJSProperty('tagName', 'TABLE');
      const caption = table.locator('caption');
      await expect(caption).toHaveText(/\S/);
      const region = page.getByRole('region', { name: await caption.textContent(), exact: true });
      await expect(region.getByRole('table')).toHaveCount(1);
      await expect(region).toHaveAttribute('tabindex', '0');
      await expect(table.locator('thead th:not([scope="col"]), tbody th:not([scope="row"])')).toHaveCount(0);
      if (width === 390) {
        const hintId = await region.getAttribute('aria-describedby');
        await expect(page.locator(`[id="${hintId}"]`)).toBeVisible();
        await expect(region).toHaveAccessibleDescription('Scroll sideways for more columns.');
        expect(await region.evaluate(node => node.scrollWidth > node.clientWidth)).toBe(true);
        await region.focus();
        await expect(region).toBeFocused();
        await page.keyboard.press('ArrowRight');
        await expect.poll(() => region.evaluate(node => node.scrollLeft)).toBeGreaterThan(0);
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test('public guide HTML contains no personal names, private identifiers, or local paths', async ({ request }) => {
  const response = await request.get(path);
  expect(response.status()).toBe(200);
  const html = await response.text();
  // Assert on the presence flag instead of printing a potential disclosure in CI logs.
  expect(/James|Bolding|hermes_cli\/|provider_models_cache\.json|(?:~\/|\/Users\/|\/home\/|file:\/\/)|\.hermes\//i.test(html)).toBe(false);
  expect(containsPrivateName(html, PRIVATE_NAME_HASHES)).toBe(false);
});
