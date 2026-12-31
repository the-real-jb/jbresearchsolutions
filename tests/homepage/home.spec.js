import { test, expect } from '@playwright/test';
import { auditPaint } from '../accessibility/signal-paint.js';

const title = 'An agentic SDLC for the work your team puts off | JB Research Solutions';
const heading = 'An agentic SDLC for the work your team keeps putting off';
const deck = 'Hand me the slow, repetitive jobs. AI agents audit everything first, save a restore point, do the work, then argue with the result. You approve what ships.';
const description = 'AI agents audit your code and release pipeline, save a restore point, then do the slow, repetitive work. You approve what ships. Based in Greenville, SC.';
const scenarios = [
  ['Small fix', 'Coder, QA', 'Scout, Analyst, Architect', 'One file, no design change, so no scouting, analysis or architecture step. The coder builds it and QA checks it.'],
  ['New feature', 'Analyst, Coder, QA', 'Scout, Architect', 'A contained feature: it needs written criteria, but no risky design decision and no deep code search.'],
  ['High-risk change', 'Scout, Analyst, Architect, Coder, QA', 'None', 'Nothing skipped. Stored payment data needs a plan and a way to roll back.'],
];

const radio = (page, name) => page.getByRole('radio', { name: new RegExp(`^${name}`) });
const live = page => page.locator('#demo [aria-live="polite"]');
const approve = page => page.getByRole('button', { name: 'Approve release' });

test('Home reads from offer to coverage to demo to engagements to evidence to contact', async ({ page }) => {
  await page.goto('/');
  expect(await page.locator('main > section').evaluateAll(nodes => nodes.map(node => node.id))).toEqual(['hero', 'covers', 'demo', 'offers', 'work', 'contact']);
  await expect(page.locator('#contact #about')).toHaveText("I'm a software quality engineer based in Greenville, South Carolina.");
  await expect(page.locator('main iframe')).toHaveCount(0);
});

test('hero states the pitch and the path of one change, with the decision left to the client', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('#hero');
  await expect(hero.getByRole('heading', { level: 1 })).toHaveText(heading);
  await expect(hero.getByText(deck, { exact: true })).toBeVisible();
  const steps = hero.getByRole('list', { name: 'One change, start to finish' }).getByRole('listitem');
  await expect(steps.locator('strong')).toHaveText(['Audit', 'Snapshot', 'Build', 'Challenge', 'You decide', 'Release and watch']);
  await expect(steps.nth(4)).toHaveCSS('background-color', 'rgb(47, 107, 222)');
  await expect(page.locator('#covers').getByRole('heading', { level: 3 }))
    .toHaveText(['Site and release pipeline', 'Documentation', 'Release and tracking', 'Add-ons', 'Servers']);
});

test('hero CTAs land at their destinations and transfer focus', async ({ page }) => {
  await page.goto('/');
  const primary = page.getByRole('link', { name: "Tell me what's slowing you down" });
  await expect(primary).toHaveAttribute('href', '#contact');
  await primary.press('Enter');
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.getByTestId('contact-us-form')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Name')).toBeFocused();
  const demo = page.getByRole('link', { name: 'Try the demo' });
  await expect(demo).toHaveAttribute('href', '#demo');
  await demo.press('Enter');
  await expect(page).toHaveURL(/#demo$/);
  await expect(page.locator('#demo')).toBeFocused();
});

for (const [name, ran, skipped, why] of scenarios) {
  test(`${name} selects a lane with a persistent cue and its own simulated record`, async ({ page }) => {
    await page.goto('/#demo');
    await expect(page.getByRole('radiogroup', { name: 'Type of change' })).toBeVisible();
    const card = radio(page, name);
    await card.click();
    await expect(card).toHaveAttribute('aria-checked', 'true');
    await expect(card.getByText('Selected, running below', { exact: true })).toBeVisible();
    await expect(approve(page)).toBeDisabled();
    await expect(card.getByText('Selected, run finished', { exact: true })).toBeVisible();
    await expect(card.locator('svg').last()).toBeVisible();
    await expect(page.locator('#demo [role=radio][aria-checked=true]')).toHaveCount(1);
    await expect(page.getByRole('heading', { name: 'Release record (simulated)' })).toBeVisible();
    for (const [label, value] of [['Ran', ran], ['Skipped', skipped], ['Why', why]]) {
      await expect(page.locator('#demo dt').getByText(label, { exact: true }).locator('xpath=following-sibling::dd[1]')).toHaveText(value);
    }
    const passing = ran.split(', ');
    const stations = page.getByRole('list', { name: 'Delivery stations' }).getByRole('listitem');
    await expect(stations.getByRole('heading')).toHaveText(['Scout', 'Analyst', 'Architect', 'Coder', 'QA', 'You']);
    for (const agent of ['Scout', 'Analyst', 'Architect', 'Coder', 'QA', 'You']) {
      const station = stations.filter({ has: page.getByRole('heading', { name: agent, exact: true }) });
      await expect(station.getByText(agent === 'You' ? 'Your call' : passing.includes(agent) ? 'Passed' : 'Skipped', { exact: true })).toBeVisible();
    }
    await expect(live(page)).toHaveText(`Simulated run: ${passing.length} agents finished, ${5 - passing.length} skipped. Waiting for your approval.`);
  });
}

test('release stays simulated through approval, replay and send back', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#demo');
  const demo = page.locator('#demo');
  await expect(demo.getByText('Concept demo. Illustrates the workflow with simulated outcomes; not a recorded run.')).toBeVisible();
  await radio(page, 'New feature').click();
  await approve(page).click();
  await expect(demo.getByText('Released (simulated). The record is saved with the change.', { exact: true })).toBeVisible();
  await expect(live(page)).toHaveText('Released (simulated).');
  await expect(approve(page)).toBeDisabled();
  await page.getByRole('button', { name: 'Replay' }).click();
  await expect(radio(page, 'New feature')).toBeChecked();
  await page.getByRole('button', { name: 'Send it back' }).click();
  await expect(demo.getByText('Sent back (simulated). The agents pick it up from the record.', { exact: true })).toBeVisible();
  await expect(live(page)).toHaveText('Sent back (simulated).');
  await expect(demo.getByText(/with your notes|^Running below$/, { exact: true })).toHaveCount(0);
  await expect(demo.locator('.dots, .window-dots')).toHaveCount(0);
  await expect(demo.getByText('Real work, with its records and limits, is in the portfolio.').getByRole('link')).toHaveAttribute('href', '/work/');
});

test('keyboard selects a lane with arrows and makes the release decision without a pointer', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('link', { name: 'Try the demo' }).press('Enter');
  await page.keyboard.press('Tab');
  await expect(radio(page, 'Small fix')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(radio(page, 'New feature')).toBeFocused();
  await expect(radio(page, 'New feature')).toBeChecked();
  await expect(live(page)).toContainText('3 agents finished, 2 skipped.');
  await page.keyboard.press('ArrowLeft');
  await expect(live(page)).toContainText('2 agents finished, 3 skipped.');
  await page.keyboard.press('ArrowUp');
  await expect(live(page)).toContainText('5 agents finished, 0 skipped.');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Replay' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(approve(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(live(page)).toHaveText('Released (simulated).');
});

test('reduced motion immediately shows the selected lane’s final states', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#demo');
  await radio(page, 'High-risk change').click();
  const snapshot = await page.locator('#demo').evaluate(node => ({
    text: node.innerText, animations: node.getAnimations({ subtree: true }).length,
  }));
  expect(snapshot.text).toContain('Selected, run finished');
  expect(snapshot.text).not.toContain('Working');
  expect(snapshot.animations).toBe(0);
});

for (const [label, target] of [['See the work portfolio', /\/work\/$/], ['Open the interactive explorer', /\/explorer\/$/], ['Open the repair walkthrough', /\/explorer\/\?view=repair$/]]) {
  test(`${label} reaches its public page in one click`, async ({ page }) => {
    await page.goto('/');
    const link = page.locator('#work').getByRole('link', { name: label, exact: true });
    await expect(link).toBeVisible();
    const [response] = await Promise.all([
      page.waitForResponse(res => res.request().isNavigationRequest() && target.test(res.url())),
      link.click(),
    ]);
    expect(response.status()).toBe(200);
    await expect(page).toHaveURL(target);
  });
}

test('Home stays within 650 main words across completed lanes and 4800px at desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const counts = [];
  for (const [name] of scenarios) {
    await radio(page, name).click();
    for (const action of ['Approve release', 'Send it back']) {
      await page.getByRole('button', { name: action }).click();
      counts.push(await page.locator('main').evaluate(node => (node.innerText.match(/[\p{L}\p{N}]+(?:['’.-][\p{L}\p{N}]+)*/gu) ?? []).length));
      await page.getByRole('button', { name: 'Replay' }).click();
    }
  }
  test.info().annotations.push({ type: 'main words', description: String(Math.max(...counts)) });
  expect(Math.max(...counts)).toBeLessThanOrEqual(650);
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(4800);
});

test('Home metadata uses the new title and description across search and social', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(title);
  for (const selector of ['[property="og:title"]', '[name="twitter:title"]']) await expect(page.locator(`meta${selector}`)).toHaveAttribute('content', title);
  for (const selector of ['[name=description]', '[property="og:description"]', '[name="twitter:description"]']) await expect(page.locator(`meta${selector}`)).toHaveAttribute('content', description);
});

test.describe('no JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('built Home gives the name, the offer, public proof and an email path', async ({ page }) => {
    await page.goto('/');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText(heading);
    await expect(main.getByText(deck, { exact: true })).toBeVisible();
    await expect(main.getByRole('link', { name: "Tell me what's slowing you down" })).toHaveAttribute('href', 'mailto:jb@jbresearchsolutions.com');
    await expect(main.getByText('JB Research Solutions. Greenville, SC.')).toBeVisible();
    await expect(main.getByText('The contact form needs JavaScript. Email jb@jbresearchsolutions.com instead.')).toBeVisible();
    await expect(main.getByRole('link', { name: 'See the work portfolio' })).toHaveAttribute('href', '/work/');
    await expect(main.getByRole('link', { name: 'Try the demo' })).toHaveCount(0);
  });
});

test('blue is marked only on the hero decision step, human station and approve action', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await radio(page, 'Small fix').click();
  const markers = page.locator('main [data-human-approval]');
  await expect(markers).toHaveCount(3);
  await expect(page.locator('#hero li[data-human-approval]').filter({ hasText: 'You decide' })).toHaveCount(1);
  await expect(page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: 'You', exact: true }) })).toHaveAttribute('data-human-approval', '');
  await expect(approve(page)).toHaveAttribute('data-human-approval', '');
  await expect(approve(page)).toHaveCSS('background-color', 'rgb(47, 107, 222)');
  const { findings } = await page.evaluate(auditPaint);
  expect(findings.human, 'blue painted outside [data-human-approval]').toEqual([]);
});

for (const width of [320, 390, 768, 1440]) {
  test(`Home at ${width}px has no overflow and gives controls 44px targets and focus rings`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.getByRole('link', { name: 'Try the demo' }).press('Enter');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const controls = page.locator('main :is(a,button,input,textarea)').filter({ visible: true });
    for (const control of await controls.all()) {
      const bounds = await control.boundingBox();
      const label = await control.evaluate(node => node.textContent.trim() || node.name);
      expect(bounds.height, label).toBeGreaterThanOrEqual(44);
      expect(bounds.width, label).toBeGreaterThanOrEqual(44);
    }
    await page.keyboard.press('Tab');
    const card = radio(page, 'Small fix');
    await expect(card).toBeFocused();
    await expect(card).toHaveCSS('outline-style', 'solid');
    await expect(card).toHaveCSS('outline-width', '2px');
  });
}

test('hero path is fully above the fold or fully below it at 1440x900', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const boxes = await page.locator('#hero .home-path li :is(strong, span)').evaluateAll(nodes => nodes.map(node => {
    const { top, bottom } = node.getBoundingClientRect();
    return { text: node.textContent, top, bottom, height: innerHeight };
  }));
  expect(boxes).toHaveLength(12);
  for (const { text, top, bottom, height } of boxes) {
    expect(top >= 0 && bottom <= height || top >= height, `${text}: ${Math.round(top)} to ${Math.round(bottom)} of ${height}`).toBe(true);
  }
});

test('demo announces nothing until the visitor picks or replays a run', async ({ page }) => {
  await page.goto('/');
  await page.locator('#demo .demo-cards').scrollIntoViewIfNeeded();
  await expect(radio(page, 'Small fix').getByText('Selected, run finished', { exact: true })).toBeVisible();
  await expect(live(page)).toHaveText('');
  await radio(page, 'New feature').click();
  await expect(live(page)).toHaveText('Simulated run: 3 agents finished, 2 skipped. Waiting for your approval.');
});

test('demo auto-run stays silent when reduced motion finishes it at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('#demo .demo-cards').scrollIntoViewIfNeeded();
  await expect(radio(page, 'Small fix').getByText('Selected, run finished', { exact: true })).toBeVisible();
  await expect(live(page)).toHaveText('');
});
