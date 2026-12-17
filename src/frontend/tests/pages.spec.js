const { test, expect } = require('@playwright/test');

const pages = [
    { name: 'Home Page', url: 'http://localhost:3000/' },
    { name: 'Login Page', url: 'http://localhost:3000/login' },
    { name: 'Register Page', url: 'http://localhost:3000/register' },
    { name: 'Jobs Page', url: 'http://localhost:3000/jobs' },
    { name: 'Dashboard Page', url: 'http://localhost:3000/dashboard' },
    { name: 'Profile Page', url: 'http://localhost:3000/profile' }
];

for (const pageInfo of pages) {
    test(`${pageInfo.name} loads`, async ({ page }) => {
        const response = await page.goto(pageInfo.url);

        expect(response).not.toBeNull();
        expect(response.status()).toBeLessThan(400);

        await expect(page.locator('body')).toBeVisible();
    });
}