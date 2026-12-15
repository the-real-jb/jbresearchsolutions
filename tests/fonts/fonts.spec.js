import { test, expect } from '@playwright/test';

test('Latin fonts are self-hosted and stay within the download and preload budgets', async ({ page }) => {
  const fonts = new Map();
  const thirdParty = [];
  page.on('request', request => {
    if (/^fonts\.(googleapis|gstatic)\.com$/.test(new URL(request.url()).hostname)) thirdParty.push(request.url());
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
  expect(info.loaded).toEqual(expect.arrayContaining(['Bricolage Grotesque', 'Atkinson Hyperlegible Next']));
  expect(info.preloads).toEqual(['/fonts/display-v1.woff2', '/fonts/body-v1.woff2']);
  const bytes = async paths => (await Promise.all(paths.map(path => fonts.get(path))))
    .reduce((total, font) => total + font.length, 0);
  expect(await bytes([...fonts.keys()])).toBeLessThanOrEqual(60_000);
  expect(await bytes(info.preloads)).toBeLessThanOrEqual(40_000);
});
