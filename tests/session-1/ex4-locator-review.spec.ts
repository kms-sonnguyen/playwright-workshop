import { test, expect } from '@playwright/test';

// Exercise 4 — Locator review
// These two tests PASS today, but every locator in them is brittle: CSS paths, classes, ids,
// positions — the kind of thing codegen or a quick copy from DevTools gives you.
//
// Your job:
//   1. Rewrite every locator using the locator ladder:
//      getByRole → getByLabel → getByPlaceholder / getByText → getByTestId → CSS only as a last resort.
//   2. Keep both tests passing (run them before and after).
//   3. If a CSS locator really is the best option somewhere, keep it and add a comment saying why.
//   4. Swap with a neighbour and review each other's version using docs/review-checklist.md.

test('the Hand Saw category shows only the wood saw', async ({ page }) => {
  await page.goto('/');

  await page.locator('#filters > fieldset:first-of-type > div.checkbox:first-of-type ul div:nth-child(3) input').check();

  await expect(page.locator('#filters > fieldset:first-of-type > div.checkbox:first-of-type ul div:nth-child(3) input')).toBeChecked();
  await expect(page.locator('.card-title')).toHaveText(['Wood Saw']);
});

test('first product page lets you change the quantity', async ({ page }) => {
  await page.goto('/');

  await page.locator('div.col-md-9 a.card').nth(0).click();

  await expect(page.locator('h1')).toContainText('Combination Pliers');
  await expect(page.locator('#btn-add-to-cart')).toBeEnabled();
  await page.locator('#btn-increase-quantity').click();
  await expect(page.locator('input[type=number]')).toHaveValue('2');
});
