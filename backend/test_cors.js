
const allowedOrigins = [
  'http://localhost:3000',
  'https://jbresearchsolutions.com',
  'https://www.jbresearchsolutions.com'
];

// Mocking environment variable behavior
const ALLOWED_ORIGINS_ENV = 'https://test.com, , https://another.com';
if (ALLOWED_ORIGINS_ENV) {
  const extraOrigins = ALLOWED_ORIGINS_ENV
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);
  allowedOrigins.push(...extraOrigins);
}

const corsOriginChecker = (origin, callback) => {
  // Allow requests with no origin (like mobile apps or curl requests)
  if (!origin) return callback(null, true);

  if (allowedOrigins.indexOf(origin) !== -1) {
    callback(null, true);
  } else {
    callback(new Error('Not allowed by CORS'));
  }
};

const testOrigins = [
  { origin: 'http://localhost:3000', expected: true },
  { origin: 'https://jbresearchsolutions.com', expected: true },
  { origin: 'https://www.jbresearchsolutions.com', expected: true },
  { origin: 'https://test.com', expected: true },
  { origin: 'https://another.com', expected: true },
  { origin: 'http://evil.com', expected: false },
  { origin: 'https://malicious.site', expected: false },
  { origin: '', expected: true }, // Treated as no origin in our checker
  { origin: undefined, expected: true }
];

let allPassed = true;

testOrigins.forEach(test => {
  corsOriginChecker(test.origin, (err, allowed) => {
    if (test.expected) {
      if (err || !allowed) {
        console.error(`FAILED: Expected ${test.origin === undefined ? 'undefined' : '"' + test.origin + '"'} to be allowed`);
        allPassed = false;
      } else {
        console.log(`PASSED: ${test.origin === undefined ? 'undefined' : '"' + test.origin + '"'} is correctly allowed`);
      }
    } else {
      if (!err || allowed) {
        console.error(`FAILED: Expected "${test.origin}" to be rejected`);
        allPassed = false;
      } else {
        console.log(`PASSED: "${test.origin}" is correctly rejected`);
      }
    }
  });
});

if (!allPassed) {
  process.exit(1);
} else {
  console.log('All CORS logic tests passed!');
}
