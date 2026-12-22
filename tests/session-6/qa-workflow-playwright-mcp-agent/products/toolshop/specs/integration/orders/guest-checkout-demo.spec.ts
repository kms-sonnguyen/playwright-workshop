// spec: specs/toolshop-checkout-demo-test-plan.md (AC2 – Guest Checkout and Billing Address, AC3 – Pay)
// seed: products/toolshop/seed.spec.ts
import { tc } from '../../../../../shared/config/tags.config';
import { test, expect } from '../../../fixtures/toolshop.fixture';
import { MESSAGES } from '../../../models/checkout-messages.const';

test.describe(
  'SCRUM-101 AC2 – Guest Checkout and Billing Address (demo)',
  {
    tag: ['@toolshop', '@UI', '@guest', '@billing', '@orders', '@SCRUM-101'],
    annotation: [
      { type: 'jira', description: 'SCRUM-101' },
      { type: 'ac', description: 'AC2, BR1' },
    ],
  },
  () => {
    test('TC-2.1: Guest continues to the Payment step with a looked-up billing address', tc('TC-2.1', { tier: '@smoke' }), async ({ ui, checkout, catalogue, guest }) => {
      const guestStep = ui.toolshop.guestStepPage.elements;
      const billing = ui.toolshop.billingAddressPage.elements;
      const payment = ui.toolshop.paymentPage.elements;

      // Arrange
      // 1. Add an in-stock product, open the cart and proceed to step 2
      const [product] = await catalogue.inStock();
      await checkout.addToCart(product, 1, 1);
      await checkout.openCart();
      await checkout.proceedFromCart();

      // Act
      // 2. Continue as guest with email, first name and last name
      await checkout.continueAsGuest(guest);

      // Assert
      await expect(guestStep.confirmationText(guest)).toBeVisible();
      await expect(guestStep.proceedButton()).toBeVisible();

      // 3. Enter country, postal code and house number: the lookup fills the rest
      await checkout.proceedAsGuestToBilling();
      await checkout.fillBillingAddress();
      await expect(billing.streetInput()).not.toHaveValue('');
      await expect(billing.cityInput()).not.toHaveValue('');
      await expect(billing.stateInput()).not.toHaveValue('');
      await expect(billing.proceedButton()).toBeEnabled();

      // 4. Proceed to step 4 (Payment)
      await checkout.proceedToPayment();
      await expect(payment.methodSelect()).toBeVisible();
    });
  },
);

test.describe(
  'SCRUM-101 AC3 – Pay and Receive the Order Confirmation (demo)',
  {
    tag: ['@toolshop', '@UI', '@payment', '@orders', '@SCRUM-101'],
    annotation: [
      { type: 'jira', description: 'SCRUM-101' },
      { type: 'ac', description: 'AC3, BR3' },
    ],
  },
  () => {
    // The only demo test that places an order on the shared environment.
    test('TC-3.1: Guest pays with Cash on Delivery and receives an invoice number', tc('TC-3.1', { tier: '@smoke' }), async ({ checkout, catalogue, guest }) => {
      // Arrange
      // 1. Reach the Payment step as a guest with one in-stock product
      const [product] = await catalogue.inStock();
      await checkout.reachPaymentAsGuest(product, guest);

      // Act
      // 2–3. Choose Cash on Delivery and confirm twice (payment, then order).
      // confirmOrder checks the payment message, the order confirmation and that the cart badge is gone.
      await checkout.payWith('cash-on-delivery');
      const invoiceNumber = await checkout.confirmOrder();

      // Assert
      expect(invoiceNumber).toMatch(MESSAGES.invoiceNumber);
    });
  },
);
