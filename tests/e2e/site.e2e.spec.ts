import { expect, test } from '@playwright/test'

/**
 * Smoke tests for the public site. Run `pnpm seed` first so demo content exists.
 */
const PAGES = [
  ['/', /Old pieces/i],
  ['/available-pieces', /Restored vintage furniture/i],
  ['/portfolio', /Before & after/i],
  ['/restoration', /restoration/i],
  ['/trade', /trade/i],
  ['/about', /./],
  ['/request-a-quote', /quote/i],
  ['/contact', /./],
  ['/privacy', /Privacy/i],
] as const

for (const [path, heading] of PAGES) {
  test(`renders ${path} with one h1, title, description and canonical`, async ({ page }) => {
    const res = await page.goto(path)
    expect(res?.status()).toBe(200)
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('h1')).toHaveText(heading)
    await expect(page).toHaveTitle(/.+\|.+|Restoration/)
    const desc = await page.locator('meta[name="description"]').getAttribute('content')
    expect(desc && desc.length).toBeGreaterThan(40)
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
    expect(canonical).toMatch(new RegExp(`${path === '/' ? '/?' : path}$`))
    // Every image needs alt text.
    const missingAlt = await page.locator('img:not([alt])').count()
    expect(missingAlt).toBe(0)
  })
}

test('homepage shows both calls to action and valid JSON-LD', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('link', { name: 'Restore Your Furniture' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Shop Available Pieces' })).toBeVisible()
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents()
  const parsed = blocks.flatMap((b) => {
    const j = JSON.parse(b)
    return Array.isArray(j) ? j : [j]
  })
  const business = parsed.find((j) => j['@type'] === 'LocalBusiness')
  expect(business).toBeTruthy()
  expect(business.address.addressLocality).toBeTruthy()
  expect(business.aggregateRating).toBeUndefined()
  expect(business.review).toBeUndefined()
  expect(parsed.find((j) => j['@type'] === 'WebSite')).toBeTruthy()
})

test('inventory → piece page shows status and an interest CTA', async ({ page }) => {
  await page.goto('/available-pieces')
  const first = page.locator('article h3 a').first()
  await expect(first).toBeVisible()
  await first.click()
  await expect(page).toHaveURL(/\/available-pieces\/.+/)
  await expect(
    page
      .locator('main')
      .getByText(/^(Available|Reserved|Sold)$/)
      .first(),
  ).toBeVisible()
  await expect(page.getByRole('link', { name: /interested|waitlist|similar/i })).toBeVisible()
  await expect(page.locator('nav[aria-label="Breadcrumb"]')).toBeVisible()
  // Images actually load
  const img = page.locator('img').first()
  await expect(img).toBeVisible()
  expect(await img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(
    true,
  )
})

test('sold archive filter shows sold pieces with the "similar" CTA', async ({ page }) => {
  await page.goto('/available-pieces?show=sold')
  await expect(page.getByRole('button', { name: 'Sold archive' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  const card = page.locator('article h3 a').first()
  if ((await card.count()) === 0) test.skip(true, 'No sold pieces seeded')
  await card.click()
  await expect(page.getByText('Interested in something similar?')).toBeVisible()
})

test('portfolio → project page has an accessible before/after slider', async ({ page }) => {
  await page.goto('/portfolio')
  await page.locator('article h2 a').first().click()
  await expect(page).toHaveURL(/\/portfolio\/.+/)
  const slider = page.getByRole('slider')
  await expect(slider).toBeVisible()
  await slider.focus()
  await page.keyboard.press('ArrowRight')
  await expect(slider).toHaveAttribute('aria-valuetext', /51% before/)
  await page.getByRole('button', { name: 'After', exact: true }).click()
  await expect(slider).toHaveValue('0')
  await expect(page.getByRole('link', { name: 'Request a Quote' }).last()).toBeVisible()
})

test('quote form validates required fields, then submits successfully', async ({ page }) => {
  await page.goto('/request-a-quote')
  await page.waitForTimeout(2800) // the form rejects instant (bot-like) submissions
  await page.getByRole('button', { name: 'Send quote request' }).click()
  await expect(page.getByText('Please enter your name.')).toBeVisible()
  await expect(page.getByLabel('Your name')).toHaveAttribute('aria-invalid', 'true')

  await page.getByLabel('Your name').fill('E2E Test')
  await page.getByRole('textbox', { name: 'Email' }).fill(`e2e+${Date.now()}@example.com`)
  await page.getByLabel('What kind of furniture?').selectOption('dresser')
  await page.getByLabel('What would you like done?').fill('Automated test — please ignore.')
  await page.locator('input[type="file"]').setInputFiles({
    name: 'test.png',
    mimeType: 'image/png',
    buffer: Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
      'base64',
    ),
  })
  await page.getByRole('button', { name: 'Send quote request' }).click()
  await expect(page.getByRole('heading', { name: /Thank you/ })).toBeVisible({ timeout: 30_000 })
})

test('mobile navigation opens, links work and Escape closes it', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only')
  await page.goto('/')
  const button = page.getByRole('button', { name: /menu/i })
  await button.click()
  await expect(button).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Escape')
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  await button.click()
  await page.locator('#mobile-menu').getByRole('link', { name: 'Portfolio' }).click()
  await expect(page).toHaveURL(/\/portfolio$/)
})

test('unknown pages return a styled 404', async ({ page }) => {
  const res = await page.goto('/this-does-not-exist')
  expect(res?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'This page has moved on.' })).toBeVisible()
  const piece = await page.goto('/available-pieces/not-a-real-piece')
  expect(piece?.status()).toBe(404)
})

test('robots.txt blocks admin and links the sitemap; sitemap lists pages', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text()
  expect(robots).toMatch(/Disallow: \/admin/)
  expect(robots).toMatch(/Sitemap: .*\/sitemap\.xml/)
  const sitemap = await (await request.get('/sitemap.xml')).text()
  for (const p of ['/available-pieces', '/portfolio', '/restoration', '/trade', '/request-a-quote'])
    expect(sitemap).toContain(p)
  expect(sitemap).not.toContain('example-') // demo content is excluded
})

test('internal links on the homepage are not broken', async ({ page, request }) => {
  await page.goto('/')
  const hrefs = await page
    .locator('a[href^="/"]')
    .evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute('href')!))])
  for (const href of hrefs) {
    const res = await request.get(href)
    expect(res.status(), href).toBeLessThan(400)
  }
})

test('private data is not public', async ({ request }) => {
  expect((await request.get('/api/quote-requests')).status()).toBe(403)
  expect((await request.get('/api/quote-photos')).status()).toBe(403)
  expect((await request.get('/api/users')).status()).toBe(403)
  const admin = await request.get('/admin/login')
  expect(admin.status()).toBe(200)
  expect(admin.headers()['x-robots-tag']).toContain('noindex')
})
