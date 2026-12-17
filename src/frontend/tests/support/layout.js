import { expect } from '@playwright/test';

/**
 * Regression check for the dashboard footer layout: each dashboard renders a
 * fixed sidebar (240/260px), and the shared footer must start where the sidebar
 * ends — otherwise the sidebar covers the "About JobPortal" column.
 */
export async function expectFooterBesideSidebar(page) {
  const footer = page.locator('footer.footer');
  await footer.scrollIntoViewIfNeeded();

  const asideBox = await page.locator('aside').boundingBox();
  const footerBox = await footer.boundingBox();
  expect(asideBox, 'dashboard sidebar is not rendered').not.toBeNull();
  expect(footerBox, 'dashboard footer is not rendered').not.toBeNull();

  // Footer starts exactly at the sidebar's right edge (allowed 1px rounding).
  expect(
    Math.abs(footerBox.x - (asideBox.x + asideBox.width)),
    `footer x=${footerBox.x} should start at the sidebar edge ${asideBox.x + asideBox.width}`
  ).toBeLessThanOrEqual(1);

  // …and still reaches the right edge of the page.
  const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
  expect(Math.abs(footerBox.x + footerBox.width - clientWidth)).toBeLessThanOrEqual(1);

  // The first column is visible and is the topmost element at its position,
  // i.e. not painted underneath the sidebar.
  const about = footer.getByRole('heading', { name: 'About JobPortal' });
  await expect(about).toBeInViewport();

  const covered = await about.evaluate((heading) => {
    const rect = heading.getBoundingClientRect();
    const topmost = document.elementFromPoint(rect.left + 4, rect.top + rect.height / 2);
    const footerEl = heading.closest('footer');
    return !topmost || !footerEl || !footerEl.contains(topmost);
  });
  expect(covered, '"About JobPortal" is hidden behind the sidebar').toBe(false);

  await expect(footer.locator('.footer-section')).toHaveCount(3);
  await expect(footer).toContainText(/2026 JobPortal\. All rights reserved\./);
}
