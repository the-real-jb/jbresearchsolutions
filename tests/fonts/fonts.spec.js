import { test, expect } from '@playwright/test';
import { routes, visit } from '../accessibility/signal-room.js';

test('each public route uses only locally hosted Archivo, Anybody and Atkinson for headings and prose', async ({ page, request, baseURL }) => {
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
      // The hero deliberately uses separate fallback metrics, not a separate primary family.
      headings: [...new Set([...document.querySelectorAll('h1,h2,h3,h4,h5,h6')]
        .map(el => getComputedStyle(el).fontFamily.split(',')[0].trim().replace(/^"(.*)"$/, '$1')))],
      loaded: [...document.fonts].filter(face => face.status === 'loaded').map(face => face.family.replaceAll('"', '')),
      retired: [...document.fonts].some(face => /brico[l]age/i.test(face.family)),
      preloads: [...document.querySelectorAll('link[as=font]')].map(link => new URL(link.href).pathname),
    }));
    expect.soft(fonts.body, path).toMatch(/^"?Atkinson Hyperlegible Next/);
    // The /work/ closing section has its own display face, chosen by the owner's 2026-12-30 feedback.
    expect.soft(fonts.headings, path).toEqual(path === '/work/' ? ['Archivo', 'Anybody'] : ['Archivo']);
    expect.soft(fonts.loaded, path).toEqual(expect.arrayContaining(['Archivo', 'Atkinson Hyperlegible Next']));
    expect.soft(fonts.preloads, path).toContain('/fonts/archivo-latin-v1.woff2');
    expect.soft(fonts.retired, path).toBe(false);
  }
  expect(remote).toEqual([]);
  for (const face of ['archivo', 'anybody']) {
    const license = await request.get(`/fonts/LICENSE-${face}.txt`);
    expect(license.ok(), face).toBe(true);
    expect(await license.text(), face).toContain('SIL OPEN FONT LICENSE');
  }
});

test('the Home display heading has a word gap of at least 0.18em', async ({ page }) => {
  await visit(page, '/', 1440);
  const gapInEm = await page.getByRole('heading', { level: 1 }).evaluate(heading => {
    const probe = document.createElement('span');
    Object.assign(probe.style, { position: 'absolute', visibility: 'hidden', whiteSpace: 'nowrap' });
    const samples = ['your team', 'your', 'team'].map(text => {
      const span = document.createElement('span');
      span.style.display = 'inline-block';
      span.textContent = text;
      return span;
    });
    probe.append(...samples);
    heading.append(probe);
    const [phrase, firstWord, secondWord] = samples.map(span => span.getBoundingClientRect().width);
    probe.remove();
    return (phrase - firstWord - secondWord) / parseFloat(getComputedStyle(heading).fontSize);
  });
  await test.info().attach('Home heading word gap (em)', { body: String(gapInEm), contentType: 'text/plain' });
  expect(gapInEm).toBeGreaterThanOrEqual(0.18);
});

test('the desktop explorer loads both local fonts', async ({ page }) => {
  await visit(page, '/work/architecture-reference/explorer/', 1440);
  const body = page.locator('body');
  await expect(page.getByRole('heading', { name: 'Node inspector' })).toBeVisible();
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
