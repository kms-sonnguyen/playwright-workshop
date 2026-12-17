// Slides "Layered tests, both ways".
//   Seed via API → verify in UI   (precondition: fast setup, test what the user sees)
//   Act in UI   → verify via API  (postcondition: was it really saved?)
import { test, expect, unique } from './fixtures';

test.use({ storageState: 'playwright/.auth/admin.json' }); // from Session 4's setup project

test('a brand created through the API shows in the admin list', { tag: '@session-5' }, async ({ page, newBrand }) => {
  // newBrand created the brand before the test and deletes it afterwards — even if the test fails.
  await page.goto('/admin/brands');
  await expect(page.getByText(newBrand.name)).toBeVisible();
});

test('a brand created in the UI is saved on the server', { tag: '@session-5' }, async ({ page, adminApi }) => {
  const id = unique();
  const name = `UI Brand ${id}`;

  await page.goto('/admin/brands/add');
  await page.getByTestId('name').fill(name);
  await page.getByTestId('slug').fill(`ui-brand-${id}`);
  await page.getByTestId('brand-submit').click();
  await expect(page.getByTestId('brand-saved')).toBeVisible();

  // Postcondition through the API: the server really has it, with the right slug.
  const res = await adminApi.get('/brands/search', { params: { q: name } });
  await expect(res).toBeOK();
  const found = await res.json();
  expect(found).toEqual([expect.objectContaining({ name, slug: `ui-brand-${id}` })]);

  await adminApi.delete(`/brands/${found[0].id}`); // clean up
});
