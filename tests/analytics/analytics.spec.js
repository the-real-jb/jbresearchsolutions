import { readFileSync, readdirSync } from 'node:fs';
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

const realTracker = readFileSync(new URL('../fixtures/matomo-5.14.3/matomo.js', import.meta.url), 'utf8');

async function mirrorSite(context, baseURL, origin, { blockScript = false, hits, trackerSetup = [] } = {}) {
  const requests = [];
  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin === analytics) {
      requests.push(url.pathname);
      if (blockScript) return route.abort('blockedbyclient');
      if (hits && url.pathname === '/matomo.php') {
        hits.push({ url, body: route.request().postData() ?? '', headers: await route.request().allHeaders() });
        return route.fulfill({ status: 200, headers: { 'access-control-allow-origin': origin } });
      }
      const body = hits ? `window._paq.push(...${JSON.stringify(trackerSetup)});\n${realTracker}` : '';
      return route.fulfill({ contentType: 'application/javascript', body });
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
      const commands = await queue(page);
      expect(commands.filter(([command]) => command === 'trackPageView')).toEqual([['trackPageView']]);
      expect(commands).toContainEqual(['setCustomUrl', `${site}${route}`]);
      expect(requests).toEqual(['/matomo.js']);
    }
  });
}

test('only campaign query parameters reach the tracker in the page URL and referrer', async ({ page, context, baseURL }) => {
  await mirrorSite(context, baseURL, site);
  await page.goto(`${site}/?utm_source=linkedin&email=private&mtm_medium=social&mtm_campaign=private&token=private#private`, {
    referer: `${site}/guides/?search=private&mtm_source=github&utm_medium=email#private`,
  });
  expect(await queue(page)).toEqual(expect.arrayContaining([
    ['setCustomUrl', `${site}/?utm_source=linkedin&mtm_medium=social`],
    ['setReferrerUrl', `${site}/guides/?mtm_source=github&utm_medium=email`],
  ]));
});

test('offer inquiry reports only the displayed offer name and keeps the prefill', async ({ page, context, baseURL }) => {
  await mirrorSite(context, baseURL, site);
  await page.goto(site);
  await page.getByRole('link', { name: 'Ask about Pipeline Assessment' }).click();
  await expect(page.getByLabel('Message')).toHaveValue("I'm asking about the Pipeline Assessment offer. ");
  expect(await events(page)).toEqual([['trackEvent', 'Offer', 'Inquiry', 'Pipeline Assessment']]);
});

function hitFields({ url, body }) {
  return new URLSearchParams([url.search.slice(1), body].filter(Boolean).join('&'));
}

const baseFields = ['idsite', 'rec', 'r', 'h', 'm', 's', '_id', '_idn', 'send_image', 'pv_id', 'uadata'];

function expectHit(hit, fields, privateTokens) {
  const params = hitFields(hit);
  expect([...params.keys()].sort()).toEqual([...baseFields, ...Object.keys(fields)].sort());
  // Matomo 5.14.3 appends this empty object even with feature detection disabled.
  expect(Object.fromEntries(params)).toMatchObject({ idsite: '1', rec: '1', send_image: '0', uadata: '{}', ...fields });
  expect(hit.headers.cookie).toBeUndefined();
  expect([undefined, `${site}/`]).toContain(hit.headers.referer);
  const wire = [hit.url.href, hit.body, ...Object.values(hit.headers), ...params.values()].join('\n');
  for (const token of privateTokens) expect(wire).not.toContain(token);
}

test('the actual tracker sends only allowlisted campaign values and minimum fields on every hit', async ({ page, context, baseURL }) => {
  const hits = [];
  await mirrorSite(context, baseURL, site, { hits });
  await page.route('**/api/contact', route => route.fulfill({ json: { success: true }, headers: { 'access-control-allow-origin': site } }));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const nonce = '0123456789abcdef0123456789abcdef'; // Matomo accepts a 32-digit hexadecimal install-check value.
  const pageUrl = `${site}/?utm_source=linkedin&mtm_medium=email&tracker_install_check=${nonce}&utm_source=source-secret%40${new URL(site).hostname}&utm_content=content-secret%40${new URL(site).hostname}&mtm_campaign=campaign-secret&mtm_term=term-secret&extra=page-secret#hash-secret`;
  const refUrl = `${site}/guides/?mtm_source=github&utm_medium=referral&utm_campaign=ref-campaign-secret&mtm_content=ref-content-secret&extra=ref-secret#ref-hash-secret`;
  await page.goto(pageUrl, { referer: refUrl });
  await expect.poll(() => hits.length).toBe(1);
  const expectedUrls = { url: `${site}/?utm_source=linkedin&mtm_medium=email`, urlref: `${site}/guides/?mtm_source=github&utm_medium=referral` };
  const privateTokens = [nonce, 'source-secret', 'content-secret', 'campaign-secret', 'term-secret', 'page-secret', 'hash-secret', 'ref-secret', 'Fixture User', 'fixture@', 'Fixture Company', 'Fixture message'];
  expect([...hitFields(hits[0]).getAll('tracker_install_check')]).toEqual([]);
  expect(Object.fromEntries(hitFields(hits[0]))).toMatchObject(expectedUrls);
  expectHit(hits[0], { ...expectedUrls, action_name: await page.title() }, privateTokens);

  await page.getByRole('link', { name: 'Ask about Pipeline Assessment' }).click();
  await fillContact(page);
  await send(page);
  await expect(accepted(page)).toBeVisible();
  await page.getByRole('radio', { name: /^Small fix/ }).click();
  await page.getByRole('button', { name: 'Approve release' }).click();
  await expect.poll(() => hits.length).toBe(5);
  for (const [index, expected] of [
    { e_c: 'Offer', e_a: 'Inquiry', e_n: 'Pipeline Assessment' },
    { e_c: 'Contact', e_a: 'Success' },
    { e_c: 'Demo', e_a: 'Start' },
    { e_c: 'Demo', e_a: 'Complete' },
  ].entries()) {
    expectHit(hits[index + 1], { ...expectedUrls, ...expected }, privateTokens);
  }
  expect(await context.storageState({ indexedDB: true })).toEqual({ cookies: [], origins: [] });
  expect(await page.evaluate(() => sessionStorage.length)).toBe(0);
});

test('the actual tracker sends neither page timings, extra device fields nor campaign attribution fields', async ({ page, context, baseURL }) => {
  const hits = [];
  await mirrorSite(context, baseURL, site, { hits });
  await page.goto(`${site}/?utm_campaign=private-campaign&utm_term=private-keyword`, { referer: `${www}/guides/?mtm_content=private-content` });
  await expect.poll(() => hits.length).toBe(1);
  const fields = hitFields(hits[0]);
  expect([...fields.keys()].filter(key => /^(?:_rcn|_rck|_ref|_refts|res|pdf|cookie|pf_.*)$/.test(key))).toEqual([]);
  expect(fields.getAll('uadata')).toEqual(['{}']);
  expectHit(hits[0], { action_name: await page.title(), url: `${site}/`, urlref: `${www}/guides/` }, ['private-campaign', 'private-keyword', 'private-content']);
});

for (const [label, referrer, expected] of [
  ['external', `${analytics}/reader/path-secret%40jbresearchsolutions.com?utm_source=linkedin#private`, analytics],
  ['unknown same-site', `${www}/reader/path-secret%40jbresearchsolutions.com?mtm_medium=email#private`, www],
  ['known same-site', `${www}/work/contact-recovery/?utm_source=email&extra=private#private`, `${www}/work/contact-recovery/?utm_source=email`],
]) {
  test(`referrer path policy on actual tracker hits: ${label}`, async ({ page, context, baseURL }) => {
    const hits = [];
    await mirrorSite(context, baseURL, site, { hits });
    await page.goto(site, { referer: referrer });
    await expect.poll(() => hits.length).toBe(1);
    expectHit(hits[0], { action_name: await page.title(), url: `${site}/`, urlref: expected }, ['path-secret', 'private']);
  });
}

test('referrer path policy also drops user information before sending the origin', async ({ page, context, baseURL }) => {
  const hits = [];
  await mirrorSite(context, baseURL, site, { hits });
  // Browsers normally remove user information before exposing document.referrer.
  await page.addInitScript(referrer => Object.defineProperty(document, 'referrer', { value: referrer }),
    analytics.replace('://', '://user-secret:password-secret@') + '/path-secret');
  await page.goto(site);
  await expect.poll(() => hits.length).toBe(1);
  expectHit(hits[0], { action_name: await page.title(), url: `${site}/`, urlref: analytics }, ['user-secret', 'password-secret', 'path-secret']);
});

test('page path policy sends root for an unknown path rendered by the preview fallback', async ({ page, context, baseURL }) => {
  const hits = [];
  await mirrorSite(context, baseURL, site, { hits });
  await page.goto(`${site}/work/path-secret%40jbresearchsolutions%2Ecom/?utm_medium=email&extra=private#private`);
  await expect(page.getByRole('button', { name: 'Send message' })).toBeVisible();
  await expect.poll(() => hits.length).toBe(1);
  const expected = { url: `${site}/?utm_medium=email` };
  expectHit(hits[0], { ...expected, action_name: await page.title() }, ['path-secret', 'private']);
  await page.getByRole('link', { name: 'Ask about Pipeline Assessment' }).click();
  await expect.poll(() => hits.length).toBe(2);
  expectHit(hits[1], { ...expected, e_c: 'Offer', e_a: 'Inquiry', e_n: 'Pipeline Assessment' }, ['path-secret', 'private']);
});

for (const enableAutomatic of [false, true]) {
  test(enableAutomatic ? 'automatic hit test catches enabled link, download and heartbeat tracking' :
    'the actual tracker does not send automatic link, download or heartbeat hits', async ({ page, context, baseURL }) => {
    const hits = [];
    const trackerSetup = enableAutomatic ? [['enableLinkTracking'], ['enableHeartBeatTimer', 15]] : [];
    await mirrorSite(context, baseURL, site, { hits, trackerSetup });
    await page.clock.install();
    await page.goto(site);
    await expect.poll(() => hits.length).toBe(1);
    await page.evaluate(() => {
      window.dispatchEvent(new Event('focus'));
      for (const href of ['https://www.jbresearchsolutions.com/#link-secret', '/file.pdf?download-secret']) {
        const link = document.createElement('a');
        link.href = href;
        link.textContent = 'Fixture link';
        link.target = '_blank';
        link.addEventListener('click', event => event.preventDefault());
        document.body.append(link);
        link.click();
      }
    });
    await page.clock.runFor(1000);
    if (enableAutomatic) await expect.poll(() => hits.length).toBe(3);
    await page.clock.runFor(65_000);
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    await page.clock.runFor(1000);
    if (enableAutomatic) await expect.poll(() => hits.length).toBe(4);
    else expect(hits).toHaveLength(1);
  });
}

test('the footer link reopens a closed notice with the privacy hash already set', async ({ page }) => {
  await page.goto('/#contact-privacy');
  const notice = page.locator('#contact-privacy');
  const disclosure = notice.locator('summary');
  const copy = notice.getByText(/self-hosted analytics tool/);
  await expect(copy).toBeVisible();
  await disclosure.click();
  await expect(copy).toBeHidden();
  const link = page.getByRole('link', { name: 'Contact privacy' });
  await link.focus();
  await link.press('Enter');
  await expect(page).toHaveURL(/\/#contact-privacy$/);
  await expect(copy).toBeVisible({ timeout: 2000 });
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
