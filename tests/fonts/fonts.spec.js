import { test, expect } from '@playwright/test';
import { routes, visit } from '../accessibility/signal-room.js';

test('each public route uses only locally hosted Archivo and Atkinson for headings and prose', async ({ page, request, baseURL }) => {
  const remote = [];
  const origin = new URL(baseURL).origin;
  page.on('request', req => {
    const url = new URL(req.url());
    if ((req.resourceType() === 'font' && (url.origin !== origin || !url.pathname.startsWith('/fonts/'))) || /^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) remote.push(url.href);
  });
  for (const path of await routes(request)) {
    await visit(page, path, 390);
    const fonts = await page.evaluate(() => ({
      body: getComputedStyle(document.body).fontFamily,
      headings: [...new Set([...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(el => getComputedStyle(el).fontFamily))],
      loaded: [...document.fonts].filter(face => face.status === 'loaded').map(face => face.family.replaceAll('"', '')),
      retired: [...document.fonts].some(face => /brico[l]age/i.test(face.family)),
      preloads: [...document.querySelectorAll('link[as=font]')].map(link => new URL(link.href).pathname),
    }));
    expect.soft(fonts.body, path).toMatch(/^"?Atkinson Hyperlegible Next/);
    expect.soft(fonts.headings.length, path).toBeGreaterThan(0);
    for (const headingFont of fonts.headings) expect.soft(headingFont, path).toMatch(/^"?Archivo[,"]/);
    expect.soft(fonts.loaded, path).toEqual(expect.arrayContaining(['Archivo', 'Atkinson Hyperlegible Next']));
    expect.soft(fonts.preloads, path).toContain('/fonts/archivo-latin-v1.woff2');
    expect.soft(fonts.retired, path).toBe(false);
  }
  expect(remote).toEqual([]);
  const license = await request.get('/fonts/LICENSE-archivo.txt');
  expect(license.ok()).toBe(true);
  expect(await license.text()).toContain('SIL OPEN FONT LICENSE');
});

test('the desktop explorer loads fonts without changing its sandbox', async ({ page }) => {
  await visit(page, '/', 1440);
  const embed = page.getByTestId('architecture-explorer-frame');
  await expect(embed).not.toHaveAttribute('sandbox', /allow-same-origin/);
  await embed.scrollIntoViewIfNeeded();
  const body = embed.contentFrame().locator('body');
  await expect(embed.contentFrame().getByRole('heading', { name: 'Node inspector' })).toBeVisible();
  const loaded = await body.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter(face => face.status === 'loaded').map(face => face.family.replaceAll('"', ''));
  });
  expect(loaded).toEqual(expect.arrayContaining(['Archivo', 'Atkinson Hyperlegible Next']));
});

test('Latin fonts are self-hosted and stay within the download and preload budgets', async ({ page }) => {
  const fonts = new Map();
  const thirdParty = [];
  page.on('request', request => {
    if (request.resourceType() === 'font' && new URL(request.url()).origin !== new URL(page.url()).origin) thirdParty.push(request.url());
  });
  page.on('response', response => {
    const { pathname } = new URL(response.url());
    if (pathname.startsWith('/fonts/') && pathname.endsWith('.woff2')) fonts.set(pathname, response.body());
  });
  await page.goto('/');
  const info = await page.evaluate(async () => {
    await document.fonts.ready;
    return {
      loaded: [...document.fonts].filter(face => face.status === 'loaded').map(face => face.family.replaceAll('"', '')),
      preloads: [...document.querySelectorAll('link[rel="preload"][as="font"]')].map(link => new URL(link.href).pathname),
    };
  });
  expect(thirdParty).toEqual([]);
  expect(info.loaded).toEqual(expect.arrayContaining(['Archivo', 'Atkinson Hyperlegible Next']));
  expect(info.preloads).toEqual(['/fonts/archivo-latin-v1.woff2', '/fonts/body-v1.woff2']);
  const bytes = async paths => (await Promise.all(paths.map(path => fonts.get(path))))
    .reduce((total, font) => total + font.length, 0);
  expect(await bytes([...fonts.keys()])).toBeLessThanOrEqual(60_000);
  expect(await bytes(info.preloads)).toBeLessThanOrEqual(40_000);
});
