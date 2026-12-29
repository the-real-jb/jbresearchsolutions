import { readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

const site = 'https://jbresearchsolutions.com';
const www = 'https://www.jbresearchsolutions.com';
const analytics = 'https://analytics.jbresearchsolutions.com';
const explorer = '/work/architecture-reference/explorer/';
const publicDir = fileURLToPath(new URL('../../public/', import.meta.url));

function staticRoutes(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return staticRoutes(path);
    return entry.name === 'index.html' ? [`/${relative(publicDir, dir)}/`] : [];
  });
}

async function mirrorSite(context, baseURL, origin, { blockScript = false } = {}) {
  const requests = [];
  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin === analytics) {
      requests.push(url.pathname);
      if (blockScript) return route.abort('blockedbyclient');
      return route.fulfill({ contentType: 'application/javascript', body: '' });
    }
    // These tests exercise behavior, not paint. Avoid late requests during teardown.
    if (url.origin !== origin || ['font', 'image', 'media'].includes(route.request().resourceType())) return route.abort();
    const response = await route.fetch({ url: new URL(url.pathname + url.search, baseURL).href, maxRedirects: 0 });
    return route.fulfill({ response });
  });
  return requests;
}

const queue = page => page.evaluate(() => window._paq ?? []);
const events = async page => (await queue(page)).filter(([command]) => command === 'trackEvent');

for (const origin of [site, www]) {
  test(`requests Matomo on ${origin}`, async ({ page, context, baseURL }) => {
    const requests = await mirrorSite(context, baseURL, origin);
    await page.goto(origin);
    expect(requests).toEqual(['/matomo.js']);
    expect(await queue(page)).toEqual(expect.arrayContaining([
      ['setTrackerUrl', `${analytics}/matomo.php`], ['setSiteId', '1'],
    ]));
  });
}

for (const hostname of ['localhost', 'preview.jbresearchsolutions.com', 'staging.jbresearchsolutions.com', 'ci.jbresearchsolutions.com', 'jbresearchsolutions.com.localhost']) {
  test(`does not load Matomo on ${hostname}`, async ({ page, context, baseURL }) => {
    const origin = `https://${hostname}`;
    const requests = await mirrorSite(context, baseURL, origin);
    await page.goto(origin);
    expect(await page.evaluate(() => location.hostname)).toBe(hostname);
    expect(requests).toEqual([]);
    expect(await queue(page)).toEqual([]);
  });
}

test('queues cookieless tracking before the first page view without writing storage', async ({ page, context, baseURL }) => {
  await mirrorSite(context, baseURL, site);
  await page.goto(site);
  const commands = (await queue(page)).map(([command]) => command);
  expect(commands).toContain('trackPageView');
  expect(commands.indexOf('disableCookies')).toBeGreaterThanOrEqual(0);
  expect(commands.indexOf('disableCookies')).toBeLessThan(commands.indexOf('trackPageView'));
  expect(await context.storageState({ indexedDB: true })).toEqual({ cookies: [], origins: [] });
  expect(await page.evaluate(() => sessionStorage.length)).toBe(0);
});

for (const route of ['/', ...staticRoutes(join(publicDir, 'work')), ...staticRoutes(join(publicDir, 'guides'))]) {
  test(`page view coverage: ${route}`, async ({ page, context, baseURL }) => {
    const requests = await mirrorSite(context, baseURL, site);
    await page.goto(`${site}${route}`);
    if (route === explorer) {
      expect(requests).toEqual([]);
      expect(await queue(page)).toEqual([]);
      await expect(page.locator('script[src*="analytics"]')).toHaveCount(0);
    } else {
      expect((await queue(page)).filter(([command]) => command === 'trackPageView')).toEqual([['trackPageView']]);
      expect(requests).toEqual(['/matomo.js']);
    }
  });
}

test('only campaign query parameters reach the tracker in the page URL and referrer', async ({ page, context, baseURL }) => {
  await mirrorSite(context, baseURL, site);
  await page.goto(`${site}/?utm_source=sample&email=private&mtm_campaign=field&token=private#private`, {
    referer: `${site}/guides/?search=private&mtm_source=guide&utm_medium=link#private`,
  });
  expect(await queue(page)).toEqual(expect.arrayContaining([
    ['setCustomUrl', `${site}/?utm_source=sample&mtm_campaign=field`],
    ['setReferrerUrl', `${site}/guides/?mtm_source=guide&utm_medium=link`],
  ]));
});

test('offer inquiry reports only the displayed offer name and keeps the prefill', async ({ page, context, baseURL }) => {
  await mirrorSite(context, baseURL, site);
  await page.goto(site);
  await page.getByRole('link', { name: 'Ask about Pipeline Assessment' }).click();
  await expect(page.getByLabel('Message')).toHaveValue("I'm asking about the Pipeline Assessment offer. ");
  expect(await events(page)).toEqual([['trackEvent', 'Offer', 'Inquiry', 'Pipeline Assessment']]);
});

async function fillContact(page) {
  await page.getByLabel('Name').fill('Fixture User');
  await page.getByLabel('Email').fill('fixture@jbresearchsolutions.com');
  await page.getByLabel('Company (optional)', { exact: true }).fill('Fixture Company');
  await page.getByLabel('Message').fill('Fixture message');
}

const send = page => page.getByRole('button', { name: 'Send message' }).click();
const accepted = page => page.getByText('Message Sent! 🚀', { exact: true });

test('contact event contains no form data and only fires after acceptance', async ({ page, context, baseURL }) => {
  await mirrorSite(context, baseURL, site);
  let respond;
  const pending = new Promise(resolve => { respond = resolve; });
  await page.route('**/api/contact', async route => {
    const success = await pending;
    await route.fulfill({ json: { success }, headers: { 'access-control-allow-origin': site } });
  });
  await page.goto(site);
  await fillContact(page);
  await send(page);
  await expect(page.getByRole('button', { name: 'Sending...' })).toBeDisabled();
  expect(await events(page)).toEqual([]);
  respond(false);
  await expect(page.getByText('Error! 📧', { exact: true })).toBeVisible();
  expect(await events(page)).toEqual([]);
  await page.unroute('**/api/contact');
  await page.route('**/api/contact', route => route.fulfill({ json: { success: true }, headers: { 'access-control-allow-origin': site } }));
  await send(page);
  await expect(accepted(page)).toBeVisible();
  expect(await events(page)).toEqual([['trackEvent', 'Contact', 'Success']]);
});

test('demo tracks explicit runs and a final decision, not the auto-preview', async ({ page, context, baseURL }) => {
  await mirrorSite(context, baseURL, site);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${site}/#demo`);
  const approve = page.getByRole('button', { name: 'Approve release' });
  await expect(approve).toBeEnabled();
  await approve.click();
  expect(await events(page)).toEqual([]);
  const lane = page.getByRole('radio', { name: /^New feature/ });
  await lane.focus();
  await lane.press('Enter');
  await expect(approve).toBeEnabled();
  expect(await events(page)).toEqual([['trackEvent', 'Demo', 'Start']]);
  await page.getByRole('button', { name: 'Send it back' }).click();
  await expect(page.getByText(/^Sent back \(simulated\)\. The agents/)).toBeVisible();
  await expect.poll(() => events(page)).toEqual([['trackEvent', 'Demo', 'Start'], ['trackEvent', 'Demo', 'Complete']]);
  await page.getByRole('button', { name: 'Replay' }).click();
  await approve.click();
  await expect.poll(() => events(page)).toEqual([
    ['trackEvent', 'Demo', 'Start'], ['trackEvent', 'Demo', 'Complete'],
    ['trackEvent', 'Demo', 'Start'], ['trackEvent', 'Demo', 'Complete'],
  ]);
});

test('blocked analytics leaves the offer, demo and contact flow usable without page errors', async ({ page, context, baseURL }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const requests = await mirrorSite(context, baseURL, site, { blockScript: true });
  await page.route('**/api/contact', route => route.fulfill({ json: { success: true }, headers: { 'access-control-allow-origin': site } }));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(site);
  expect(requests).toEqual(['/matomo.js']);
  await page.getByRole('link', { name: 'Ask about Release QA Sprint' }).click();
  await expect(page.getByLabel('Message')).toHaveValue("I'm asking about the Release QA Sprint offer. ");
  await page.getByRole('radio', { name: /^Small fix/ }).click();
  await page.getByRole('button', { name: 'Approve release' }).click();
  await expect(page.getByText(/^Released \(simulated\)\. The record/)).toBeVisible();
  await fillContact(page);
  await send(page);
  await expect(accepted(page)).toBeVisible();
  expect(errors).toEqual([]);
});

test('the analytics notice is collapsed in the default contact view', async ({ page }) => {
  await page.goto('/#contact');
  const notice = page.locator('#contact-privacy');
  await expect(notice.getByText(/email through Resend/)).toBeVisible();
  await expect(notice.getByText(/self-hosted analytics tool/)).toBeHidden({ timeout: 2000 });
});

test('footer privacy anchor explains collection, retention and how to request deletion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/guides/');
  const link = page.getByRole('link', { name: 'Contact privacy' });
  await link.focus();
  await link.press('Enter');
  await expect(page).toHaveURL(/\/#contact-privacy$/);
  const notice = page.locator('#contact-privacy');
  await expect(notice.getByRole('heading', { name: 'Contact and analytics privacy' })).toBeVisible({ timeout: 2000 });
  await expect(notice).toContainText(/email through Resend/);
  await expect(notice.getByText(/self-hosted analytics tool/)).toBeVisible();
  await expect(notice).toContainText(/self-hosted analytics tool.*full IP address.*pages viewed.*referrer.*browser and device details/);
  await expect(notice).toContainText(/offer inquiry.*contact form.*demo/);
  await expect(notice).toContainText(/estimate.*location.*organization or internet provider/);
  await expect(notice).toContainText(/security review and audience measurement/);
  await expect(notice).toContainText(/no analytics cookies/i);
  await expect(notice).toContainText(/30 days.*about 37 days.*combined statistics are kept longer/i);
  await expect(notice).toContainText(/request deletion/);
  await expect(notice.getByRole('link', { name: 'jb@jbresearchsolutions.com' })).toHaveAttribute('href', 'mailto:jb@jbresearchsolutions.com');
});
