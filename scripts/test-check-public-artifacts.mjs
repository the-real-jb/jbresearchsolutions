import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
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

async function runCheck(t, files) {
  const root = await mkdtemp(join(tmpdir(), 'public-check-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(join(root, 'work'));
  await writeFile(join(root, 'work', 'index.html'), '<p>Public work</p>');
  for (const [path, body] of Object.entries(files)) {
    await mkdir(join(root, path, '..'), { recursive: true });
    await writeFile(join(root, path), body);
  }
  const script = fileURLToPath(new URL('./check-public-artifacts.mjs', import.meta.url));
  try {
    const { stdout } = await promisify(execFile)(process.execPath, [script, root]);
    return { code: 0, out: stdout.trim().split('\n') };
  } catch (error) {
    return { code: error.code, out: error.stderr.trim().split('\n').sort() };
  }
}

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
