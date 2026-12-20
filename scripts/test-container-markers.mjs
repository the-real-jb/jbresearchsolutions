import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const root = new URL('../', import.meta.url);
const script = await readFile(new URL('scripts/check-frontend-container.sh', root), 'utf8');
const checks = script.split(/\r?\n/).filter(line => /^[ \t]*check[ \t]+/.test(line));

// Parse the smoke script rather than duplicating its route and marker list.
const staticChecks = checks.flatMap(line => {
  const match = /^[ \t]*check[ \t]+(\/\S*)[ \t]+(\d{3})(?:[ \t]+'([^']+)')?[ \t]*$/.exec(line);
  assert.ok(match, `Unrecognized container route check: ${line}`);
  const [, route, status, marker] = match;
  if (status === '404') return [];
  assert.equal(status, '200', `Unexpected status for ${route}`);
  assert.ok(marker, `Missing response marker for ${route}`);
  return [{ route, marker }];
});
test('the frontend container smoke checks the portfolio and its sitemap entry', () => {
  assert.ok(staticChecks.some(({ route }) => route === '/work/'), 'Missing /work/ route check');
  assert.ok(staticChecks.some(({ route, marker }) => route === '/sitemap.xml' &&
    marker === '<loc>https://jbresearchsolutions.com/work/</loc>'), 'Missing exact portfolio sitemap marker');
});

test('the frontend container smoke checks all five case pages', () => {
  const caseRoutes = [
    '/work/agentic-sdlc/',
    '/work/architecture-reference/',
    '/work/contact-recovery/',
    '/work/execution-risk-review/',
    '/work/obd-lab/',
  ];
  const missing = caseRoutes.filter(route => !staticChecks.some(check => check.route === route));
  assert.deepEqual(missing, [], 'Missing case page route checks');
});

for (const { route, marker } of staticChecks) {
  test(`${route} has its container smoke marker in the served source`, async () => {
    const source = route === '/' ? 'index.html' : `public${route}${route.endsWith('/') ? 'index.html' : ''}`;
    const body = await readFile(new URL(source, root), 'utf8');
    assert.ok(body.includes(marker), `${route}: ${source} is missing ${marker}`);
  });
}
