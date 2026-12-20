// @ts-check
import { test, expect } from '@playwright/test';

test.describe('Sanduni Wijenayake — Editorial QA Portfolio E2E Suite', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('renders warm editorial hero, QA profile, and experience history', async ({ page }) => {
    await expect(page).toHaveTitle(/Sanduni Wijenayake — Software Quality Assurance Engineer/);
    await expect(page.locator('#main-heading')).toContainText('calm precision');
    await expect(page.locator('.hero-lead')).toContainText('Sanduni Wijenayake');
    await expect(page.locator('#experience')).toContainText('Carlton Leisure');
    await expect(page.locator('#experience')).toContainText('One Data Software Solutions');
  });

  test('filters 5 key engineering projects and opens QA verification sheet', async ({ page }) => {
    const rows = page.locator('#projects-grid .project-row');
    await expect(rows).toHaveCount(5);

    await page.getByRole('button', { name: 'IoT' }).click();
    await expect(page.locator('#projects-grid .project-row:not([hidden])')).toHaveCount(1);

    await page.getByRole('button', { name: /All \(5\)/ }).click();
    await page.locator('[data-project="library-angular"]').click();
    await expect(page.locator('#project-dialog')).toBeVisible();
    await expect(page.locator('#project-dialog-title')).toHaveText('Library Book Ordering System');
  });

  test('toggles reading theme cleanly from default dark mode', async ({ page }) => {
    const meta = page.locator('meta[name="color-scheme"]');
    await expect(meta).toHaveAttribute('content', 'dark');
    await page.locator('#theme-toggle').click();
    await expect(meta).toHaveAttribute('content', 'light');
  });
});
