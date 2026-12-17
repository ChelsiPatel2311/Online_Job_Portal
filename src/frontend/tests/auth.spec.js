import { test, expect } from '@playwright/test';
import { USERS } from './support/users';
import {
  apiLogin,
  loginThroughStaffPortal,
  loginThroughUserForm,
  signInAs,
} from './support/auth';

test.describe('Login', () => {
  test('student signs in from the public login page', async ({ page }) => {
    // Read the display name from the API so the assertion does not depend on
    // whatever name the demo dataset happens to hold.
    const { user: profile } = await apiLogin(page.request, USERS.student);
    await loginThroughUserForm(page, USERS.student);

    await expect(page).toHaveURL(/\/jobseeker-dashboard$/);
    await expect(page.getByRole('heading', { name: 'My Dashboard' })).toBeVisible();
    await expect(page.getByText(`Welcome back, ${profile.fullName}!`)).toBeVisible();
    await expect(page.getByText(`Welcome, ${profile.fullName}`)).toBeVisible();
  });

  test('wrong password is rejected and keeps the user on the login page', async ({ page }) => {
    await page.goto('/login');
    await page.locator('input[name="email"]').fill(USERS.student.email);
    await page.locator('input[name="password"]').fill('WrongPassword@123');
    await page.getByRole('button', { name: 'Login', exact: true }).click();

    await expect(page.getByText('Invalid email or password')).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('empty login form shows required-field errors', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: 'Login', exact: true }).click();

    await expect(page.getByText('This field is required').first()).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('admin signs in from the staff portal with the fixed credentials', async ({ page }) => {
    await loginThroughStaffPortal(page, 'admin');
    await expect(page.getByRole('heading', { name: 'Admin Login' })).toBeVisible();

    await page.getByPlaceholder('Enter admin username').fill(USERS.admin.staffUsername);
    await page.getByPlaceholder('Enter admin password').fill(USERS.admin.password);
    await page.getByRole('button', { name: 'Login as Admin' }).click();

    await expect(page).toHaveURL(/\/admin-dashboard$/);
    await expect(page.getByRole('heading', { name: 'Admin Dashboard' })).toBeVisible();
  });

  test('admin login rejects a wrong username', async ({ page }) => {
    await loginThroughStaffPortal(page, 'admin');

    await page.getByPlaceholder('Enter admin username').fill('not-an-admin');
    await page.getByPlaceholder('Enter admin password').fill(USERS.admin.password);
    await page.getByRole('button', { name: 'Login as Admin' }).click();

    await expect(page.getByText(/Invalid credentials/i)).toBeVisible();
    await expect(page).toHaveURL(/\/staff-login$/);
  });

  test('recruiter signs in from the staff portal', async ({ page }) => {
    await loginThroughStaffPortal(page, 'recruiter');
    await expect(page.getByRole('heading', { name: 'Recruiter Login' })).toBeVisible();

    await page.getByPlaceholder('Enter your registered email').fill(USERS.recruiter.email);
    await page.getByPlaceholder('Enter your password').fill(USERS.recruiter.password);
    await page.getByRole('button', { name: 'Login as Recruiter' }).click();

    await expect(page).toHaveURL(/\/recruiter-dashboard$/);
    await expect(page.getByRole('heading', { name: 'Recruiter Dashboard' })).toBeVisible();
  });

  test('coordinator signs in from the staff portal', async ({ page }) => {
    await loginThroughStaffPortal(page, 'coordinator');
    await expect(page.getByRole('heading', { name: 'Campus Coordinator Login' })).toBeVisible();

    await page.getByPlaceholder('Enter your registered email').fill(USERS.coordinator.email);
    await page.getByPlaceholder('Enter your password').fill(USERS.coordinator.password);
    await page.getByRole('button', { name: 'Login as Campus Coordinator' }).click();

    await expect(page).toHaveURL(/\/coordinator-dashboard$/);
    await expect(page.getByRole('heading', { name: 'Coordinator Dashboard' })).toBeVisible();
  });

  test('a student account is rejected on the recruiter portal', async ({ page }) => {
    await loginThroughStaffPortal(page, 'recruiter');

    await page.getByPlaceholder('Enter your registered email').fill(USERS.student.email);
    await page.getByPlaceholder('Enter your password').fill(USERS.student.password);
    await page.getByRole('button', { name: 'Login as Recruiter' }).click();

    await expect(
      page.getByText(/This account is registered as "student", not "Recruiter"/)
    ).toBeVisible();
    await expect(page).toHaveURL(/\/staff-login$/);
  });
});

test.describe('Session and access control', () => {
  test('anonymous visitor is redirected from a dashboard to the login page', async ({ page }) => {
    await page.goto('/recruiter-dashboard');
    await expect(page).toHaveURL(/\/login$/);
  });

  test('student cannot open the admin dashboard', async ({ page }) => {
    await signInAs(page, USERS.student, '/admin-dashboard');
    await expect(page).toHaveURL('/');
  });

  test('recruiter can log out from the dashboard sidebar', async ({ page }) => {
    await signInAs(page, USERS.recruiter);
    await expect(page.getByRole('heading', { name: 'Recruiter Dashboard' })).toBeVisible();

    await page.locator('aside').getByRole('button', { name: 'Logout' }).click();

    await expect(page).toHaveURL(/\/staff-login$/);
    expect(await page.evaluate(() => localStorage.getItem('token'))).toBeNull();
  });

  test('student can log out from the navbar', async ({ page }) => {
    await signInAs(page, USERS.student);
    await page.locator('.navbar').getByRole('button', { name: 'Logout' }).click();

    await expect(page).toHaveURL('/');
    expect(await page.evaluate(() => localStorage.getItem('token'))).toBeNull();
  });
});
