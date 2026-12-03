import { test, expect } from '@playwright/test';

test.describe('ex1 solution', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('product-name').filter({ hasText: 'Thor Hammer' }).click();
  });

  test('product page shows the name of the product you opened', async ({ page }) => {
    await expect(page.getByTestId('product-name')).toHaveText('Thor Hammer');
    await expect(page.getByTestId('add-to-cart')).toBeEnabled();
  });

  test('adding the product to the cart shows a confirmation', async ({ page }) => {
    await page.getByTestId('add-to-cart').click();
    await expect(page.getByRole('alert')).toContainText('Product added to shopping cart.');
  });
});
