import { test, expect } from '@playwright/test';
import { USERS } from './support/users';
import { signInAs, watchForProblems } from './support/auth';
import { expectFooterBesideSidebar } from './support/layout';

const DASHBOARD_ROLES = ['admin', 'recruiter', 'coordinator', 'student'];

/** Overview stat-card labels rendered by each dashboard. */
const OVERVIEW_CARDS = {
  admin: ['Total Users', 'Total Jobs', 'Applications', 'Recruiters', 'Students', 'Job Seekers'],
  recruiter: ['Posted Jobs', 'Total Applications', 'Active Jobs', 'Pending Review'],
  coordinator: [
    'Total Drives',
    'Upcoming Drives',
    'Ongoing Drives',
    'Completed Drives',
    'Total Students',
    'Pending Requests',
  ],
  student: [],
};

/**
 * Click every section in the sidebar once and make sure the main area actually
 * re-renders. Some students' sections open a different route (Browse Jobs), so
 * the dashboard is reopened whenever the sidebar disappears.
 */
async function visitEverySection(page, user) {
  const buttons = page.locator('aside nav button');
  const total = await buttons.count();
  expect(total, 'the sidebar has no sections to test').toBeGreaterThan(3);

  const main = page.locator('main');

  for (let index = 1; index < total; index += 1) {
    if ((await page.locator('aside').count()) === 0) {
      await page.goto(user.dashboard);
      await expect(page.getByRole('heading', { name: user.heading })).toBeVisible();
    }

    const button = page.locator('aside nav button').nth(index);
    const label = (await button.innerText()).replace(/\s+/g, ' ').trim();
    if (/logout/i.test(label)) continue;

    const before = await main.innerText();
    await button.click();

    await expect
      .poll(async () => (await main.innerText()) !== before, {
        timeout: 20_000,
        message: `section "${label}" did not render`,
      })
      .toBe(true);

    await expect(main).toContainText(/\S/);
  }
}

for (const role of DASHBOARD_ROLES) {
  const user = USERS[role];

  test.describe(`${user.role} dashboard`, () => {
    test('shows the signed-in user and the dashboard sidebar', async ({ page }) => {
      const { profile } = await signInAs(page, user);
      await expect(page.getByRole('heading', { name: user.heading })).toBeVisible();

      const problems = watchForProblems(page);
      await page.waitForLoadState('networkidle').catch(() => {});

      await expect(page.getByText(`Welcome back, ${profile.fullName}!`)).toBeVisible();
      await expect(page.locator('aside')).toBeVisible();
      await expect(page.locator('aside').getByRole('button', { name: 'Logout' })).toBeVisible();

      for (const label of OVERVIEW_CARDS[role]) {
        await expect(page.getByText(label, { exact: true })).toBeVisible();
      }

      expect(problems, `Browser/API problems:\n${problems.join('\n')}`).toEqual([]);
    });

    test('footer starts beside the sidebar instead of underneath it', async ({ page }) => {
      await signInAs(page, user);
      await expect(page.getByRole('heading', { name: user.heading })).toBeVisible();

      await expectFooterBesideSidebar(page);
    });

    test('every sidebar section renders without crashing', async ({ page }) => {
      await signInAs(page, user);
      await expect(page.getByRole('heading', { name: user.heading })).toBeVisible();

      const problems = watchForProblems(page);
      await visitEverySection(page, user);

      expect(problems, `Browser/API problems:\n${problems.join('\n')}`).toEqual([]);
    });
  });
}

test.describe('admin dashboard at a narrower window', () => {
  test('footer keeps its offset beside the fixed sidebar', async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 800 });

    await signInAs(page, USERS.admin);
    await expect(page.getByRole('heading', { name: 'Admin Dashboard' })).toBeVisible();

    await expectFooterBesideSidebar(page);
  });
});
