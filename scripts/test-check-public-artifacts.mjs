import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFile, mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { containsPrivateName, findPrivateNameProblems } from './check-public-artifacts.mjs';

const syntheticName = 'examplesecretname';
const hashes = new Set([syntheticName, 'example_secret_name'].map(name =>
  createHash('sha256').update(name).digest('hex'),
));

const matches = [
  ['single token', `<p>${syntheticName}</p>`],
  ['underscore token', 'example_secret_name'],
  ['two tokens joined without a separator', 'example secretname'],
  ['three tokens joined with underscores', 'example secret name'],
  ['four tokens joined without a separator', 'before exam ple secret name after'],
  ['mixed case', 'ExampleSecretName'],
];
for (const [label, text] of matches) {
  test(`detects a synthetic private name as ${label}`, () => {
    assert.equal(containsPrivateName(text, hashes), true);
  });
}

test('does not match unrelated text or a substring of a larger token', () => {
  assert.equal(containsPrivateName(`An unrelated example; public_${syntheticName}`, hashes), false);
});

test('reports only file paths and rule labels for private names across build output', async t => {
  const temp = await mkdtemp(join(tmpdir(), 'public-check-'));
  t.after(() => rm(temp, { recursive: true, force: true }));
  const root = join(temp, 'dist');
  await mkdir(join(root, 'assets'), { recursive: true });
  await mkdir(join(root, 'work'));
  await mkdir(join(root, 'guides', 'example'), { recursive: true });
  const paths = ['index.html', 'robots.txt', 'assets/bundle.js', 'assets/site.css', 'assets/icon.svg', 'assets/page.html', 'work/index.html', 'guides/example/index.html'];
  await Promise.all(paths.map(path => writeFile(join(root, path), `${syntheticName} ${syntheticName}`)));
  await writeFile(join(root, 'about.html'), 'Unrelated text');

  const problems = await findPrivateNameProblems(root, hashes);
  assert.deepEqual(problems.sort(), paths.map(path => `${path}: private name`).sort());
  assert.equal(problems.join('\n').includes(syntheticName), false);
});

async function runCheck(t, files, prepare) {
  const root = await mkdtemp(join(tmpdir(), 'public-check-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(join(root, 'work'));
  await writeFile(join(root, 'work', 'index.html'), '<p>Public work</p>');
  for (const [path, body] of Object.entries(files)) {
    await mkdir(join(root, path, '..'), { recursive: true });
    await writeFile(join(root, path), body);
  }
  if (prepare) await prepare(root);
  const script = fileURLToPath(new URL('./check-public-artifacts.mjs', import.meta.url));
  try {
    const { stdout } = await promisify(execFile)(process.execPath, [script, root]);
    return { code: 0, out: stdout.trim().split('\n') };
  } catch (error) {
    return { code: error.code, out: error.stderr.trim().split('\n').sort() };
  }
}

async function makeEntryFixture(t, workHtml) {
  const temp = await mkdtemp(join(tmpdir(), 'public-check-entry-'));
  t.after(() => rm(temp, { recursive: true, force: true }));
  const fixture = await realpath(temp);
  const build = join(fixture, 'dist');
  await mkdir(join(build, 'work'), { recursive: true });
  await writeFile(join(build, 'work', 'index.html'), workHtml);
  return { fixture, build };
}

const invalidWorkHtml = '<a href="/api/example">example</a>';

async function makeSymlinkedEntry(fixture, type) {
  const dir = join(fixture, 'scripts');
  const filename = 'check-public-artifacts.mjs';
  const script = join(dir, filename);
  await mkdir(dir);
  await copyFile(new URL(`./${filename}`, import.meta.url), script);
  const alias = join(fixture, type === 'dir' ? 'linked-scripts' : 'linked-check.mjs');
  await symlink(type === 'dir' ? dir : script, alias, type);
  return type === 'dir' ? join(alias, filename) : alias;
}

for (const [label, type] of [['directory', 'dir'], ['script-file', 'file']]) {
  test(`CLI through a ${label} symlink reports an invalid build`, async t => {
    const { fixture, build } = await makeEntryFixture(t, invalidWorkHtml);
    const script = await makeSymlinkedEntry(fixture, type);
    await assert.rejects(promisify(execFile)(process.execPath, [script, build]), error => {
      assert.equal(error.code, 1);
      assert.equal(error.stderr.trim(), 'index.html: implementation path or API route');
      return true;
    }, 'expected the scanner to reject the invalid build');
  });

  test(`CLI through a ${label} symlink prints the success receipt`, async t => {
    const { fixture, build } = await makeEntryFixture(t, '<p>Public work</p>');
    const script = await makeSymlinkedEntry(fixture, type);
    const { stdout, stderr } = await promisify(execFile)(process.execPath, [script, build]);
    assert.equal(stdout.trim(), 'Public artifact check passed (1 work files, 0 guide and news HTML files).');
    assert.equal(stderr, '');
  });
}

test('CLI is quiet when dynamically imported by another entry point', async t => {
  const { fixture, build } = await makeEntryFixture(t, invalidWorkHtml);
  const importer = join(fixture, 'importer.mjs');
  const checkerUrl = new URL('./check-public-artifacts.mjs', import.meta.url);
  await writeFile(importer, `await import(${JSON.stringify(checkerUrl.href)});`);
  const { stdout, stderr } = await promisify(execFile)(process.execPath, [importer, build]);
  assert.equal(stdout, '');
  assert.equal(stderr, '');
});

test('import stays quiet when the host entry path cannot be resolved', async () => {
  const checkerUrl = new URL('./check-public-artifacts.mjs', import.meta.url);
  const code = `await import(${JSON.stringify(checkerUrl.href)}); console.log('exitCode=' + process.exitCode);`;
  const { stdout, stderr } = await promisify(execFile)(process.execPath,
    ['--input-type=module', '-e', code, 'no-such-entry-script.mjs']);
  assert.equal(stdout.trim(), 'exitCode=undefined');
  assert.equal(stderr, '');
});

test('allows guide citations that link to external vendor and project docs', async t => {
  const result = await runCheck(t, {
    'guides/example/index.html': [
      '<a href="https://developers.openai.com/api/docs/models/example">vendor model</a>',
      '<a href="https://docs.ollama.com/api/openai-compatibility" rel="noopener">vendor api</a>',
      '<a href="https://github.com/ggml-org/llama.cpp/blob/master/docs/function-calling.md">project docs</a>',
    ].join(''),
  });
  assert.equal(result.code, 0, result.out.join('\n'));
});

test('still rejects private paths and owner repositories in guide HTML', async t => {
  const result = await runCheck(t, {
    'guides/a/index.html': '<a href="/api/orders">relative api route</a>',
    'guides/b/index.html': '<a href="https://jbresearchsolutions.com/api/orders">own-site api route</a>',
    'guides/c/index.html': '<p>See backend/routes/orders.py</p>',
    'guides/d/index.html': '<a href="https://github.com/the-real-jb/example">owner repo</a>',
    'guides/e/index.html': '<a href="https://example.com/Users/someone/notes">local path in external link</a>',
  });
  assert.equal(result.code, 1);
  assert.deepEqual(result.out, [
    'guides/a/index.html: implementation path or API route',
    'guides/b/index.html: implementation path or API route',
    'guides/c/index.html: implementation path or API route',
    'guides/d/index.html: direct GitHub repository URL',
    'guides/e/index.html: implementation path or API route',
  ]);
});

test('keeps the strict rules for work pages that link vendor docs', async t => {
  const result = await runCheck(t, {
    'work/vendor/index.html': '<a href="https://developers.openai.com/api/docs/models/example">vendor</a>'
      + '<a href="https://github.com/ggml-org/llama.cpp">project</a>',
  });
  assert.equal(result.code, 1);
  assert.deepEqual(result.out, [
    'vendor/index.html: direct GitHub repository URL',
    'vendor/index.html: implementation path or API route',
  ]);
});

test('flags guide links to local, private-network and own-site-with-port hosts', async t => {
  const hosts = [
    'http://localhost:3000', 'http://127.0.0.1:8000', 'http://0.0.0.0:8080', 'http://[::1]:3000',
    'http://10.1.2.3', 'http://192.168.1.20', 'http://172.16.0.5', 'http://172.31.255.1',
    'https://jbresearchsolutions.com:8443', 'https://www.jbresearchsolutions.com:8443',
  ];
  const files = Object.fromEntries(hosts.map((host, i) => [`guides/h${i}/index.html`, `<a href="${host}/api/orders">internal</a>`]));
  const result = await runCheck(t, files);
  assert.equal(result.code, 1);
  assert.deepEqual(result.out, hosts.map((_, i) => `guides/h${i}/index.html: implementation path or API route`).sort());
});

test('flags internal hosts hidden behind userinfo, query, fragment, trailing dot or long IPv6 forms', async t => {
  const links = [
    'https://user@localhost/api/orders', 'http://user:pw@localhost:8000/api/orders',
    'http://localhost?next=/api/orders', 'http://localhost#/api/orders', 'http://localhost./api/orders',
    'http://[0:0:0:0:0:0:0:1]/api/orders', 'http://[::ffff:127.0.0.1]/api/orders', 'http://[::]/api/orders',
  ];
  const files = Object.fromEntries(links.map((href, i) => [`guides/x${i}/index.html`, `<a href="${href}">internal</a>`]));
  const result = await runCheck(t, files);
  assert.equal(result.code, 1);
  assert.deepEqual(result.out, links.map((_, i) => `guides/x${i}/index.html: implementation path or API route`).sort());
});

test('still treats public hosts that only look like private ranges as external', async t => {
  const result = await runCheck(t, {
    'guides/a/index.html': '<a href="https://10.example.com/api/docs">public host</a>'
      + '<a href="https://172.32.0.1/api/docs">outside 172.16/12</a>'
      + '<a href="https://localhost.example.com/api/docs">public host</a>',
  });
  assert.equal(result.code, 0, result.out.join('\n'));
});

for (const [label, href, isInternal] of [
  ['expanded unspecified IPv6', 'https://[0:0:0:0:0:0:0:0]/api/orders', true],
  ['expanded IPv4-mapped IPv6', 'https://[0:0:0:0:0:ffff:7f00:1]/api/orders', true],
  ['partially compressed IPv6 loopback', 'https://[0::1]/api/orders', true],
  ['external hostname with localhost in userinfo', 'https://localhost:pw@docs.example.com/api/docs', false],
]) {
  test(`guide host parser classifies ${label}`, async t => {
    const path = 'guides/host/index.html';
    const result = await runCheck(t, { [path]: `<a href="${href}">reference</a>` });
    assert.equal(result.code, isInternal ? 1 : 0, result.out.join('\n'));
    if (isInternal) assert.deepEqual(result.out, [`${path}: implementation path or API route`]);
  });
}

test('scans the news page with the guide rules', async t => {
  const allowed = await runCheck(t, { 'news/index.html': '<a href="https://github.com/example/project">Source: Example</a>' });
  assert.equal(allowed.code, 0, allowed.out.join('\n'));
  const rejected = await runCheck(t, { 'news/index.html': '<p>See /Users/someone/notes</p>' });
  assert.deepEqual(rejected, { code: 1, out: ['news/index.html: implementation path or API route'] });
});

test('rejects a symlinked directory under guides instead of skipping it', async t => {
  const outside = await mkdtemp(join(tmpdir(), 'public-check-outside-'));
  t.after(() => rm(outside, { recursive: true, force: true }));
  await writeFile(join(outside, 'index.html'), '<a href="/api/orders">hidden behind a symlink</a>');
  const result = await runCheck(t, {}, async root => {
    await mkdir(join(root, 'guides'), { recursive: true });
    await symlink(outside, join(root, 'guides', 'linked'), 'dir');
  });
  assert.equal(result.code, 1);
  assert.ok(result.out.includes('guides/linked: unexpected artifact'), result.out.join('\n'));
});

test('reports symlinks in build output instead of skipping them in the private-name scan', async t => {
  const temp = await mkdtemp(join(tmpdir(), 'public-check-'));
  t.after(() => rm(temp, { recursive: true, force: true }));
  const root = join(temp, 'dist');
  const outside = join(temp, 'outside');
  await mkdir(root); await mkdir(outside);
  await writeFile(join(outside, 'page.html'), syntheticName);
  await symlink(outside, join(root, 'linked'), 'dir');
  assert.deepEqual(await findPrivateNameProblems(root, hashes), ['linked: unexpected symlink']);
});

test('rejects credential and implementation-path patterns in nested guide HTML', async t => {
  const root = await mkdtemp(join(tmpdir(), 'public-check-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(join(root, 'work'));
  await writeFile(join(root, 'work', 'index.html'), '<p>Public work</p>');
  await mkdir(join(root, 'guides', 'example', 'nested'), { recursive: true });
  await writeFile(join(root, 'guides', 'example', 'nested', 'index.HTML'),
    `<p>ghp_${'x'.repeat(24)}</p><p>/api/example</p>`);

  const script = fileURLToPath(new URL('./check-public-artifacts.mjs', import.meta.url));
  await assert.rejects(promisify(execFile)(process.execPath, [script, root]), error => {
    assert.equal(error.code, 1);
    assert.deepEqual(error.stderr.trim().split('\n').sort(), [
      'guides/example/nested/index.HTML: implementation path or API route',
      'guides/example/nested/index.HTML: possible private credential',
    ]);
    return true;
  });
});
