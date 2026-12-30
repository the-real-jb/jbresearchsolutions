import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { reviewDateProblem } from './guide-checks.js';

const sectionsByGuide = {
  risks: [
    'what-this-page-covers', 'risks-for-enterprises', 'risks-for-small-businesses',
    'risks-for-both', 'the-ecosystem-changes-month-to-month', 'how-i-help',
  ],
  guardrails: [
    'what-a-runaway-is-and-why-gates-matter', 'cost-and-iteration-caps', 'loop-guards',
    'tool-call-limits', 'approval-prompts-and-unattended-mode-blocks', 'isolated-worktrees',
    'least-privilege-tools-and-credentials', 'read-only-verifiers', 'tests-before-code',
    'independent-qa-on-a-different-model-family', 'risk-labels-drive-review-strictness',
    'off-by-default-flags', 'owner-gates', 'one-policy-three-enforcers', 'work-in-progress-limits',
    'escalation-after-three-failed-correction-cycles', 'context-compression-and-fallback-providers',
    'human-readable-receipts', 'how-my-limits-changed', 'how-i-help',
  ],
  'self-hosted': [
    'the-workflow-does-not-belong-to-a-provider', 'three-ways-to-source-models',
    'building-a-fully-self-hosted-team', 'what-you-give-up', 'a-staged-path', 'how-i-help',
  ],
  'token-costs': [
    'tokens-and-context', 'what-fills-the-context-on-every-turn', 'why-add-ons-cost-tokens-even-when-unused',
    'how-i-keep-the-standing-cost-down', 'how-my-setup-changed-over-time', 'an-audit-checklist-you-can-run',
    'how-i-help',
  ],
};
const hubLinks = {
  'agentic-sdlc': 'Agentic software delivery, explained',
  'model-routing': 'Model routing',
  risks: 'Risks of adopting agentic development, and how to manage them',
  guardrails: 'Gates that stop runaway agents',
  'self-hosted': 'Your models, your hardware',
  'token-costs': 'Where tokens go and how to cut them',
};
const guidePaths = ['/guides/', ...Object.keys(sectionsByGuide).map(slug => `/guides/${slug}/`)];
const forbidden = /\b(?:James|Bolding)\b|gametime|\/Users\/|\.hermes|hermes_cli|alpaca|coolify|\bDRAFT\b/i;

async function expectReviewDate(page) {
  const reviewed = page.getByText(/^Last reviewed:/);
  await expect(reviewed).toHaveCount(1);
  await expect(reviewed).toBeVisible();
  expect(reviewDateProblem(await reviewed.innerText())).toBeNull();
}

async function openGuide(page, path) {
  const response = await page.goto(path);
  expect(response.status()).toBe(200);
  expect(forbidden.test(await response.text()), `${path} must not contain forbidden copy`).toBe(false);
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expectReviewDate(page);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://jbresearchsolutions.com${path}`);
}

for (const path of guidePaths) {
  test(`${path} has no data-testid attributes`, async ({ page }) => {
    await openGuide(page, path);
    expect(await page.locator('[data-testid]').count(), `${path} must not use data-testid`).toBe(0);
  });
}

// The primer has its own spec and does not go through openGuide.
test('the agentic SDLC primer shows a valid review date', async ({ page }) => {
  await page.goto('/guides/agentic-sdlc/');
  await expectReviewDate(page);
});

test('guides hub lists all six guides with descriptions at 390px', async ({ page, request }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openGuide(page, '/guides/');
  const cards = page.getByRole('main').getByRole('listitem');
  await expect(cards).toHaveCount(Object.keys(hubLinks).length);
  for (const [slug, name] of Object.entries(hubLinks)) {
    const link = page.getByRole('link', { name, exact: true });
    const card = cards.filter({ has: link });
    await expect(card.getByRole('link', { name, exact: true })).toHaveAttribute('href', `/guides/${slug}/`);
    await expect(card.locator('p')).toHaveText(/\S/);
  }
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.status()).toBe(200);
  const xml = await sitemap.text();
  for (const path of guidePaths) {
    expect(xml).toContain(`<loc>https://jbresearchsolutions.com${path}</loc>`);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

for (const [slug, sectionIds] of Object.entries(sectionsByGuide)) {
  test(`${slug} has keyboard navigation, cited links and its contact action`, async ({ page }) => {
    await openGuide(page, `/guides/${slug}/`);
    const sections = page.locator('article > section');
    await expect(sections).toHaveCount(sectionIds.length);
    const tocLinks = page.getByRole('navigation', { name: 'On this page' }).getByRole('link');
    await expect(tocLinks).toHaveCount(sectionIds.length);
    for (const [index, id] of sectionIds.entries()) {
      const section = page.locator(`#${id}`);
      await expect(sections.nth(index)).toHaveAttribute('id', id);
      const link = tocLinks.nth(index);
      await expect(link).toHaveAttribute('href', `#${id}`);
      await link.press('Enter');
      await expect(section).toBeFocused();
      await expect(section.getByRole('heading', { level: 2 })).toBeInViewport();
    }
    await expect(page.locator('#how-i-help').getByRole('link', { name: 'Plan your pipeline' })).toHaveAttribute('href', '/#contact');
    await expect(page.getByRole('link', { name: 'All guides' })).toHaveAttribute('href', '/guides/');
    await expect(page.getByRole('link', { name: 'Home', exact: true })).toHaveAttribute('href', '/');

    const sources = readFileSync(new URL(`../../docs/research/${slug}-sources.md`, import.meta.url), 'utf8');
    const urls = new Set(sources.match(/https?:\/\/[^\s|)]+/g));
    const externalLinks = await page.getByRole('main').locator('a[href]').evaluateAll(links => links
      .filter(link => link.origin !== location.origin && /^https?:$/.test(link.protocol))
      .map(link => ({ href: link.getAttribute('href'), noopener: link.relList.contains('noopener') })));
    expect(externalLinks.length).toBeGreaterThan(0);
    for (const { href, noopener } of externalLinks) {
      expect(urls.has(href), `${href} must be recorded in ${slug}-sources.md`).toBe(true);
      expect(noopener, `${href} must set rel=noopener`).toBe(true);
    }
  });

  test(`${slug} fits 390px and any wide table scrolls by keyboard`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openGuide(page, `/guides/${slug}/`);
    const tables = page.getByRole('table');
    await expect(tables).toHaveCount(['self-hosted', 'token-costs'].includes(slug) ? 1 : 0);
    for (const table of await tables.all()) {
      const region = page.getByRole('region', { name: /scroll horizontally/i }).filter({ has: table });
      await expect(region).toHaveCount(1);
      await expect(region).toHaveAttribute('tabindex', '0');
      await expect(table.locator('caption')).toHaveText(/\S/);
      expect(await table.locator('th:not([scope])').count()).toBe(0);
      await region.press('ArrowRight');
      await expect(region).toBeFocused();
      await expect.poll(() => region.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });
}

test('the risks guide gives every risk the same five-part structure', async ({ page }) => {
  await openGuide(page, '/guides/risks/');
  const groups = [
    ['risks-for-enterprises', 6],
    ['risks-for-small-businesses', 4],
    ['risks-for-both', 7],
  ];
  const labels = ['The risk.', 'How it shows up.', 'Why it happens.', 'How to reduce it.', 'How I help.'];
  for (const [id, count] of groups) {
    const section = page.locator(`#${id}`);
    await expect(section.getByRole('heading', { level: 3 })).toHaveCount(count);
    const items = section.locator('h3 + ul');
    await expect(items).toHaveCount(count);
    for (const item of await items.all()) {
      await expect(item.locator('li > strong')).toHaveText(labels);
    }
  }
  // No public source backs this claim, so the owner approved it only as personal experience.
  const pilot = page.locator('#risks-for-enterprises h3 + ul > li').filter({ hasText: /In my experience, [^.]*\bpilot/ });
  await expect(pilot).toHaveCount(1);
});
