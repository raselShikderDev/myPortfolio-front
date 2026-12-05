import { test, expect } from '@playwright/test';
import { BASE_URL } from '@/lib/apiConfig';

// Test basic blogs page functionality
test.describe('Blogs Page', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to blogs page
    await page.goto('http://localhost:3000/blogs');
    // Wait for page to load
    await page.waitForLoadState('networkidle');
  });

  test('page loads successfully', async ({ page }) => {
    // Verify page title
    await expect(page.locator('h2:has-text("All Blogs")')).toBeVisible();

    // Verify API call made
    const responsePromise = page.waitForResponse('**/api/v1/blogs/all');
    await page.waitForTimeout(500); // Wait for fetch to complete
    const response = await responsePromise;
    expect(response.ok()).toBe(true);
    const data = await response.json();
    expect(data.blogs).toBeDefined();
  });

  test('displays error when API fails', async ({ page }) => {
    // Mock failed API response
    await page.route('**/api/v1/blogs/all', route => {
      route.fulfill({ status: 500, body: JSON.stringify({ error: 'Server error' }) });
    });

    await page.goto('http://localhost:3000/blogs');

    // Verify error UI displays
    await expect(page.locator('.bg-red-50')).toBeVisible();
    await expect(page.locator('text=Error loading blogs')).toBeVisible();
  });
});