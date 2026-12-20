import { test, expect } from '@playwright/test';

const slugs = ['agentic-sdlc', 'execution-risk-review', 'architecture-reference', 'contact-recovery', 'obd-lab'];
const record = (page, slug) => page.getByTestId(`selected-work-record-${slug}`);

async function openArchitectureRecord(page) {
  await page.goto('/work/');
  const entry = record(page, 'architecture-reference');
  await expect(entry).toBeVisible();
  return entry;
}

test('portfolio records preserve case order, keyboard entry and evidence status', async ({ page }) => {
  await page.goto('/work/');
  const cases = page.getByRole('region', { name: 'Case records' });
  await expect(cases.getByRole('article')).toHaveCount(5);
  for (const [index, slug] of slugs.entries()) await expect(cases.getByRole('article').nth(index)).toHaveAttribute('id', `case-${slug}`);
  await expect(record(page, 'obd-lab').getByText('Not verified', { exact: true })).toBeVisible();
  await expect(record(page, 'obd-lab').locator('[data-status="unverified"] svg')).toBeVisible();
  await expect(record(page, 'obd-lab').locator('[data-status="pass"]')).toHaveCount(0);
  const incident = record(page, 'contact-recovery');
  await expect(incident.locator('[data-status="fail"]')).toContainText('Contact API failed (503)');
  await expect(incident.locator('[data-status="pass"]')).toHaveCount(2);
  await incident.getByRole('link', { name: 'Read the contact recovery case study' }).press('Enter');
  await expect(page).toHaveURL(/\/work\/contact-recovery\/$/);
});

test.describe('no JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('Home’s public proof link opens all five records without scripting', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'See the work portfolio' }).press('Enter');
    await expect(page).toHaveURL(/\/work\/$/);
    const work = page.getByRole('region', { name: 'Case records' });
    await expect(work.getByRole('link', { name: /^Read the .+ case study$/ })).toHaveCount(5);
    for (const slug of slugs) {
      const entry = record(page, slug);
      await expect(entry.getByRole('term')).toHaveText(['Before', 'Change', 'Evidence', 'Limits']);
      await expect(entry.getByRole('definition')).toHaveCount(4);
      await expect(entry.getByRole('heading')).toBeVisible();
    }
    await expect(record(page, 'architecture-reference').getByRole('img')).toHaveCount(2);
    await record(page, 'obd-lab').getByRole('link', { name: 'Read the OBD lab case study' }).click();
    await expect(page).toHaveURL(/\/work\/obd-lab\/$/);
  });
});

for (const width of [390, 1440]) {
  test(`evidence fields do not collide at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const entry = await openArchitectureRecord(page);
    await page.evaluate(() => document.fonts.ready);
    await expect(entry.getByRole('term')).toHaveCount(4);
    for (const term of await entry.getByRole('term').all()) {
      const first = await term.boundingBox();
      const definition = await term.locator('+ dd').boundingBox();
      if (width < 640) expect(definition.y).toBeGreaterThanOrEqual(first.y + first.height);
      else expect(definition.x - first.x - first.width).toBeGreaterThanOrEqual(8);
    }
  });
}

test('narrow visitors can read the comparison and open the repair by keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const entry = await openArchitectureRecord(page);
  await expect(entry.getByRole('img', { name: 'Separate paths show clearer ownership' })).toBeVisible();
  await expect(entry.getByRole('img', { name: 'Crossing paths show overlapping dependencies' })).toBeVisible();
  await expect(entry.getByText(/Conceptual comparison, not an internal system map/)).toBeVisible();
  await entry.getByRole('link', { name: 'Follow the repair step by step' }).press('Enter');
  await expect(page.getByRole('button', { name: 'Repair', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

test('portfolio record lamp responds to hover and focus but disappears in reduced motion', async ({ page }) => {
  const entry = await openArchitectureRecord(page);
  const paint = property => entry.evaluate((el, name) => getComputedStyle(el, '::before').getPropertyValue(name), property);
  await entry.hover();
  await expect.poll(() => paint('opacity')).toBe('1');
  await page.mouse.move(0, 0);
  await expect.poll(() => paint('opacity')).toBe('0');
  await entry.getByRole('link', { name: 'Read the architecture reference case study' }).focus();
  await expect.poll(() => paint('opacity')).toBe('1');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await paint('background-image')).toBe('none');
});

test.describe('static work portfolio lamp', () => {
  const lamp = entry => entry.evaluate(el => getComputedStyle(el, '::before').backgroundImage);

  test('record lamp follows the pointer and focus on /work/ and disappears in reduced motion', async ({ page }) => {
    await page.goto('/work/');
    const entry = record(page, 'architecture-reference');
    await entry.scrollIntoViewIfNeeded();
    await entry.hover({ position: { x: 40, y: 65 } });
    expect(await lamp(entry)).toContain('at 40px 65px');
    await page.mouse.move(0, 0);
    await entry.getByRole('link', { name: 'Read the architecture reference case study' }).focus();
    expect(await lamp(entry)).toMatch(/at \d+px \d+px/);
    expect(await lamp(entry)).not.toContain('at 40px 65px');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await lamp(entry)).toBe('none');
  });

  test('record lamp stays put under reduced motion when the pointer moves on /work/', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/work/');
    const entry = record(page, 'architecture-reference');
    await entry.hover({ position: { x: 40, y: 65 } });
    await expect(entry).toHaveJSProperty('style.cssText', '');
  });

  test.describe('no JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('record lamp stays centred and inert on /work/', async ({ page }) => {
      await page.goto('/work/');
      const entry = record(page, 'architecture-reference');
      await entry.hover({ position: { x: 40, y: 65 } });
      expect(await lamp(entry)).not.toMatch(/at \d+px/);
    });
  });
});
