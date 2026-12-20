import { expect, test } from '@playwright/test';

const explorer = '/work/architecture-reference/explorer/';
const chrome = [
  root => root.getByRole('banner', { includeHidden: true }),
  root => root.getByRole('contentinfo', { includeHidden: true }),
  root => root.locator('.journal-seam'),
];

async function expectChrome(root, visible) {
  for (const locate of chrome) {
    const part = locate(root);
    await expect(part).toHaveCount(1);
    if (visible) await expect(part).toBeVisible();
    else await expect.soft(part).toBeHidden();
  }
}

test('embedded explorer hides chrome without the main explorer script', async ({ page }) => {
  let stripped = false;
  await page.route(`**${explorer}?embed=1`, async route => {
    const response = await route.fetch();
    const html = await response.text();
    const withoutMain = html.replace(/<script>\s*\(\(\) => \{\s*const model = \{[\s\S]*?<\/script>/, '');
    stripped = withoutMain !== html;
    await route.fulfill({ response, body: withoutMain });
  });

  expect((await page.goto(`${explorer}?embed=1`)).ok()).toBe(true);
  expect(stripped).toBe(true);
  await expectChrome(page, false);
});

test('the Home teaser opens the standalone explorer with its own chrome', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('main iframe')).toHaveCount(0);
  await page.getByRole('link', { name: 'Open the interactive explorer' }).click();
  await expect(page.getByRole('group', { name: 'Before: one result could mean two things' })).toBeVisible();
  await expectChrome(page, true);
});

test('standalone explorer keeps its chrome visible', async ({ page }) => {
  expect((await page.goto(explorer)).ok()).toBe(true);
  await expectChrome(page, true);
});

for (const width of [390, 1440]) {
  test(`portfolio seam lines up with the content shell at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    expect((await page.goto('/work/')).ok()).toBe(true);
    const seam = await page.locator('main > .journal-seam').boundingBox();
    const section = await page.getByRole('main').locator(':scope > .journal-shell').last().boundingBox();
    expect(seam.x).toBeCloseTo(section.x, 0);
    expect(seam.width).toBeCloseTo(section.width, 0);
  });

  test(`model routing closing band meets its seam like other guides at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const measure = async path => {
      expect((await page.goto(path)).ok()).toBe(true);
      return page.locator('.journal-seam + .journal-close').evaluate(band => {
        const probe = document.createElement('div');
        probe.style.marginTop = 'var(--close-rise)';
        band.append(probe);
        const rise = getComputedStyle(probe).marginTop;
        probe.remove();
        return {
          margin: getComputedStyle(band).marginTop,
          rise,
          gap: band.getBoundingClientRect().top - band.previousElementSibling.getBoundingClientRect().bottom,
        };
      });
    };

    const guardrails = await measure('/guides/guardrails/');
    const modelRouting = await measure('/guides/model-routing/');
    expect(guardrails.margin).toBe(guardrails.rise);
    expect.soft(modelRouting.margin).toBe(modelRouting.rise);
    expect(Math.abs(modelRouting.gap - guardrails.gap),
      `model routing gap: ${modelRouting.gap}px; guardrails gap: ${guardrails.gap}px`).toBeLessThanOrEqual(1);
  });
}
