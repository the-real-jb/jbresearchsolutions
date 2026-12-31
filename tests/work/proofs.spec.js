import { expect, test } from '@playwright/test';
import * as code from '../../public/work/proofs.js';

const proof = (page, id) => page.locator(`#proof-${id}`);
const results = (page, id) => proof(page, id).locator('output[data-result]');

test('the code shown for each defect is the code that runs', async ({ page }) => {
  await page.goto('/work/');
  for (const [id, sides] of [
    ['gate', [['gateBefore'], ['gateAfter']]],
    ['risk', [['maxLossBefore'], ['maxLossAfter', 'payoff']]],
    ['merge', [['checkEach'], ['checkMerged', 'build']]],
  ]) {
    await expect(proof(page, id).locator('pre code')).toHaveText(sides.map(names => names.map(name => code[name].toString()).join('\n\n')));
  }
});

for (const [id, option, before, after] of [
  ['gate', 'NaN (corrupt)', 'Passed', 'Blocked'],
  ['gate', '$400', 'Blocked', 'Blocked'],
  ['gate', '$5,000', 'Passed', 'Passed'],
  ['risk', 'sell two at 110', '$50', 'Unlimited'],
  ['risk', 'sell one at 110', '$50', '$50'],
  ['merge', 'Both', 'Builds', 'Fails'],
  ['merge', 'A: dashboard uses the card', 'Builds', 'Builds'],
  ['merge', 'B: delete the card', 'Builds', 'Builds'],
]) {
  test(`${id} defect with "${option}" gives ${before} then ${after}`, async ({ page }) => {
    await page.goto('/work/');
    await proof(page, id).getByRole('radio', { name: option, exact: true }).check();
    await expect(results(page, id)).toHaveText([before, after]);
    await expect(proof(page, id).locator('[data-verdict]')).toHaveText(before === after ? ['', ''] : [' (wrong)', ' (right)']);
  });
}

test('the keyboard changes an input and moves the stock price', async ({ page }) => {
  await page.goto('/work/');
  const risk = proof(page, 'risk');
  await risk.getByRole('radio', { name: 'sell two at 110' }).press('ArrowUp');
  await expect(results(page, 'risk')).toHaveText(['$50', '$50']);
  await risk.getByRole('radio', { name: 'sell one at 110' }).press('ArrowDown');
  const slider = risk.getByRole('slider', { name: 'Stock price at expiry' });
  await expect(risk.locator('[data-outcome]')).toHaveText('Stock at $130: this trade loses $1,050.');
  await slider.press('End');
  await expect(risk.locator('[data-outcome]')).toHaveText('Stock at $140: this trade loses $2,050.');
  await slider.press('Home');
  await expect(risk.locator('[data-outcome]')).toHaveText('Stock at $90: this trade loses $50.');
});

test('the checks table ends with the human decision and states its limits', async ({ page }) => {
  await page.goto('/work/');
  const gates = page.getByRole('region', { name: 'What a change has to get past' });
  await expect(gates.getByRole('row').last()).toContainText('My approval');
  await expect(gates).toContainText('not yet released');
});

test('Home links straight to each defect', async ({ page }) => {
  for (const id of ['gate', 'risk', 'merge']) {
    await page.goto('/');
    await page.locator(`#work a[href="/work/#proof-${id}"]`).click();
    await expect(proof(page, id).getByRole('heading', { level: 3 })).toBeInViewport();
  }
});

test.describe('no JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('each defect shows its failing case without dead controls', async ({ page }) => {
    await page.goto('/work/');
    await expect(results(page, 'gate')).toHaveText(['Passed', 'Blocked']);
    await expect(results(page, 'risk')).toHaveText(['$50', 'Unlimited']);
    await expect(results(page, 'merge')).toHaveText(['Builds', 'Fails']);
    await expect(page.locator('.proofs input:visible')).toHaveCount(0);
  });
});
