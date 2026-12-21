import { expect, test } from '@playwright/test'
import { login } from '../helpers/login'
import { cleanupTestUser, seedTestUser, testUser } from '../helpers/seedUser'

test.describe('Admin', () => {
  test.skip(({ isMobile }) => isMobile, 'run once, on desktop')
  test.beforeAll(async () => seedTestUser())
  test.afterAll(async () => cleanupTestUser())

  test('login page is available and an admin can sign in and reach the key screens', async ({
    page,
    baseURL,
  }) => {
    await login({ page, user: testUser, serverURL: baseURL })
    await expect(page.getByText('Welcome back')).toBeVisible()
    await page.goto('/admin/collections/pieces/create')
    await expect(page.getByText('Is this piece available, reserved or sold?')).toBeVisible()
    await page.goto('/admin/collections/quote-requests')
    await expect(page.locator('h1', { hasText: /Quote requests/ })).toBeVisible()
    await page.goto('/admin/globals/site-settings')
    await expect(page.getByText('Business name').first()).toBeVisible()
  })
})
