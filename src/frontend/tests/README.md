# Playwright E2E tests

End-to-end tests for the Online Job Portal: they drive the real React app and
the real Express API (MongoDB included) — nothing is mocked.

## Prerequisites

1. **MongoDB** running on `mongodb://localhost:27017` (`start-app.cmd` at the
   repo root starts it on Windows).
2. **Demo data seeded** — `src/backend/scripts/seedDemoData.js`. The accounts in
   [`support/users.js`](support/users.js) come from that script.
3. Playwright's Chromium installed once: `npx playwright install chromium`.

`webServer` in `playwright.config.js` starts the backend (`:5000`) and the
frontend (`:3000`) automatically. If they are already running they are reused
(local runs only), so you can keep your dev servers up.

## Run

```bash
cd src/frontend

npm run test:e2e            # headless, list + HTML report
npm run test:e2e:headed     # watch the browser
npm run test:e2e:ui         # Playwright UI mode (pick/debug tests)
npm run test:e2e:report     # open the last HTML report
```

Useful selections:

```bash
npx playwright test tests/auth.spec.js
npx playwright test -g "footer starts beside the sidebar"
npx playwright test --project=chromium --workers=1
```

Failures keep a trace, screenshot and video in `test-results/`; open a trace with
`npx playwright show-trace test-results/<test>/trace.zip`.

## Layout

| File | Covers |
| --- | --- |
| [`auth.spec.js`](auth.spec.js) | Student/recruiter/coordinator/admin logins through both forms, invalid credentials, role mismatch, protected-route redirects, role guard, logout |
| [`dashboards.spec.js`](dashboards.spec.js) | All four dashboards: overview stat cards, every sidebar section renders without a JS error or API 5xx, and the footer/sidebar layout regression (desktop + narrow window) |
| [`jobs.spec.js`](jobs.spec.js) | Job feed, keyword filtering, empty state + Clear Filters, Login-to-Apply vs Apply Now for a signed-in student |
| [`public-pages.spec.js`](public-pages.spec.js) | Home, About, Contact, Register, staff-portal role gate, 404 fallback, public footer |
| [`api.spec.js`](api.spec.js) | Health check, login for every seeded role, 401/403 behaviour, public job feed shape |

Support code lives in [`support/`](support):

- `users.js` — demo credentials, dashboard routes and sidebar widths.
- `auth.js` — API login, session seeding (`signInAs`), staff/public form logins,
  and `watchForProblems()` (fails a test on uncaught errors or API 5xx).
- `layout.js` — `expectFooterBesideSidebar()`, the regression check that the
  dashboard footer is not painted under the fixed sidebar.

## Notes

- Tests read display names from the API instead of hard-coding them, so a
  renamed demo user does not break the suite.
- `jobs.spec.js` creates its own active job through the API (the demo jobs may
  all be expired) and deletes it in `afterAll`, so it never depends on, or
  leaves behind, listings in your database.
- API tests tolerate 4xx responses by design (401/403 are part of the access
  control behaviour under test); only uncaught errors and 5xx failures fail a
  page flow.
- Add new specs under `tests/` — the config picks up everything named
  `*.spec.js`.
