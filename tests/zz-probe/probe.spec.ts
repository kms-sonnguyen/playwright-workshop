/* eslint-disable */
// TEMPORARY exploration probe — removed in the next commit. Creates fresh accounts only.
import { test, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test.setTimeout(180_000);
const log = (k: string, v: unknown) => console.log(`PROBE ${k} ${JSON.stringify(v)}`);

async function dumpForm(page: Page) {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll('input, select, textarea')).map((el) => {
      const e = el as HTMLInputElement;
      const lab = e.id ? document.querySelector(`label[for="${e.id}"]`)?.textContent?.trim() : undefined;
      return { tag: e.tagName, type: e.type, id: e.id, dataTest: e.getAttribute('data-test'), label: lab,
        placeholder: e.placeholder, required: e.required, options: e.tagName === 'SELECT' ? Array.from((e as unknown as HTMLSelectElement).options).slice(0, 4).map((o) => o.value + '|' + o.text) : undefined };
    }));
}

async function fillRegister(page: Page, email: string, password: string) {
  const fields = await dumpForm(page);
  for (const f of fields) {
    if (!f.dataTest) continue;
    const loc = page.locator(`[data-test="${f.dataTest}"]`);
    if (!(await loc.isVisible().catch(() => false))) continue;
    if (f.tag === 'SELECT') { await loc.selectOption({ index: 1 }).catch(() => {}); continue; }
    const v = f.type === 'date' ? '1990-01-01' : f.type === 'email' || /email/i.test(f.dataTest) ? email
      : f.type === 'password' || /password/i.test(f.dataTest) ? password
      : /phone/i.test(f.dataTest) ? '0123456789' : /postal|postcode|zip/i.test(f.dataTest) ? '1011AB'
      : /dob|birth/i.test(f.dataTest) ? '1990-01-01' : 'Test';
    await loc.fill(v).catch((e) => log('fill-error', { f: f.dataTest, e: String(e).slice(0, 120) }));
  }
}

test('probe register + login', async ({ page }) => {
  await page.goto('/auth/register');
  await page.getByTestId('register-submit').waitFor();
  log('register-fields', await dumpForm(page));
  // postcode lookup race?
  const pc = page.locator('[data-test="postal_code"], [data-test="postcode"]').first();
  if (await pc.count()) {
    await pc.fill('1011AB');
    await page.waitForTimeout(2500);
    log('after-postcode', await page.evaluate(() => Array.from(document.querySelectorAll('input')).map((i) => [i.getAttribute('data-test'), i.value])));
  }
  let ok: { email: string; password: string } | undefined;
  for (const pw of ['abcdef', 'abcdefgh1', 'Abcdef1!', 'Str0ng!Pass#2026']) {
    await page.goto('/auth/register');
    await page.getByTestId('register-submit').waitFor();
    const email = `qa-${randomUUID()}@example.com`;
    await fillRegister(page, email, pw);
    await page.getByTestId('register-submit').click();
    await page.waitForTimeout(3000);
    const errs = await page.evaluate(() => Array.from(document.querySelectorAll('[data-test$="-error"], .alert, [role="alert"]')).map((e) => [e.getAttribute('data-test'), e.textContent?.trim()]));
    log('register-attempt', { pw, url: page.url(), errs });
    if (!page.url().includes('/auth/register')) { ok = { email, password: pw }; break; }
  }
  log('registered', ok);
  if (!ok) return;
  await page.goto('/auth/login');
  await page.getByLabel('Email address').fill(ok.email);
  await page.getByPlaceholder('Your password').fill(ok.password);
  await page.getByRole('button', { name: 'Login' }).click();
  await page.waitForTimeout(3000);
  log('login-after-register', { url: page.url(), h1: await page.locator('h1').allTextContents(), nav: await page.getByTestId('nav-menu').textContent().catch(() => null) });

  // favourites
  await page.goto('/');
  await page.getByTestId('product-name').filter({ hasText: 'Thor Hammer' }).click();
  await page.getByTestId('add-to-favorites').click();
  await page.waitForTimeout(1500);
  log('fav-toast', await page.getByRole('alert').allTextContents());
  await page.goto('/account/favorites');
  await page.waitForTimeout(3000);
  log('fav-page', { url: page.url(), text: (await page.locator('body').innerText()).slice(0, 600),
    dataTests: await page.evaluate(() => Array.from(document.querySelectorAll('[data-test]')).map((e) => e.getAttribute('data-test')).filter((x) => x && !x.startsWith('nav'))) });
  const del = page.locator('[data-test*="delete"], [data-test*="remove"]').first();
  if (await del.count()) {
    log('fav-delete-attr', await del.getAttribute('data-test'));
    await del.click();
    await page.waitForTimeout(2000);
    log('fav-after-delete', { text: (await page.locator('body').innerText()).slice(0, 400), toast: await page.getByRole('alert').allTextContents() });
  }
});

test('probe languages', async ({ page }) => {
  await page.goto('/');
  for (const lang of ['DE', 'EL', 'EN', 'ES', 'FR', 'NL', 'TR']) {
    await page.getByTestId('language-select').click();
    await page.getByRole('menuitem', { name: lang, exact: true }).click();
    await page.waitForTimeout(1500);
    log('lang', { lang, home: await page.getByTestId('nav-home').textContent().catch(() => null),
      cat: await page.getByTestId('nav-categories').textContent().catch(() => null),
      contact: await page.getByTestId('nav-contact').textContent().catch(() => null),
      signIn: await page.getByTestId('nav-sign-in').textContent().catch(() => null),
      sort: await page.getByText(/sort|sortieren/i).first().textContent().catch(() => null) });
  }
});
