// Slide 23 — Record and replay with HAR (HTTP Archive).
// HAR is a standard format for recording HTTP exchanges.
// Playwright can record real API calls to a HAR file, then replay them without the server.
// This combines the benefits of real tests (actual data) with mocking (no server dependency).
import { test, expect } from '@playwright/test';

test.describe('HAR: record and replay', { tag: '@session-4' }, () => {
  // Replay needs the file that the record test writes, so these tests run in order, in one worker.
  test.describe.configure({ mode: 'serial' });

  test('record real API calls to HAR file', async ({ page }) => {
    // Record all network activity to a HAR file.
    // This captures real requests and responses from the actual server.

    // Start recording HTTP activity.
    await page.routeFromHAR('./tests/demo-session-4/hars/product-filter.har', {
      url: '**/api/**',
      update: true, // Update (re-record) the HAR file on this run.
    });

    // Navigate and interact normally.
    // The browser makes real API calls, and Playwright records them to the HAR.
    await page.goto('/');

    // Filter by a category - this API call is recorded.
    await page.getByLabel('Hammer', { exact: true }).check();

    // Wait for the filtered results.
    await expect(page.getByTestId('product-name').filter({ hasText: 'Thor Hammer' })).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('product-name').filter({ hasNotText: /hammer/i })).toHaveCount(0);

    // The HAR file now contains the real request and response.
    // On the next run, we can replay from this HAR without calling the server.
  });

  test('replay API calls from recorded HAR file', async ({ page }) => {
    // Load and replay API calls from a previously recorded HAR file.
    // The page makes the same requests, but Playwright intercepts them
    // and responds with recorded data instead of calling the real server.

    await page.routeFromHAR('./tests/demo-session-4/hars/product-filter.har', {
      url: '**/api/**',
      update: false, // Replay from the existing HAR, don't update it.
    });

    // Navigate normally.
    // The app makes API calls, but they're intercepted and answered from the HAR.
    await page.goto('/');

    // Filter by the same category.
    await page.getByLabel('Hammer', { exact: true }).check();

    // Results appear from the recorded HAR file, not the real server.
    // This is fast and doesn't depend on server availability.
    // Watch out: the HAR holds two QUERY /api/products entries (full list, then filtered) and the
    // replay doesn't tell them apart by request body, so don't assert "only hammers" here.
    await expect(page.getByTestId('product-name').filter({ hasText: 'Thor Hammer' })).toBeVisible();
  });

  test('HAR fallback: replay if available, otherwise live', async ({ page }) => {
    // This pattern tries to use HAR first, falls back to real server if HAR doesn't exist.
    // However, Playwright's routeFromHAR throws if the file doesn't exist.
    // A more practical approach: always use a specific HAR, and re-record when needed.

    try {
      await page.routeFromHAR('./tests/demo-session-4/hars/fallback.har', {
        url: '**/api/**',
        update: false,
      });
    } catch (e) {
      console.log('HAR file not found, using live server');
      // HAR doesn't exist, so live requests will be made.
    }

    await page.goto('/');

    // The page loads with either HAR data or live server data.
  });
});
