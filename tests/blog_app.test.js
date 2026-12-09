
import { test, expect } from '@playwright/test'

const { beforeEach, describe } = test
const login = async (page, username = 'testuser', password = 'password123') => {
  await page.locator('input').nth(0).fill(username)
  await page.locator('input[type="password"]').fill(password)
  await page.getByRole('button', { name: 'login' }).click()
}

const createBlog = async (page, title, author = 'Test Author') => {
  await page.getByRole('button', { name: 'create new blog' }).click()

  await page.getByLabel('title').fill(title)
  await page.getByLabel('author').fill(author)
  await page.getByLabel('url').fill('https://example.com')

  await page.getByRole('button', { name: 'create', exact: true }).click()

  await expect(
    page.locator('.blog').filter({ hasText: title })
  ).toBeVisible()
}

const likeBlog = async (page, title, times) => {
  const blog = page.locator('.blog').filter({ hasText: title })

  await blog.getByRole('button', { name: 'view' }).click()

  for (let i = 1; i <= times; i++) {
    await blog.getByRole('button', { name: 'like' }).click()
    await expect(blog).toContainText(`likes ${i}`)
  }
}

describe('Blog app', () => {
  beforeEach(async ({ page, request }) => {
    // Empty the database
    await request.post('http://localhost:3003/api/testing/reset')

    // Create the first user
    await request.post('http://localhost:3003/api/users', {
      data: {
        username: 'testuser',
        name: 'Test User',
        password: 'password123'
      }
    })

    // Create a second user
    await request.post('http://localhost:3003/api/users', {
      data: {
        username: 'anotheruser',
        name: 'Another User',
        password: 'password123'
      }
    })

    await page.goto('/')
  })

  // Exercise 5.17
  test('Login form is shown', async ({ page }) => {
    await expect(page.getByText('Log in to application')).toBeVisible()
    await expect(page.getByRole('button', { name: 'login' })).toBeVisible()
  })

  // Exercise 5.18
  describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await login(page)

      await expect(page.getByText('Test User logged in')).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await login(page, 'testuser', 'wrongpassword')

      await expect(page.getByText('Log in to application')).toBeVisible()
      await expect(page.getByText(/Login failed|invalid username or password/i)).toBeVisible()
    })
  })

  describe('When logged in', () => {
    beforeEach(async ({ page }) => {
      await login(page)

      await expect(page.getByText('Test User logged in')).toBeVisible()
    })

    // Exercise 5.19
   test('a new blog can be created', async ({ page }) => {
  await createBlog(page, 'Testing with Playwright')

  const blog = page.locator('.blog').filter({
    hasText: 'Testing with Playwright'
  })

  await expect(blog).toBeVisible()
  await expect(blog).toContainText('Test Author')
})
    // Exercise 5.20
    test('a blog can be liked', async ({ page }) => {
      await createBlog(page, 'Testing likes')

      await likeBlog(page, 'Testing likes', 1)

      const blog = page.locator('.blog').filter({
        hasText: 'Testing likes'
      })

      await expect(blog).toContainText('likes 1')
    })

    // Exercise 5.21
    test('the user who created the blog can delete it', async ({ page }) => {
      await createBlog(page, 'Blog to delete')

      const blog = page.locator('.blog').filter({
        hasText: 'Blog to delete'
      })

      await blog.getByRole('button', { name: 'view' }).click()

      // Accept the confirmation dialog
      page.on('dialog', async dialog => {
        await dialog.accept()
      })

      await blog.getByRole('button', { name: 'remove' }).click()

      await expect(blog).toHaveCount(0)
    })

    // Exercise 5.22
    test('only the user who created the blog sees the delete button', async ({ page }) => {
      await createBlog(page, 'User ownership test')

      const blog = page.locator('.blog').filter({
        hasText: 'User ownership test'
      })

      await blog.getByRole('button', { name: 'view' }).click()

      // The creator should see the remove button
      await expect(
        blog.getByRole('button', { name: 'remove' })
      ).toBeVisible()

      // Log out the creator
      await page.getByRole('button', { name: 'logout' }).click()

      // Log in as another user
      await login(page, 'anotheruser', 'password123')

      await expect(page.getByText('Another User logged in')).toBeVisible()

      // Open the same blog
      const anotherUsersBlog = page.locator('.blog').filter({
        hasText: 'User ownership test'
      })

      await anotherUsersBlog.getByRole('button', { name: 'view' }).click()

      // The second user should not see the remove button
      await expect(
        anotherUsersBlog.getByRole('button', { name: 'remove' })
      ).toHaveCount(0)
    })

    // Exercise 5.23
    test('blogs are arranged according to their likes', async ({ page }) => {
      await createBlog(page, 'Blog A')
      await createBlog(page, 'Blog B')
      await createBlog(page, 'Blog C')

      // Blog A: 1 like
      await likeBlog(page, 'Blog A', 1)

      // Blog B: 3 likes
      await likeBlog(page, 'Blog B', 3)

      // Blog C: 2 likes
      await likeBlog(page, 'Blog C', 2)

      // Get the titles in their displayed order
      const blogTitles = await page.locator('.blog').allTextContents()

      const firstBlog = blogTitles.findIndex(text => text.includes('Blog B'))
      const secondBlog = blogTitles.findIndex(text => text.includes('Blog C'))
      const thirdBlog = blogTitles.findIndex(text => text.includes('Blog A'))

      // Most likes first
      expect(firstBlog).toBeLessThan(secondBlog)
      expect(secondBlog).toBeLessThan(thirdBlog)
    })
  })
})
