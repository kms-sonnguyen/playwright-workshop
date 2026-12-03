import type { Locator, Page } from '@playwright/test';

// Session 3 · Exercise 2 — page object for the login page (/auth/login).
// Fill in the TODOs, then use this class in tests/session-3/ex2-page-objects.spec.ts.
// Rules: locators are defined once, in the constructor. Methods are named after what the user does.
// Assertions stay in the tests, not in the page object.

export class LoginPage {
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;

  constructor(private readonly page: Page) {
    // TODO: replace these placeholders with the real locators (labels first, see the locator ladder).
    //       Watch out: a "Forgot your Password?" link also matches the label 'Password'.
    this.email = page.getByLabel('TODO');
    this.password = page.getByLabel('TODO');
    this.submit = page.getByRole('button', { name: 'TODO' });
  }

  async goto() {
    // TODO: open the login page
  }

  async login(email: string, password: string) {
    // TODO: fill in both fields and submit
    void email;
    void password;
  }
}
