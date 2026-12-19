import { expect } from '@playwright/test';

export const explorer = '/work/architecture-reference/explorer/';

export async function routes(request) {
  const response = await request.get('/sitemap.xml');
  expect(response.ok()).toBe(true);
  const paths = [...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(([, url]) => new URL(url).pathname);
  expect(paths).toContain('/');
  expect(paths).toContain('/guides/model-routing/');
  return [...new Set([...paths, explorer])];
}

export async function visit(page, path, width) {
  await page.setViewportSize({ width, height: 900 });
  expect((await page.goto(path)).ok(), path).toBe(true);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

export async function interactiveStates(page, path, width, measure) {
  if (path === '/') {
    if (width < 768) {
      const menu = page.locator('button[aria-controls="mobile-nav"]');
      await menu.click();
      await expect(menu).toHaveAttribute('aria-expanded', 'true');
      await measure('open mobile menu');
      await page.keyboard.press('Escape');
    }
    for (const [selector, state] of [['.case-tabs button', 'work tab'], ['.pipeline-options input', 'lane'], ['.proof-toggle button:visible', 'proof toggle']]) {
      const controls = page.locator(selector);
      const count = await controls.count();
      if (state !== 'proof toggle') expect(count).toBeGreaterThan(1);
      for (let i = 0; i < count; i++) {
        const control = controls.nth(i);
        await control.hover();
        await measure(`${state} ${i + 1} hover`);
        await control.click();
        if (state === 'lane') await expect(control).toBeChecked();
        else await expect(control).toHaveAttribute(state === 'work tab' ? 'aria-selected' : 'aria-pressed', 'true');
        await measure(`${state} ${i + 1} selected`);
      }
    }
    const email = page.locator('#contact-email');
    await page.locator('#contact-name').focus();
    await page.keyboard.press('Tab');
    await expect(email).toBeFocused();
    await measure('form focus');
    await email.fill('not-an-email');
    await page.keyboard.press('Tab');
    await expect(page.locator('#email-error')).toBeVisible();
    await measure('form invalid');
    await email.fill('reader@example.test');
    await page.keyboard.press('Tab');
    await measure('form valid');
  }
  if (path === explorer) {
    const views = page.getByRole('group', { name: 'Progression view' }).getByRole('button');
    expect(await views.count()).toBe(5);
    for (const view of await views.all()) {
      const label = await view.textContent();
      await view.hover();
      await measure(`${label} hover`);
      await view.click();
      await expect(view).toHaveAttribute('aria-pressed', 'true');
      const node = page.locator('.node').first();
      await node.focus();
      await node.press('Enter');
      await expect(node).toHaveAttribute('aria-pressed', 'true');
      await expect(page.getByRole('button', { name: 'Clear selection' })).toBeVisible();
      await measure(`${label} inspector`);
    }
  }
}
