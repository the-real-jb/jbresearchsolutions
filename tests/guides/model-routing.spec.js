import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { containsPrivateName, PRIVATE_NAME_HASHES } from '../../scripts/check-public-artifacts.mjs';

const path = '/guides/model-routing/';
const catalog = JSON.parse(readFileSync(new URL('../../docs/research/model-catalog.json', import.meta.url), 'utf8'));
const arena = JSON.parse(readFileSync(new URL('../../docs/research/arena-rankings.json', import.meta.url), 'utf8'));
const modelsByProvider = Object.groupBy(catalog.models, model => model.provider);
const providerNames = {
  anthropic: 'Anthropic',
  'openai-codex': 'OpenAI Codex',
  copilot: 'GitHub Copilot',
  'opencode-go': 'OpenCode Go',
  gemini: 'Google Gemini',
};

test('the guide has no data-testid attributes', async ({ page }) => {
  await page.goto(path);
  await expect(page.locator('[data-testid]')).toHaveCount(0);
});

test('the guide is served, listed in the sitemap, and links to contact and home', async ({ page, request }) => {
  const response = await page.goto(path);
  expect(response.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Which model for which job');
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.status()).toBe(200);
  expect(await sitemap.text()).toContain(`<loc>https://jbresearchsolutions.com${path}</loc>`);
  await expect(page.getByRole('link', { name: 'Plan your pipeline' })).toHaveAttribute('href', '/#contact');
  await expect(page.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/');
  const sections = page.getByRole('navigation', { name: 'Guide sections' });
  await sections.getByRole('link', { name: 'Provider catalogs' }).press('Enter');
  const providers = page.locator('#providers');
  await expect(providers).toBeFocused();
  await expect(providers.getByRole('heading', { level: 2 })).toBeInViewport();
  await providers.getByRole('link', { name: 'Anthropic', exact: true }).press('Enter');
  const anthropic = page.locator('#anthropic');
  await expect(anthropic).toBeFocused();
  await expect(anthropic.getByRole('heading', { level: 3 })).toBeInViewport();
});

test('the guide footer actions keep their compact layout', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(path);
  const actions = page.locator('.guide-footer .journal-actions');
  await expect.soft(actions).toHaveCSS('border-top-width', '0px');
  await expect.soft(actions).toHaveCSS('padding-top', '0px');
  // The single row of actions measured 48px at this width on dcdc569.
  await expect.poll(async () => (await actions.boundingBox())?.height).toBe(48);
});

test('all catalog IDs appear once per provider, with evidence or a catalog-only label', async ({ page }) => {
  await page.goto(path);
  await expect(page.getByRole('table', { name: / model catalog$/ })).toHaveCount(Object.keys(modelsByProvider).length);
  const priceLabel = `Vendor list price, ${catalog.generated}`;
  for (const [provider, models] of Object.entries(modelsByProvider)) {
    const table = page.getByRole('table', { name: `${providerNames[provider]} model catalog`, exact: true });
    await expect(table).toHaveCount(1);
    const groups = table.locator(':scope > tbody');
    const retiring = models.filter(model => model.superseded === true);
    await expect(groups).toHaveCount(retiring.length ? 2 : 1);
    if (retiring.length) {
      await expect(groups.last()).toHaveAccessibleName('Superseded or retiring');
      await expect(groups.last().locator('tr').first().locator('th[scope="rowgroup"]')).toHaveText('Superseded or retiring');
      await expect(groups.last().locator('th[scope="row"] code')).toHaveText(retiring.map(model => model.id));
    }
    const rows = await table.locator('tbody tr:not(:has(> th[scope="rowgroup"]))').evaluateAll(nodes => nodes.map(row => ({
      id: row.querySelector('th[scope="row"] code')?.textContent,
      tier: row.cells[1]?.textContent,
      goodAt: row.cells[2]?.textContent,
      tradeoff: row.cells[3]?.textContent,
      cellText: Array.from(row.cells, cell => cell.textContent),
      hasAccountLabel: row.cells[0]?.textContent.includes('Account-discovered'),
      hasSources: row.cells[5]?.querySelectorAll('a[href]').length > 0,
      sources: Array.from(row.querySelectorAll('a[href]'), link => ({ url: link.href, label: link.textContent.trim() })),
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
        expect(row.sources.map(source => source.url), name).toEqual([...new Set(model.sources.filter(source => /^https?:\/\//.test(source)))].map(source => new URL(source).href));
        for (const { label, url } of row.sources) {
          expect(label, url).toMatch(/\S/);
          expect(label, url).not.toBe(new URL(url).hostname);
          expect(label, url).not.toMatch(/\(\d+\)$/);
        }
        expect(new Set(row.sources.map(source => source.label)).size, name).toBe(row.sources.length);
        if (!model.strengths) expect(row.goodAt, name).toMatch(/^No vendor strength statement; see tradeoff and sources/);
        if (!model.weaknesses) expect(row.tradeoff, name).toMatch(/^No vendor tradeoff statement/);
        for (const cellText of row.cellText) expect(cellText.split(priceLabel).length - 1, name).toBeLessThanOrEqual(1);
      } else {
        expect(row.cellCount, name).toBe(4);
        expect(row.goodAt, name).toBe('Hermes catalog only');
        expect(row.sources, name).toEqual([]);
      }
    }
  }
  const opus = page.locator('#model-anthropic-claude-opus-5-5 td').nth(2);
  await expect(opus).toContainText(priceLabel);
  for (const label of ['Anthropic models overview', 'GitHub Copilot model comparison', 'OpenCode Go docs']) {
    await expect(page.getByRole('link', { name: label, exact: true }).first()).toBeAttached();
  }
});

test('models added from vendor pages say they were not in the Hermes list that was read', async ({ page }) => {
  await page.goto(path);
  const added = catalog.models.filter(model => model.hermes_listing === 'vendor-listed');
  expect(added.map(model => `${model.provider}/${model.id}`)).toEqual(expect.arrayContaining([
    'anthropic/claude-opus-5-6', 'anthropic/claude-sonnet-5-6', 'gemini/gemini-helium',
  ]));
  for (const model of catalog.models) {
    const header = page.locator(`[id="model-${model.provider}-${model.id}"]`).getByRole('rowheader');
    const label = header.getByText('Not in the Hermes list checked', { exact: true });
    await expect(label, `${model.provider}/${model.id}`).toHaveCount(added.includes(model) ? 1 : 0);
  }
  await expect(page.getByRole('contentinfo').or(page.locator('.guide-footer')).filter({ hasText: 'Model lists from Hermes Agent source' }))
    .toContainText(`read ${catalog.hermes_source.checked}`);
});

test('Arena agent rankings sit in their own column, only on models whose name matches exactly', async ({ page }) => {
  await page.goto(path);
  const cell = (provider, id) => page.locator(`[id="model-${provider}-${id}"]`).getByRole('cell').last();
  for (const name of Object.values(providerNames)) {
    await expect(page.getByRole('table', { name: `${name} model catalog`, exact: true }).getByRole('columnheader').last())
      .toHaveText('Arena agent ranking');
  }
  const total = arena.rows.length;
  const opus = arena.rows.filter(row => row.model_name.startsWith('Claude Opus 5.5 ('));
  expect(opus).toHaveLength(2);
  // Anthropic writes this ID with dashes and Copilot with dots; both are the same Arena model.
  for (const [provider, id] of [['anthropic', 'claude-opus-5-5'], ['copilot', 'claude-opus-5.5']]) {
    await expect(cell(provider, id).getByRole('listitem')).toHaveText(opus.map(row =>
      new RegExp(`^${row.model_name.match(/\((.+)\)$/)[1]}: rank ${row.rank} of ${total}, score ${row.score.toFixed(3)} `)));
  }
  const hy4 = arena.rows.find(row => row.model_name === 'Hy4');
  await expect(cell('opencode-go', 'hy4')).toHaveText(
    `Rank ${hy4.rank} of ${total}, score ${hy4.score.toFixed(3)} (${hy4.score_ci_lower.toFixed(3)} to ${hy4.score_ci_upper.toFixed(3)})`);
  // A contributor tier, a preview and a dated build must not borrow a relative's score.
  for (const [provider, id] of [['opencode-go', 'muse-spark-1.3-contributor'], ['opencode-go', 'step-5'],
    ['opencode-go', 'deepseek-v4.1-flash']]) {
    await expect(cell(provider, id), id).toHaveText('No match in this snapshot');
  }
});

test('Arena rankings carry their date, credit and license, and say they do not set the picks', async ({ page }) => {
  await page.goto(path);
  const note = page.getByRole('note', { name: 'About the Arena rankings' });
  await expect(note.locator('time')).toHaveAttribute('datetime', arena.published);
  await expect(note).toContainText('do not set the recommendations');
  await expect(note.getByRole('link', { name: 'Arena leaderboard dataset' })).toHaveAttribute('href', arena.dataset_url);
  await expect(note.getByRole('link', { name: 'CC BY 4.0' })).toHaveAttribute('href', arena.license_url);
  await expect(note.getByRole('link', { name: 'How Arena scores agents' })).toHaveAttribute('href', arena.methodology_url);
});

test('the guide includes the catalog profile recommendations and worked documentation examples', async ({ page }) => {
  await page.goto(path);
  const profiles = page.getByRole('table', { name: 'Recommended profile pairings', exact: true });
  await expect(profiles.getByRole('rowheader')).toHaveText(catalog.role_recommendations.map(profile => profile.role));
  const documentation = page.locator('section').filter({
    has: page.getByRole('heading', { name: 'Delegating documentation: worked examples', level: 2, exact: true }),
  });
  await expect(documentation.getByRole('heading', { level: 3 })).toHaveText(
    catalog.documentation_delegation_examples.map(example => example.task),
  );
  const hydrogen = page.locator('#model-gemini-gemini-4-hydrogen');
  const apiReference = page.getByRole('article').filter({ has: page.getByRole('heading', { name: /Regenerate an API reference/ }) });
  for (const section of [hydrogen, apiReference]) {
    await expect(section).toContainText('move up to Neon or Carbon');
    await expect(section).not.toContainText(/escalate to Neon/i);
  }
});

test('documentation examples link to their catalog sources', async ({ page }) => {
  await page.goto(path);
  const documentation = page.locator('#documentation');
  for (const example of catalog.documentation_delegation_examples.filter(example => example.sources?.length)) {
    const card = documentation.getByRole('article').filter({
      has: page.getByRole('heading', { name: example.task, level: 3, exact: true }),
    });
    await expect(card).toHaveCount(1);
    for (const source of example.sources) {
      const url = new URL(source).href;
      const link = card.getByRole('link').and(card.locator(`[href=${JSON.stringify(url)}]`));
      await expect(link, `${example.task}: ${url}`).toHaveAccessibleName(/\S/);
      await expect(link).toHaveAttribute('rel', 'noopener');
      await expect(link).not.toHaveAttribute('target', /.*/);
    }
  }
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
      await expect(table.locator('thead th:not([scope="col"]), tbody th:not([scope="row"], [scope="rowgroup"])')).toHaveCount(0);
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
