import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { test } from 'node:test';
import { promisify } from 'node:util';

const run = promisify(execFile);
const routes = new Map([
  ['/', 'id="root"'],
  ['/work/architecture-reference/', 'From a tangled web to a clean architecture'],
  ['/work/architecture-reference/explorer/', 'Public walkthrough'],
  ['/robots.txt', 'Sitemap:'],
  ['/sitemap.xml', '/work/architecture-reference/explorer/'],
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
