// spec: specs/toolshop-checkout-demo-test-plan.md (AC1 – Add Product to Cart)
// seed: products/toolshop/seed.spec.ts
import { tc } from '../../../../../shared/config/tags.config';
import { test, expect } from '../../../fixtures/toolshop.fixture';
import { money } from '../../../helpers/price.helper';
import { MESSAGES } from '../../../models/checkout-messages.const';

test.describe(
  'SCRUM-101 AC1 – Add Product to Cart (demo)',
  {
    tag: ['@toolshop', '@UI', '@cart', '@SCRUM-101'],
    annotation: [
      { type: 'jira', description: 'SCRUM-101' },
      { type: 'ac', description: 'AC1, BR2' },
    ],
  },
  () => {
    test('TC-1.1: Guest adds an in-stock product and sees it in the cart', tc('TC-1.1', { tier: '@smoke' }), async ({ ui, checkout, catalogue }) => {
      const cart = ui.toolshop.cartPage.elements;

      // Arrange
      // 1. Open the detail page of an in-stock product
      const [product] = await catalogue.inStock();
      await checkout.openProduct(product);

      // Act
      // 2. Click "Add to cart" (quantity 1)
      await ui.toolshop.productPage.addToCart();

      // Assert
      await checkout.expectToast(MESSAGES.added);
      await checkout.expectCartBadge('1');

      // 3. Open the cart: the product is listed and the Total equals its price
      await checkout.openCart();
      await expect(cart.rowTitleText(product.name)).toHaveText(product.name);
      await expect(cart.rowQuantityInput(product.name)).toHaveValue('1');
      await expect(cart.cartTotalText()).toHaveText(money(product.price));
    });
  },
);
