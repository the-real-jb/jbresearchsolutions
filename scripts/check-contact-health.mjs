const url = process.argv[2] ?? 'https://api.jbresearchsolutions.com/api/health';
try {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    redirect: 'error',
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`unexpected HTTP ${response.status}`);
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('response is not JSON');
  }
  const body = await response.json();
  if (body?.status !== 'ok') throw new Error('response did not report status ok');
  console.log('Contact API health check passed (no email sent).');
} catch (error) {
  console.error(`Contact API health check failed: ${error.message}`);
  process.exitCode = 1;
}
