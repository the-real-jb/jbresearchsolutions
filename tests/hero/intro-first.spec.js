import { test, expect } from '@playwright/test';

for (const [width, height] of [[1440, 900], [390, 844]]) {
  test(`intro establishes the offer before cases at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const intro = page.getByTestId('intro-section');
    await expect(intro.getByRole('heading', { level: 1, name: 'An agentic SDLC pipeline, tailored to your team.' })).toBeInViewport({ ratio: 1 });
    await expect(intro.getByText('I’m a software quality engineer in Greenville, South Carolina. I build multi-agent delivery pipelines on Hermes Agent: analyst, architect, coder and QA agents, each running on the model suited to its job, with independent checks and a written record at every step. Then I adapt the pipeline to your stack, your risks and your release rules.', { exact: true })).toBeInViewport({ ratio: 1 });
    const cta = intro.getByRole('link', { name: 'Plan your pipeline' });
    await expect(cta).toBeInViewport({ ratio: 1 });
    await expect(intro.locator('.journal-button')).toHaveCount(1);
    await expect(intro.getByRole('link', { name: 'See how it works' })).toHaveAttribute('href', '#pipeline');
    await expect(intro.locator('dl, iframe, [data-testid^="selected-work-record-"]')).toHaveCount(0);
    const anchors = await page.locator('main > section').evaluateAll(sections => sections.map(section => section.id));
    expect(anchors).toEqual(['hero', 'pipeline', 'tailoring', 'record', 'work', 'progression', 'offers', 'about', 'contact']);
    await expect(page.locator('#offers #services')).toHaveCount(1);
    await cta.press('Enter');
    await expect(page).toHaveURL(/#contact$/);
    await expect(page.getByRole('heading', { name: 'Let’s design your pipeline.' })).toBeInViewport();
  });
}

test('the signal trace responds to native range keyboard input', async ({ page }) => {
  await page.goto('/');
  const trace = page.getByTestId('signal-trace-section');
  const scrubber = trace.getByRole('slider', { name: 'Signal trace' });
  const path = trace.locator('.trace-interactive path');
  await expect(scrubber).toHaveValue('0');
  const tangled = await path.getAttribute('d');
  await scrubber.press('ArrowRight');
  await expect(scrubber).toHaveValue('1');
  await expect(path).not.toHaveAttribute('d', tangled);
  await scrubber.press('End');
  await expect(scrubber).toHaveAttribute('aria-valuetext', 'Calibrated');
  await scrubber.press('Home');
  await expect(path).toHaveAttribute('d', tangled);
});

test('reduced motion presents a static comparison and disables CTA movement', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const trace = page.getByTestId('signal-trace-section');
  await expect(trace.getByRole('slider')).toHaveCount(0);
  await expect(trace.getByRole('img', { name: 'Tangled' })).toBeVisible();
  await expect(trace.getByRole('img', { name: 'Calibrated' })).toBeVisible();
  const cta = page.getByTestId('intro-section').getByRole('link', { name: 'Plan your pipeline' });
  await cta.hover({ position: { x: 10, y: 10 } });
  await expect(cta).toHaveCSS('transform', 'none');
  await expect(cta).toHaveCSS('transition-duration', '1e-05s');
});

test('magnetic CTA stays within 4px and returns to rest', async ({ page }) => {
  await page.goto('/');
  const cta = page.getByTestId('intro-section').getByRole('link', { name: 'Plan your pipeline' });
  await cta.hover({ position: { x: 10, y: 10 } });
  await expect(cta).not.toHaveCSS('transform', 'none');
  const distance = await cta.evaluate(link => {
    const { m41, m42 } = new DOMMatrix(getComputedStyle(link).transform);
    return Math.hypot(m41, m42);
  });
  expect(distance).toBeLessThanOrEqual(4.001);
  await page.mouse.move(0, 0);
  await expect(cta).toHaveCSS('transform', 'none');
});

test('magnetic CTA does not move during touch activation', async ({ browser }) => {
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 390, height: 844 } });
  try {
    await page.goto('/');
    const cta = page.getByTestId('intro-section').getByRole('link', { name: 'Plan your pipeline' });
    await cta.tap({ position: { x: 10, y: 10 } });
    await expect(page).toHaveURL(/#contact$/);
    await expect(cta).toHaveCSS('transform', 'none');
  } finally {
    await page.close();
  }
});
