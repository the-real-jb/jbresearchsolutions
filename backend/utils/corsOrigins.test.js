const test = require('node:test');
const assert = require('node:assert');
const { getAllowedOrigins } = require('./corsOrigins');

test('getAllowedOrigins returns default origins when no environment origins are provided', () => {
  const expected = [
    'http://localhost:3000',
    'https://jbresearchsolutions.com',
    'https://www.jbresearchsolutions.com'
  ];

  assert.deepStrictEqual(getAllowedOrigins(), expected);
  assert.deepStrictEqual(getAllowedOrigins(null), expected);
  assert.deepStrictEqual(getAllowedOrigins(undefined), expected);
});

test('getAllowedOrigins returns default origins when environment origins is an empty string', () => {
  const expected = [
    'http://localhost:3000',
    'https://jbresearchsolutions.com',
    'https://www.jbresearchsolutions.com'
  ];

  assert.deepStrictEqual(getAllowedOrigins(''), expected);
});

test('getAllowedOrigins adds a single extra origin', () => {
  const envOrigins = 'https://extra.com';
  const result = getAllowedOrigins(envOrigins);

  const expected = [
    'http://localhost:3000',
    'https://jbresearchsolutions.com',
    'https://www.jbresearchsolutions.com',
    'https://extra.com'
  ];
  assert.deepStrictEqual(result, expected);
});

test('getAllowedOrigins adds multiple extra origins from comma-separated string', () => {
  const envOrigins = 'https://extra1.com,https://extra2.com';
  const result = getAllowedOrigins(envOrigins);

  const expected = [
    'http://localhost:3000',
    'https://jbresearchsolutions.com',
    'https://www.jbresearchsolutions.com',
    'https://extra1.com',
    'https://extra2.com'
  ];
  assert.deepStrictEqual(result, expected);
});

test('getAllowedOrigins trims whitespace from extra origins', () => {
  const envOrigins = ' https://extra1.com ,  https://extra2.com  ';
  const result = getAllowedOrigins(envOrigins);

  const expected = [
    'http://localhost:3000',
    'https://jbresearchsolutions.com',
    'https://www.jbresearchsolutions.com',
    'https://extra1.com',
    'https://extra2.com'
  ];
  assert.deepStrictEqual(result, expected);
});

test('getAllowedOrigins filters out empty strings from comma-separated list', () => {
  const envOrigins = 'https://extra1.com,, ,https://extra2.com';
  const result = getAllowedOrigins(envOrigins);

  assert.strictEqual(result.length, 5);
  assert.ok(result.includes('https://extra1.com'));
  assert.ok(result.includes('https://extra2.com'));
});
