import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = new URL('../', import.meta.url);
let server;
let origin;

before(async () => {
  server = await createServer({ root: fileURLToPath(root), logLevel: 'silent', server: { host: '127.0.0.1', port: 0 } });
  await server.listen();
  origin = `http://127.0.0.1:${server.httpServer.address().port}`;
});

after(() => server.close());

const title = html => html.match(/<title>([^<]*)/)?.[1];
const get = path => fetch(origin + path, { headers: { accept: 'text/html' } }).then(res => res.text());

const pages = (await readdir(new URL('public/', root), { recursive: true }))
  .filter(file => /(^|\/)index\.html$/.test(file));
const cases = [['/', 'index.html'], ...pages.flatMap(file => {
  const path = `/${file.slice(0, -'index.html'.length)}`;
  return [path, path.slice(0, -1), `${path}?ref=nav`].map(url => [url, `public/${file}`]);
})];

test('there are static pages to check', () => assert.ok(pages.length));

for (const [path, file] of cases) {
  test(`dev server serves ${file} at ${path}`, async () => {
    const expected = title(await readFile(new URL(file, root), 'utf8'));
    assert.equal(title(await get(path)), expected);
  });
}
