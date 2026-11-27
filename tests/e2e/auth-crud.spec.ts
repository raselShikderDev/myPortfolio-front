import { test, expect } from '@playwright/test'

test('user can login and see homepage', async ({ page }) => {
  await page.goto('/login')
  await page.fill('#email', 'authenticated@example.com')
  await page.fill('input[type="password"]', 'password123')
  await page.click('button[type="submit"]')
  await page.waitForURL('/', { timeout: 5000 })
})

test('user can create a blog post through dashboard', async ({ page }) => {
  await page.goto('/login')
  await page.fill('#email', 'authenticated@example.com')
  await page.fill('input[type="password"]', 'password123')
  await page.click('button[type="submit"]')
  await page.waitForURL('/', { timeout: 5000 })

  await page.goto('/dashboard/manage-blogs')
  await page.click('button:has-text("Add New Blog")')
  await page.fill('input[placeholder="Blog Title"]', 'Test Blog Post')
  await page.locator('[contenteditable="true"]').first().fill('This is the blog content.')
  await page.fill('input[placeholder="Tags (comma separated)"]', 'test,example')
  await page.click('button:has-text("Add Blog")')
  await expect(page.locator('text=Blog added successfully')).toBeVisible({ timeout: 5000 })
})

test('user can delete a blog post', async ({ page }) => {
  await page.goto('/login')
  await page.fill('#email', 'authenticated@example.com')
  await page.fill('input[type="password"]', 'password123')
  await page.click('button[type="submit"]')
  await page.waitForURL('/', { timeout: 5000 })

  await page.goto('/dashboard/manage-blogs')
  await page.waitForSelector('.overflow-x-auto')

  const firstDeleteButton = page.locator('button:has-text("Delete")').first()
  await firstDeleteButton.click()
  await page.click('button:has-text("Confirm")')
  await expect(page.locator('text=Blog deleted')).toBeVisible({ timeout: 5000 })
})

test('user can update a blog post', async ({ page }) => {
  await page.goto('/login')
  await page.fill('#email', 'authenticated@example.com')
  await page.fill('input[type="password"]', 'password123')
  await page.click('button[type="submit"]')
  await page.waitForURL('/', { timeout: 5000 })

  await page.goto('/dashboard/manage-blogs')
  await page.waitForSelector('.overflow-x-auto')

  const firstBlogTitle = page.locator('a[href^="/blogs/"]').first()
  const blogTitle = await firstBlogTitle.textContent()
  await firstBlogTitle.click()

  await page.fill('input[placeholder="Blog Title"]', `Updated ${blogTitle}`)
  await page.locator('[contenteditable="true"]').first().fill('Updated blog content.')
  await page.click('button:has-text("Update Blog")')
  await expect(page.locator('text=Blog updated')).toBeVisible({ timeout: 5000 })
})

test('user can toggle publish status', async ({ page }) => {
  await page.goto('/login')
  await page.fill('#email', 'authenticated@example.com')
  await page.fill('input[type="password"]', 'password123')
  await page.click('button[type="submit"]')
  await page.waitForURL('/', { timeout: 5000 })

  await page.goto('/dashboard/manage-blogs')
  await page.waitForSelector('.overflow-x-auto')

  const firstPublishButton = page.locator('button:has-text("Publish")').first()
  await firstPublishButton.click()
  await expect(page.locator('text=Published')).toBeVisible()

  const firstUnpublishButton = page.locator('button:has-text("Unpublish")').first()
  await firstUnpublishButton.click()
  await expect(page.locator('text=Unpublished')).toBeVisible()
})