import { expect } from '@playwright/test';

export const explorer = '/work/architecture-reference/explorer/';
export const caseRoutes = [
  '/work/agentic-sdlc/', '/work/execution-risk-review/', '/work/architecture-reference/', '/work/contact-recovery/', '/work/obd-lab/',
];

export async function routes(request) {
  const response = await request.get('/sitemap.xml');
  expect(response.ok()).toBe(true);
  const paths = [...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(([, url]) => new URL(url).pathname);
  expect(paths).toContain('/');
  expect(paths).toContain('/work/');
  expect(paths).toEqual(expect.arrayContaining(caseRoutes));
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
    const cases = page.getByRole('radiogroup', { name: 'Type of change' }).getByRole('radio');
    await expect(cases).toHaveCount(3);
    for (const [index, card] of (await cases.all()).entries()) {
      await card.hover();
      await measure(`lane ${index + 1} hover`);
      await card.click();
      await expect(card).toBeChecked();
      await measure(`lane ${index + 1} running`);
      await expect(card.getByText('Selected, run finished')).toBeVisible();
      await measure(`lane ${index + 1} finished`);
    }
    const approve = page.getByRole('button', { name: 'Approve release' });
    await approve.hover();
    await measure('approve hover');
    await approve.click();
    await measure('release outcome');
    await page.getByRole('button', { name: 'Replay' }).click();
    const sendBack = page.getByRole('button', { name: 'Send it back' });
    await expect(sendBack).toBeEnabled();
    await sendBack.click();
    await measure('send-back outcome');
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
    const form = page.getByTestId('contact-us-form');
    await form.getByLabel('Name').fill('Test reader');
    await form.getByLabel('Message').fill('A local test message.');
    for (const success of [false, true]) {
      const response = Promise.withResolvers();
      await page.route('**/api/contact', async route => {
        await response.promise;
        await route.fulfill({ status: success ? 200 : 500, json: { success } });
      }, { times: 1 });
      try {
        await page.getByRole('button', { name: 'Send message' }).click();
        await expect(page.getByRole('button', { name: 'Sending...' })).toBeDisabled();
        await measure('form pending');
      } finally {
        response.resolve();
      }
      await expect(page.getByText(success ? 'Message Sent!' : 'Failed to send message.', { exact: false }).first()).toBeVisible();
      await measure(success ? 'form success' : 'form server error');
    }
  }
  if (path === '/work/') {
    const record = page.getByRole('article', { name: 'From a tangled web to a clean architecture' });
    await record.hover();
    await expect.poll(() => record.evaluate(el => getComputedStyle(el, '::before').opacity)).toBe('1');
    await measure('architecture proof hovered');
    await record.getByRole('link', { name: 'Read the architecture reference case study' }).focus();
    await page.mouse.move(0, 0);
    await expect.poll(() => record.evaluate(el => getComputedStyle(el, '::before').opacity)).toBe('1');
    await measure('architecture proof focused');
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
