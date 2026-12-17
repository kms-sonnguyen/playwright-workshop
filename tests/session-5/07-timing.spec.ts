// Slide "How long did that take?" — apiResponse.timing() (Playwright 1.62+).
// All values are milliseconds after startTime; -1 means "not measured" (for example, a reused connection).
import { test, expect } from './fixtures';
import { API_URL } from '../session-4/support/env';

test('product list timing', { tag: '@session-5' }, async ({ request }, testInfo) => {
  const res = await request.get(`${API_URL}/products`);
  await expect(res).toBeOK();

  const t = res.timing();
  const breakdown = {
    dns: t.domainLookupEnd - t.domainLookupStart,
    connect: t.connectEnd - t.connectStart,
    waitingForServer: t.responseStart - t.requestStart, // time to first byte
    download: t.responseEnd - t.responseStart,
    total: t.responseEnd,
  };
  console.table(breakdown);
  await testInfo.attach('timing', { body: JSON.stringify(breakdown, null, 2), contentType: 'application/json' });

  // A loose smoke budget catches "the endpoint suddenly takes 10 s" — it is NOT a performance test.
  expect.soft(breakdown.total, 'GET /products total time (ms)').toBeLessThan(3000);
});
