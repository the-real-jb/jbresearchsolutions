import { expect, test } from '@playwright/test';
import { cases } from '../../src/content/cases.js';

const heading = 'Evidence from the reference builds';
const straight = text => text.replaceAll('’', "'").replace(/[“”]/g, '"');
const marks = { pass: 'Passed', fail: 'Failed', unverified: 'Not verified' };

async function openPortfolio(page) {
  expect((await page.goto('/work/')).status()).toBe(200);
  return page.getByRole('main');
}

test('W1: the portfolio has the approved heading, metadata, and sitemap entry', async ({ page, request }) => {
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBe(true);
  expect(await sitemap.text()).toContain('<loc>https://jbresearchsolutions.com/work/</loc>');
  const main = await openPortfolio(page);
  const intro = 'What broke, what I changed, and what the checks actually proved.';
  await expect(main.getByRole('heading', { level: 1 })).toHaveText(heading);
  await expect(main.getByText(intro, { exact: true })).toBeVisible();
  await expect(page).toHaveTitle('Work Portfolio | JB Research Solutions');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', intro);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://jbresearchsolutions.com/work/');
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', 'https://jbresearchsolutions.com/work/');
  await expect(main.getByRole('region', { name: 'Case records' }).locator('time')).toHaveCount(0);
  await expect(main.getByText('The pipeline documents itself.', { exact: true })).toHaveCount(0);
});

test('W2: static case records preserve all approved fields, marks, and proof in order', async ({ page, request }) => {
  const main = await openPortfolio(page);
  const section = main.getByRole('region', { name: 'Case records' });
  const records = section.getByRole('article');
  await expect(records.getByRole('heading', { level: 3 })).toHaveText(cases.map(entry => straight(entry.title)));
  for (const [index, entry] of cases.entries()) {
    const record = records.nth(index);
    await expect(record).toBeVisible();
    await expect(record.locator('dt')).toHaveText(['Before', 'Change', 'Evidence', 'Limits']);
    const values = record.locator('dd');
    await expect(values.nth(0)).toHaveText(straight(entry.before));
    await expect(values.nth(1)).toHaveText(straight(entry.change));
    const marked = ({ status, text }) => status ? `${marks[status]} ${straight(text)}` : straight(text);
    await expect(values.nth(2).getByRole('listitem')).toHaveText(entry.evidence.map(marked));
    if (entry.limits.length === 1) await expect(values.nth(3)).toHaveText(marked(entry.limits[0]));
    else await expect(values.nth(3).getByRole('listitem')).toHaveText(entry.limits.map(marked));
    await expect(record.locator('[data-status] .status')).toHaveText([...entry.evidence, ...entry.limits]
      .filter(item => item.status).map(item => marks[item.status]));
    const link = record.getByRole('link', { name: entry.link.label, exact: true });
    await expect(link).toHaveAttribute('href', entry.link.href);
    const destination = await request.get(entry.link.href);
    expect(destination.status()).toBe(200);
    expect(await destination.text()).toContain('<h1>');
    await expect(record.getByRole('link')).toHaveCount(entry.slug === 'architecture-reference' ? 3 : 1);
  }
  const architectureRecord = records.filter({ hasText: 'From a tangled web to a clean architecture' });
  const architecture = architectureRecord.getByRole('figure').filter({ hasText: 'Conceptual comparison' });
  await expect(architecture.locator('figcaption')).toHaveText('Conceptual comparison, not an internal system map. The cleaner design is the goal, not a deployed result.');
  for (const [name, href] of [['Follow the repair step by step', '/work/architecture-reference/explorer/?view=repair'], ['Open the explorer', '/work/architecture-reference/explorer/']]) {
    await expect(architectureRecord.getByRole('link', { name, exact: true })).toHaveAttribute('href', href);
  }
  const excerpt = records.filter({ hasText: 'A diagnostic console that starts in read-only mode' }).getByRole('figure');
  await expect(excerpt.locator('figcaption')).toHaveText('Illustrative excerpt, not a captured session.');
  await expect(excerpt.locator('code')).toHaveText('mode: READ-ONLY\nclear diagnostic codes: blocked');
});

test('W3: two artifact cards link to repair, QA and the full explorer without an iframe', async ({ page }) => {
  const main = await openPortfolio(page);
  await expect(page.locator('iframe')).toHaveCount(0);
  const cards = main.getByRole('region', { name: 'Artifacts' }).getByRole('article');
  await expect(cards.getByRole('heading', { level: 3 })).toHaveText([
    'A scan is not done just because the request came back.', 'Follow the scan through the system.',
  ]);
  await expect(cards.first().getByRole('listitem')).toHaveText([
    'Start with the user need', 'Trace the break', 'Change one path', 'Prove it works', 'Map what comes next',
  ]);
  await expect(cards.last()).toContainText('Switch between the tangled path, the repair, the QA checks, and the cleaner target. Select a node to see why it matters.');
  await expect(cards.last()).toContainText("Public reconstruction of one workflow. Labels are generalized; the diagrams are not the app's topology.");
  const repair = cards.first().getByRole('link', { name: 'Follow the repair step by step' });
  await expect(repair).toHaveAttribute('href', '/work/architecture-reference/explorer/?view=repair');
  await repair.press('Enter');
  await expect(page).toHaveURL(/\/explorer\/\?view=repair$/);
  await expect(page.getByRole('button', { name: 'Repair', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await openPortfolio(page);
  const qa = cards.first().getByRole('link', { name: 'Read what the checks covered' });
  await expect(qa).toHaveAttribute('href', '/work/architecture-reference/#qa-validation');
  await qa.click();
  await expect(page).toHaveURL(/\/architecture-reference\/#qa-validation$/);
  await expect(page.locator('#qa-validation')).toBeInViewport();
  await openPortfolio(page);
  const explorer = cards.last().getByRole('link', { name: 'Open full-screen explorer' });
  await expect(explorer).toHaveAttribute('href', '/work/architecture-reference/explorer/');
  await explorer.click();
  await expect(page).toHaveURL(/\/explorer\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Architecture explorer' })).toBeVisible();
});

test('the closing band returns to the Home contact form', async ({ page }) => {
  const main = await openPortfolio(page);
  const link = main.getByRole('link', { name: 'Discuss your project' });
  await expect(link).toHaveAttribute('href', '/#contact');
  await link.click();
  await expect(page).toHaveURL(/\/#contact$/);
  await expect(page.locator('#contact')).toBeInViewport();
});
