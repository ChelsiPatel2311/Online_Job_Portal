import { test, expect } from '@playwright/test';

test.describe('Public pages', () => {
  test('home page renders the landing content and navigation', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle('Online Job Portal');
    await expect(page.getByText('JobPortal').first()).toBeVisible();
    await expect(page.getByRole('heading', { name: /Find Your Dream Job Today/ })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Login' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Register' })).toBeVisible();
  });

  test('navbar navigates to the About and Contact pages', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('link', { name: 'About Us' }).click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.getByRole('heading', { name: 'About JobPortal', level: 1 })).toBeVisible();

    await page.getByRole('link', { name: 'Contact Us' }).click();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.getByRole('heading', { name: 'Contact Us' })).toBeVisible();
  });

  test('register page shows the account form', async ({ page }) => {
    await page.goto('/register');
    await expect(page.getByRole('heading', { name: 'Create Account' })).toBeVisible();
  });

  test('staff portal requires a role before continuing', async ({ page }) => {
    await page.goto('/staff-login');

    const continueButton = page.getByRole('button', { name: 'Select a Role to Continue' });
    await expect(continueButton).toBeDisabled();

    await page.locator('select').selectOption('coordinator');
    await expect(page.getByRole('button', { name: 'Continue as Campus Coordinator' })).toBeEnabled();

    await page.getByRole('button', { name: 'Continue as Campus Coordinator' }).click();
    await expect(page.getByRole('heading', { name: 'Campus Coordinator Login' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Register as Campus Coordinator' })).toHaveAttribute(
      'href',
      '/staff-register?role=coordinator'
    );
  });

  test('unknown urls fall back to the home page', async ({ page }) => {
    await page.goto('/this-route-does-not-exist');
    await expect(page).toHaveURL('/');
    await expect(page.getByRole('heading', { name: /Find Your Dream Job Today/ })).toBeVisible();
  });

  test('the footer is rendered on public pages', async ({ page }) => {
    await page.goto('/about');

    const footer = page.locator('footer.footer');
    await footer.scrollIntoViewIfNeeded();
    await expect(footer.getByRole('heading', { name: 'About JobPortal' })).toBeVisible();
    await expect(footer.locator('.footer-section')).toHaveCount(3);
  });
});
