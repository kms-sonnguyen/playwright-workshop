# Session 3 homework — page objects and a data-driven test

> **Draft placeholder.** Scope and weights follow the Session 3 slides and may still change.
> The final version will add concrete scenarios, like the Session 1 and 2 briefs.

**Due:** 48 hours before Session 4
**Submit:** a pull request from branch `hw/s3` (see the course README)
**Time:** about 2–3 hours

Before you submit, run `npm run selfcheck`.

---

## The task

1. **Refactor your Session 1 and Session 2 homework tests to use page objects.**
   - Put page objects in `pages/`. Reuse and extend the `LoginPage` and `ProductPage` you built in class.
   - Locators are defined once, in the page object. Methods are named after what the user does.
   - Assertions stay in the tests.
   - No copy-pasted login or setup steps left in the tests.
2. **Add one data-driven test with at least 3 data rows** in `tests/session-3/homework/`.
   - Choose a feature you have **not** used in class (not register validation, not login errors).
   - Keep the data in a JSON file next to the test. Every generated test has a unique name that includes the data.
3. **Make the suite isolated.** Every test sets up what it needs itself.

## Rules

- The suite must pass with `--shuffle` and with the default number of workers:
  ```bash
  npx playwright test --project=chromium --shuffle
  npx playwright test --project=chromium --repeat-each=5
  ```
- The CI run on your pull request must be green.
- No hard waits, no `test.only`, and no changes to retries or timeouts in `playwright.config.ts`.
- Keep every assertion from your earlier homework. A refactor changes the structure, not what is checked.

## Scoring (proposal)

| Criterion | Weight |
|---|---|
| Green in CI, passes `--shuffle` | Gate |
| Structure (page objects) | 35% |
| Isolation | 25% |
| Data-driven test | 20% |
| Assertions still meaningful | 20% |

Feedback arrives as a comment on your pull request within 24 hours of the deadline.
