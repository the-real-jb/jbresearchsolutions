import { test, expect } from '@playwright/test';

const slugs = ['agentic-sdlc', 'architecture-reference', 'contact-recovery', 'obd-lab'];
const record = (page, slug) => page.getByTestId(`selected-work-record-${slug}`);

async function openArchitectureRecord(page) {
  await page.goto('/#work');
  await page.getByRole('tab', { name: 'Architecture', exact: true }).click();
  const entry = record(page, 'architecture-reference');
  await expect(entry).toBeVisible();
  return entry;
}

test('case tabs keep their order and support roving focus and selection', async ({ page }) => {
  await page.goto('/#work');
  const tabs = page.getByRole('tablist', { name: 'Select a case' });
  await expect(tabs.getByRole('tab')).toHaveText(['Agent-assisted SDLC', 'Architecture', 'Contact recovery', 'OBD lab']);
  const first = tabs.getByRole('tab', { name: 'Agent-assisted SDLC' });
  const architecture = tabs.getByRole('tab', { name: 'Architecture' });
  await expect(first).toHaveAttribute('aria-selected', 'true');
  await expect(record(page, 'agentic-sdlc')).toBeVisible();
  await first.focus();
  await page.keyboard.press('ArrowLeft');
  const obd = tabs.getByRole('tab', { name: 'OBD lab' });
  await expect(obd).toBeFocused();
  await expect(obd).toHaveAttribute('aria-selected', 'true');
  await expect(record(page, 'agentic-sdlc')).toBeHidden();
  await expect(record(page, 'obd-lab').getByText('Not verified', { exact: true })).toBeVisible();
  await expect(record(page, 'obd-lab').locator('[data-status="unverified"] svg')).toBeVisible();
  await expect(record(page, 'obd-lab').locator('[data-status="pass"]')).toHaveCount(0);
  await page.keyboard.press('Home');
  await expect(first).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(architecture).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.getByRole('tab', { name: 'Contact recovery' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('tabpanel')).toBeFocused();
  await expect(record(page, 'contact-recovery').locator('[data-status="fail"]')).toContainText('Contact API failed (503)');
  await expect(record(page, 'contact-recovery').locator('[data-status="pass"]')).toHaveCount(2);
});

test.describe('no JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the built homepage introduces the offer and keeps contact and all records available', async ({ page }) => {
    await page.goto('/');
    const intro = page.getByTestId('intro-section');
    await expect(intro.getByRole('heading', { level: 1 })).toHaveText('An agentic SDLC pipeline, tailored to your team.');
    await expect(intro.getByText('I’m a software quality engineer in Greenville, South Carolina. I build multi-agent delivery pipelines on Hermes Agent: analyst, architect, coder and QA agents, each running on the model suited to its job, with independent checks and a written record at every step. Then I adapt the pipeline to your stack, your risks and your release rules.', { exact: true })).toBeVisible();
    await expect(intro.getByRole('link', { name: 'Plan your pipeline' })).toHaveAttribute('href', 'mailto:jb@jbresearchsolutions.com');
    await intro.getByRole('link', { name: 'See how it works' }).press('Enter');
    await expect(page).toHaveURL(/#pipeline$/);
    await expect(page.getByTestId('pipeline-section')).toBeInViewport();
    const work = page.getByTestId('selected-work-section');
    await expect(work.getByRole('link', { name: /^Read the .+ case study$/ })).toHaveCount(4);
    for (const slug of slugs) {
      const entry = record(page, slug);
      await expect(entry.getByRole('term')).toHaveText(['Before', 'Change', 'Evidence', 'Limits']);
      await expect(entry.getByRole('definition')).toHaveCount(4);
      await expect(entry.getByRole('heading')).toBeVisible();
    }
    await expect(record(page, 'architecture-reference').getByRole('img')).toHaveCount(2);
    await record(page, slugs[3]).getByRole('link', { name: 'Read the OBD lab case study' }).click();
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

test('the narrow proof control switches diagrams via the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const entry = await openArchitectureRecord(page);
  const control = entry.getByTestId('selected-work-proof-toggle').and(entry.getByRole('group', { name: 'Diagram view' }));
  await expect(control.getByRole('button', { name: 'Before' })).toHaveAttribute('aria-pressed', 'true');
  await control.getByRole('button', { name: 'After repair' }).press('Enter');
  await expect(entry.getByRole('img', { name: 'Separate paths show clearer ownership' })).toBeVisible();
  await expect(entry.getByRole('img', { name: 'Crossing paths show overlapping dependencies' })).toHaveCount(0);
  await expect(entry.getByText(/Conceptual comparison, not an internal system map/)).toBeVisible();
});

test('record lamp responds to pointer and focus but disappears in reduced motion', async ({ page }) => {
  const entry = await openArchitectureRecord(page);
  const gradient = () => entry.evaluate(el => getComputedStyle(el, '::before').backgroundImage);
  await entry.hover({ position: { x: 40, y: 65 } });
  expect(await gradient()).toContain('at 40px 65px');
  await page.mouse.move(0, 0);
  await entry.getByRole('link', { name: 'Read the architecture reference case study' }).focus();
  expect(await gradient()).toMatch(/at \d+px \d+px/);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await gradient()).toBe('none');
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
