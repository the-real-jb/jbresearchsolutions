import { test, expect } from '@playwright/test';

test('engagement CTAs lead to the contact form with the offer prefilled, and the contact recovery case study is reachable', async ({ page }) => {
  await page.goto('/');
  const offers = page.locator('#offers');
  await expect(offers.getByRole('article')).toHaveCount(3);
  await expect(offers.getByText('Contracts and nondisclosure agreements are available where needed.')).toBeVisible();
  const message = page.locator('#contact-message');
  for (const offer of ['Pipeline Assessment', 'Pipeline Build', 'Release QA Sprint']) {
    await expect(offers.getByRole('heading', { name: offer, exact: true })).toBeVisible();
    const cta = offers.getByRole('link', { name: 'Ask about ' + offer });
    await expect(cta).toHaveAttribute('href', '#contact');
    await cta.click();
    await expect(page).toHaveURL(/#contact$/);
    await expect(page.getByRole('heading', { name: 'Tell me about your team.' })).toBeInViewport();
    await expect(message).toHaveValue(new RegExp(`I'm asking about the ${offer} offer`));
  }
  await message.fill('We ship payment software.');
  await offers.getByRole('link', { name: 'Ask about Pipeline Build' }).click();
  await expect(message).toHaveValue('We ship payment software.');
  await page.getByRole('link', { name: 'See the work portfolio' }).click();
  const work = page.getByRole('region', { name: 'Case records' });
  await expect(work.getByRole('link', { name: /^Read the .+ case study$/ })).toHaveCount(5);
  await work.getByTestId('selected-work-record-contact-recovery').getByRole('link', { name: 'Read the contact recovery case study' }).click();
  await expect(page).toHaveURL(/\/work\/contact-recovery\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The site was up. Inquiries weren’t getting through.');
  await expect(page.getByText(/not delivery for every future inquiry/)).toBeVisible();
});

test('discovery files and social image are served as files, not homepage HTML', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.ok()).toBeTruthy();
  expect(robots.headers()['content-type']).toContain('text/plain');
  expect(await robots.text()).toContain('Sitemap: https://jbresearchsolutions.com/sitemap.xml');
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBeTruthy();
  expect(sitemap.headers()['content-type']).toContain('xml');
  const sitemapXml = await sitemap.text();
  for (const slug of ['agentic-sdlc', 'execution-risk-review', 'architecture-reference', 'contact-recovery', 'obd-lab']) {
    expect(sitemapXml).toContain(`<loc>https://jbresearchsolutions.com/work/${slug}/</loc>`);
  }
  const image = await request.get('/social-card.png');
  expect(image.ok()).toBeTruthy();
  expect(image.headers()['content-type']).toContain('image/png');
});

for (const width of [320, 390, 1440]) {
  test(`case files stay readable and link to contact at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 840 });
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Main navigation' });
    if (width < 768) await page.getByRole('banner').getByRole('button', { name: 'Open navigation menu' }).click();
    await nav.getByRole('link', { name: 'Work Portfolio', exact: true }).click();
    await expect(page).toHaveURL(/\/work\/$/);
    await expect(page.getByRole('heading', { level: 1, name: 'No AI-written code ships unchecked.' })).toBeInViewport();
    const selectedWork = page.getByRole('region', { name: 'Case records' });
    for (const [name, path, title] of [
      ['agent-assisted SDLC', 'agentic-sdlc', 'I rebuilt my software workflow around specialized AI agents'],
      ['execution risk review', 'execution-risk-review', 'The risk checks passed. The numbers weren’t real.'],
      ['architecture reference', 'architecture-reference', 'From a tangled web to a clean architecture'],
      ['contact recovery', 'contact-recovery', 'The site was up. Inquiries weren’t getting through.'],
      ['OBD lab', 'obd-lab', 'A diagnostic console that starts in read-only mode'],
    ]) {
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await selectedWork.getByRole('link', { name: `Read the ${name} case study`, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`/work/${path}/$`));
      await expect(page.getByRole('heading', { name: title, level: 1 })).toBeVisible();
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await page.getByRole('link', { name: path === 'architecture-reference' ? 'Discuss your project' : 'Discuss your release' }).click();
      await expect(page).toHaveURL(/#contact$/);
      await expect(page.getByRole('heading', { name: 'Tell me about your team.' })).toBeInViewport();
      expect((await page.goto('/work/')).ok()).toBe(true);
    }
  });
}

for (const width of [320, 1440]) {
  test(`case page status marks pair color with a visible icon at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 840 });
    let marks = 0;
    for (const path of ['agentic-sdlc', 'architecture-reference', 'contact-recovery', 'obd-lab']) {
      await page.goto(`/work/${path}/`);
      const sizes = await page.locator('.status').evaluateAll(nodes => nodes.map(node => {
        const icon = node.querySelector('svg');
        if (!icon) return null;
        const box = icon.getBoundingClientRect();
        return [Math.round(box.width), Math.round(box.height)];
      }));
      marks += sizes.length;
      for (const size of sizes) {
        expect(size, `${path}: each status mark needs an icon`).not.toBeNull();
        expect(size[0], `${path}: icon width`).toBeGreaterThanOrEqual(12);
        expect(size[0], `${path}: icon width`).toBeLessThanOrEqual(24);
        expect(size[1], `${path}: icon height`).toBeGreaterThanOrEqual(12);
        expect(size[1], `${path}: icon height`).toBeLessThanOrEqual(24);
      }
    }
    expect(marks, 'case pages render status marks').toBeGreaterThan(0);
  });
}
