import { expect } from '@playwright/test';

/** Express API origin; the frontend talks to `${API_ORIGIN}/api`. */
export const API_ORIGIN = process.env.E2E_API_URL || 'http://localhost:5000';
export const API_URL = `${API_ORIGIN}/api`;

/**
 * Log in through the REST API and return `{ token, user }`.
 * Throws a readable error when the demo data has not been seeded.
 */
export async function apiLogin(request, user) {
  const response = await request.post(`${API_URL}/auth/login`, {
    data: { email: user.email, password: user.password },
  });
  const body = await response.json().catch(() => ({}));

  expect(
    response.status(),
    `API login failed for ${user.email} (${response.status()}): ${body.message || 'no message'}. ` +
      'Start MongoDB and run `node scripts/seedDemoData.js` in src/backend.'
  ).toBe(200);

  return body.data; // { token, user }
}

export function authHeader(token) {
  return { Authorization: `Bearer ${token}` };
}

/**
 * Put a valid session into localStorage, then open `path`.
 *
 * Seeding happens after the first navigation (not addInitScript) so that a
 * logout inside the test stays logged out when the app navigates again.
 */
export async function signInAs(page, user, path) {
  const { token, user: profile } = await apiLogin(page.request, user);

  await page.goto('/');
  await page.evaluate(
    ([t, u]) => {
      localStorage.setItem('token', t);
      localStorage.setItem('user', JSON.stringify(u));
    },
    [token, profile]
  );

  await page.goto(path || user.dashboard);
  return { token, profile };
}

/** Sign in through the public /login form (job seeker + student accounts). */
export async function loginThroughUserForm(page, user) {
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(user.email);
  await page.locator('input[name="password"]').fill(user.password);
  await page.getByRole('button', { name: 'Login', exact: true }).click();
}

/**
 * Sign in through the staff portal (/staff-login): pick a role in the
 * dropdown, continue, then submit the credentials form.
 */
export async function loginThroughStaffPortal(page, role) {
  await page.goto('/staff-login');
  await page.locator('select').selectOption(role);

  const label = role === 'coordinator' ? 'Campus Coordinator' : role === 'admin' ? 'Admin' : 'Recruiter';
  await page.getByRole('button', { name: `Continue as ${label}` }).click();
}

/**
 * Watch a page for problems that should fail a test: uncaught JS errors and
 * 5xx responses from the API. 4xx responses are ignored on purpose (the app
 * uses 401/403 for logged-out and role-guard flows).
 */
export function watchForProblems(page) {
  const problems = [];

  page.on('pageerror', (error) => {
    problems.push(`Uncaught error: ${error.message}`);
  });

  page.on('response', (response) => {
    const url = response.url();
    if (!url.startsWith(API_URL)) return;
    if (response.status() >= 500) {
      const path = new URL(url).pathname + new URL(url).search;
      problems.push(`HTTP ${response.status()} ${response.request().method()} ${path}`);
    }
  });

  return problems;
}
