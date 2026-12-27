import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderNews } from './render-news.mjs';

const entry = {
  date: '2026-12-01',
  checked: '2026-12-02',
  title: 'A title',
  summary: 'A summary.',
  source: { name: 'Example', url: 'https://example.com/post' },
};

test('sorts entries newest first and escapes their text', () => {
  const html = renderNews({ entries: [entry, { ...entry, date: '2026-12-02', title: 'Newer <b>' }] });
  assert.ok(html.indexOf('Newer &lt;b&gt;') < html.indexOf('A title'));
  assert.ok(html.includes('<time datetime="2026-12-01">December 1, 2026</time>'));
});

for (const [reason, change] of [
  ['a missing date', { date: undefined }],
  ['an impossible date', { date: '2026-02-30' }],
  ['a source check before the event', { checked: '2026-11-30' }],
  ['an empty summary', { summary: ' ' }],
  ['a missing source', { source: undefined }],
  ['a source that is not https', { source: { name: 'Example', url: 'javascript:alert(1)' } }],
]) {
  test(`refuses an entry with ${reason}`, () => {
    assert.throws(() => renderNews({ entries: [{ ...entry, ...change }] }), /News entry/);
  });
}

test('refuses an empty list', () => {
  assert.throws(() => renderNews({ entries: [] }), /News entry/);
});
