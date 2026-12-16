import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { promisify } from 'node:util';

const run = promisify(execFile);
const routes = new Map([
  ['/', 'id="root"'],
  ['/work/architecture-reference/', 'From a tangled web to a clean architecture'],
  ['/work/architecture-reference/explorer/', 'Public walkthrough'],
  ['/guides/', '<h1>Guides</h1>'],
  ['/guides/risks/', 'id="how-i-help"'],
  ['/guides/guardrails/', 'id="how-i-help"'],
  ['/guides/self-hosted/', 'id="how-i-help"'],
  ['/guides/token-costs/', 'id="how-i-help"'],
  ['/guides/model-routing/', 'Which model for which job'],
  ['/guides/agentic-sdlc/', 'id="what-is-an-agent"'],
  ['/robots.txt', 'Sitemap:'],
  ['/sitemap.xml', '/work/architecture-reference/explorer/\n/guides/model-routing/'],
]);

async function withServer(t, { resetAtStartup = false, missingStatus = 404 } = {}) {
  let attempts = 0;
  const server = createServer((req, res) => {
    if (++attempts === 1 && resetAtStartup) {
      req.socket.resetAndDestroy();
      return;
    }
    res.statusCode = routes.has(req.url) ? 200 : missingStatus;
    res.end(routes.get(req.url) ?? 'Missing route');
  }).listen(0, '127.0.0.1');
  t.after(() => new Promise((resolve) => server.close(resolve)));
  await once(server, 'listening');
  return () => run('bash', ['scripts/check-frontend-container.sh', String(server.address().port)], { timeout: 15_000 });
}

test('waits through a startup reset before checking the routes', async (t) => {
  const smoke = await withServer(t, { resetAtStartup: true });
  const { stdout } = await smoke();
  assert.match(stdout, /^404 \/jbr-intentionally-missing-route$/m);
});

test('still rejects a homepage fallback for a missing route', async (t) => {
  const smoke = await withServer(t, { missingStatus: 200 });
  await assert.rejects(smoke, { code: 1, stderr: /expected 404, received 200/ });
});

test('every successful container route marker exists in its static source', async () => {
  const script = await readFile(new URL('./check-frontend-container.sh', import.meta.url), 'utf8');
  const checks = script.split('\n').filter(line => /^\s*check\s/.test(line));
  const missing = [];
  let checked = 0;
  for (const line of checks) {
    const match = /^\s*check\s+(\/[^\s]*)\s+(200|404)(?:\s+'([^']+)')?\s*$/.exec(line);
    assert.ok(match, `unparsed container route check: ${line}`);
    const [, route, status, marker] = match;
    if (status === '404') continue;
    assert.ok(marker, `${route}: missing marker in smoke script`);
    const path = route === '/' ? 'index.html' : `public${route}${route.endsWith('/') ? 'index.html' : ''}`;
    const source = await readFile(new URL(`../${path}`, import.meta.url), 'utf8');
    if (!source.includes(marker)) missing.push(`${route}: ${marker} not found in ${path}`);
    checked++;
  }
  assert.ok(checked > 0, 'no successful container route markers found');
  assert.equal(missing.join('\n'), '', `Missing container markers:\n${missing.join('\n')}`);
});

test('every location with add_header preserves the server headers', async () => {
  const config = await readFile(new URL('../nginx.conf', import.meta.url), 'utf8');
  const directives = text => [...text.matchAll(/^\s*add_header\s+(.+?);[ \t]*(?:#.*)?$/gm)].map(([, rule]) => rule);
  // The site config uses one server with flat location blocks. Fail closed if nested blocks are added.
  const blocks = /^\s*location\s+([^\n{}]+?)\s*\{([^{}]*)\}/gm;
  const locations = [...config.matchAll(blocks)];
  const server = config.replace(blocks, '');
  assert.doesNotMatch(server, /^\s*location\s/m, 'unparsed location block');
  const serverHeaders = directives(server);
  assert.ok(serverHeaders.length, 'no server headers found');
  const missing = locations.flatMap(([, location, body]) => {
    const headers = directives(body);
    return headers.length ? serverHeaders.filter(header => !headers.includes(header)).map(header => `${location}: ${header}`) : [];
  });
  assert.deepEqual(missing, [], 'locations must preserve server add_header rules');
});
