import type { Locator, Page } from '@playwright/test';

export class ProductPage {
  readonly name: Locator;
  readonly addToCart: Locator;
  readonly toast: Locator;

  constructor(private readonly page: Page) {
    this.name = page.getByTestId('product-name');
    this.addToCart = page.getByTestId('add-to-cart');
    this.toast = page.getByRole('alert');
  }

  async openFromHomePage(productName: string) {
    await this.page.goto('/');
    await this.page.getByTestId('product-name').filter({ hasText: productName }).click();
  }

  async addProductToCart() {
    await this.addToCart.click();
  }
}
