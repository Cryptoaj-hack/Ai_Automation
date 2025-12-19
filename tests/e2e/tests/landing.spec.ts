import { test, expect } from '@playwright/test';

test('landing page loads', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Ad Agency SaaS/);
});

test('navigation to pricing page', async ({ page }) => {
  await page.goto('/');
  await page.click('text=Pricing');
  await expect(page).toHaveURL(/.*pricing/);
});

test('navigation to login page', async ({ page }) => {
  await page.goto('/');
  await page.click('text=Login');
  await expect(page).toHaveURL(/.*login/);
});
