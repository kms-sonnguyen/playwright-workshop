import { test, expect } from '@playwright/test';
import cases from './data/register-errors.json';

test.describe('ex3 solution', () => {
  for (const c of cases) {
    test(`register: ${c.field} "${c.value}" shows "${c.message}"`, async ({ page }) => {
      await page.goto('/auth/register');
      await page.getByTestId(c.field).fill(c.value);
      await page.getByTestId('register-submit').click();

      await expect(page.getByTestId(c.errorTestId)).toContainText(c.message);
    });
  }
});
