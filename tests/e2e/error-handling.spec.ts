import { test, expect } from '@playwright/test'

test.describe('Error Handling', () => {
  test('should show error for invalid credentials', async ({ page }) => {
    await page.goto('/login')
    await page.fill('#email', 'invalid@example.com')
    await page.fill('input[type="password"]', 'wrongpassword')
    await page.click('button[type="submit"]')

    // Should show error message
    await expect(page.locator('text=Login failed')).toBeVisible({ timeout: 5000 })
  })

  test('should handle network errors gracefully', async ({ page }) => {
    // Mock network failure
    await page.route('**/api/**', async (route) => {
      await route.abort()
    })

    await page.goto('/login')
    await page.fill('#email', 'test@example.com')
    await page.fill('input[type="password"]', 'password123')
    await page.click('button[type="submit"]')

    // Should show network error message
    await expect(page.locator('text=Network error')).toBeVisible({ timeout: 5000 })
  })

  test('should handle 401 unauthorized access', async ({ page }) => {
    // Navigate to protected route
    await page.goto('/dashboard/manage-blogs')

    // Clear authorization cookie
    const context = page.context()
    const cookies = await context.cookies()
    const authCookie = cookies.find(c => c.name === 'accessToken')
    if (authCookie) {
      await context.clearCookies()
    }

    // Should redirect to login
    await page.waitForURL('/login', { timeout: 5000 })
  })

  test('should handle 404 errors for invalid routes', async ({ page }) => {
    await page.goto('/this-route-does-not-exist')

    // Should show 404 page
    await expect(page.locator('h1, h2').first()).toContainText('404', { timeout: 5000 })
  })

  test('should handle 500 server errors', async ({ page }) => {
    // Mock server error
    await page.route('**/api/**', async (route) => {
      await route.fulfill({
        status: 500,
        body: JSON.stringify({ message: 'Internal server error' })
      })
    })

    await page.goto('/projects')

    // Should handle error gracefully
    await expect(page.locator('text=Error')).toBeVisible({ timeout: 5000 })
  })
})