import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/login-page';
import { ProductPage } from './pages/product-page';

test.describe('ex2 solution', () => {
  test('customer can log in and sees their account page', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login('customer@practicesoftwaretesting.com', 'welcome01');

    await expect(page).toHaveURL(/\/account$/);
    await expect(page.getByRole('heading', { name: 'My account' })).toBeVisible();
  });

  test('wrong password shows an error and stays on the login page', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login('customer@practicesoftwaretesting.com', 'not-the-password');

    await expect(login.error).toContainText('Invalid email or password');
    await expect(page).toHaveURL(/\/auth\/login$/);
  });

  test('logged-in customer can add a product to the cart', async ({ page }) => {
    const login = new LoginPage(page);
    const product = new ProductPage(page);
    await login.goto();
    await login.login('customer2@practicesoftwaretesting.com', 'welcome01');
    await expect(page.getByRole('heading', { name: 'My account' })).toBeVisible();

    await product.openFromHomePage('Thor Hammer');
    await expect(product.name).toHaveText('Thor Hammer');
    await product.addProductToCart();

    await expect(product.toast).toContainText('Product added to shopping cart.');
  });
});
