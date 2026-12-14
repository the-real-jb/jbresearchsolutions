import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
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
  const root = await mkdtemp(join(tmpdir(), 'public-check-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(join(root, 'assets'));
  await mkdir(join(root, 'work'));
  const paths = ['index.html', 'robots.txt', 'assets/bundle.js', 'assets/site.css', 'assets/icon.svg', 'assets/page.html', 'work/index.html'];
  await Promise.all(paths.map(path => writeFile(join(root, path), `${syntheticName} ${syntheticName}`)));
  await writeFile(join(root, 'about.html'), 'Unrelated text');

  const problems = await findPrivateNameProblems(root, hashes);
  assert.deepEqual(problems.sort(), paths.map(path => `${path}: private name`).sort());
  assert.equal(problems.join('\n').includes(syntheticName), false);
});
