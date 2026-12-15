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
