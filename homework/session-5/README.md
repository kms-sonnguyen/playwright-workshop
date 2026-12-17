# Session 5 homework — an API suite for products, plus a layered test

**Due:** 00:00 (midnight, Vietnam time, UTC+7) at the start of the day before Session 6.
Example: Session 6 on a Thursday → due 00:00 that Wednesday, so your last commit must be in by the end of Tuesday.
**Submit:** a pull request from branch `hw/s5` (see the course README)
**Time:** about 3–4 hours

Before you submit, run `npm run selfcheck`.

In class you tested **brands** and **categories**. This homework tests **products**, which depend on both —
so every test has to build its own data first. Read the product endpoints in Swagger before you write code:
<http://45.77.169.70:8091/api/documentation>

Put your tests in `tests/session-5/homework/`. Import `test` and `expect` from `../fixtures`
(you get `adminApi`, `newBrand`, `newCustomer`, `customerApi` and `unique()`), and add your own fixtures there.

---

## Part A — Product CRUD (API)

### HW5-01 — Product lifecycle
| | |
|---|---|
| **Steps** | 1. Create a brand and a category for this test (fixtures). <br> 2. Create a product that uses them — pick a `product_image_id` from `GET /images`. <br> 3. Read it back. <br> 4. Update its name and price. <br> 5. Delete it (admin). <br> 6. Read it again. |
| **Expected result** | Every step returns the status Swagger documents. After step 3 the body has the name, price, brand and category you sent. After step 4 a new read shows the new values. After step 6 the product is gone. |

Use `test.step` for the steps. Clean up the brand and category **even if the test fails**.

## Part B — Negative and authorization cases (API)

Write **at least 3**, each asserting the **status and the body**:

- HW5-02 — a required field is missing (pick one: `name`, `price`, `category_id`…)
- HW5-03 — an invalid value (for example a price that isn't a number)
- HW5-04 — a customer (your own `newCustomer`, never a shared demo account) tries to delete a product
- Optional: an unknown product id; delete without a token

## Part C — Layered test (API + UI)

### HW5-05 — A product created through the API is shown to shoppers
| | |
|---|---|
| **Steps** | 1. Create a product through the API (Part A's fixtures). <br> 2. Open its product page in the browser: `/product/<id>`. |
| **Expected result** | The page shows the product's name and price exactly as you created them. |

---

## Rules

- **Your own data, always.** Every test creates the brand, category, product and customer it needs, with unique
  names (`unique()`). Never change or delete data you didn't create — other learners share this Toolshop.
- **Never log in with a wrong password to a shared demo account.** Customer accounts lock after 3 failed logins.
- **No credentials in code.** Import the demo accounts from `tests/session-4/support/env.ts`.
- No hard waits, no missing `await`, no `test.only`. Don't change `playwright.config.ts` or the CI workflow.
- The suite must pass with `--shuffle` and with parallel workers.

## How it's scored

| Criterion | Weight |
|---|---|
| Gate: green in CI, passes `--shuffle` | must pass |
| API coverage (full CRUD, status **and** body asserted) | 35% |
| Negative and auth cases | 25% |
| Isolation and test data (own data, unique, cleaned up) | 25% |
| No secrets in code | 15% |
