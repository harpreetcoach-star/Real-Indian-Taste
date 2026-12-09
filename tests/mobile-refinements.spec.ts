import { expect, test } from '@playwright/test'
import { directions, mapEmbed } from '../lib/restaurant'

test.describe('mobile browser layout', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })

  test('scrolls photographs natively, updates progress, and keeps keyboard access', async ({ page, browserName }) => {
    await page.goto('/menu')
    const nav = page.getByRole('navigation', { name: 'Photographic menu categories' })
    const progress = page.locator('.menu-photo-progress')
    await expect(nav.locator('a img')).toHaveCount(11)
    await expect(page.getByRole('button', { name: /scroll category photos/i })).toHaveCount(0)
    await expect(progress).toBeVisible()
    await expect(progress).toHaveCSS('height', '3px')
    const initial = await progress.evaluate(element => getComputedStyle(element, '::before').left)
    const bounds = (await nav.boundingBox())!
    if (browserName === 'chromium') {
      const session = await page.context().newCDPSession(page)
      const y = Math.round(bounds.y + bounds.height / 2)
      const x = Math.round(bounds.x + bounds.width - 35)
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
      for (const delta of [25, 75, 135, 200, 255]) {
        await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - delta, y }] })
      }
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      await session.detach()
    } else await nav.evaluate(row => row.scrollBy({ left: 250 }))
    await expect.poll(() => nav.evaluate(row => row.scrollLeft)).toBeGreaterThan(30)
    await expect.poll(() => progress.evaluate(element => getComputedStyle(element, '::before').left)).not.toBe(initial)
    await expect(nav.getByRole('link', { name: 'Thalis & Deals' })).toHaveAttribute('aria-current', 'location')
    const drinks = nav.getByRole('link', { name: 'Drinks' })
    await drinks.focus()
    await drinks.press('Enter')
    await expect(drinks).toHaveAttribute('aria-current', 'location')
    await expect(drinks).toBeInViewport({ ratio: .98 })
    await expect(page.locator('#drinks-heading')).toBeInViewport()
    await expect(page.locator('.menu-photo-bar')).toHaveAttribute('data-compact', 'true')
    await page.getByRole('searchbox').fill('cashew cream gravy')
    await expect(nav.getByRole('link')).toHaveCount(1)
    await expect(progress).toBeHidden()
  })

  test('keeps a selected heading below the header and photographs', async ({ page }) => {
    await page.goto('/menu')
    const nav = page.getByRole('navigation', { name: 'Photographic menu categories' })
    const bar = page.locator('.menu-photo-bar')
    const originalHeight = await page.locator('body').evaluate(body => body.scrollHeight)
    for (const [name, id] of [['Street Food', 'street-food'], ['Vegetarian', 'vegetarian'], ['Chicken', 'chicken']]) {
      const link = nav.getByRole('link', { name, exact: true })
      await link.tap()
      await expect(link).toHaveAttribute('aria-current', 'location')
      await expect(bar).toHaveAttribute('data-compact', 'true')
      const header = (await page.locator('.site-header').boundingBox())!
      const photoBar = (await bar.boundingBox())!
      const heading = (await page.locator('#' + id + '-heading').boundingBox())!
      expect(photoBar.y).toBeCloseTo(header.y + header.height)
      expect(photoBar.height).toBe(92)
      expect(await nav.evaluate(row => row.scrollHeight)).toBe(await nav.evaluate(row => row.clientHeight))
      expect(heading.y).toBeGreaterThanOrEqual(photoBar.y + photoBar.height)
      expect(heading.y - photoBar.y - photoBar.height).toBeLessThan(45)
      expect(await page.locator('body').evaluate(body => body.scrollHeight)).toBe(originalHeight)
    }
  })

  test('consolidates contact details and loads the map only on demand', async ({ page }) => {
    await page.route(mapEmbed, route => route.fulfill({ body: 'Map fixture' }))
    await page.goto('/contact')
    const contact = page.getByRole('region', { name: 'Find us in Hamilton.' })
    const footer = page.locator('footer')
    const map = page.getByTitle('Map of Real Indian Taste in Hamilton')
    await expect(contact.getByText('44 Avalon Drive, Hamilton, New Zealand')).toHaveCount(1)
    await expect(contact.getByRole('link', { name: 'Get Directions' })).toHaveAttribute('href', directions)
    await expect(contact.getByRole('link', { name: 'Call 07 847 1234' })).toHaveAttribute('href', 'tel:+6478471234')
    await expect(contact.getByRole('link', { name: 'Email us' })).toHaveAttribute('href', /^mailto:/)
    await expect(contact.getByRole('link', { name: 'Catering enquiries' })).toHaveAttribute('href', '/catering')
    await expect(page.locator('.order-call')).toBeHidden()
    await expect(footer).not.toContainText(/44 Avalon Drive|07 847 1234|10:00 am|gmail\.com/)
    await expect(footer.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/contact')
    await expect(footer.getByRole('link', { name: 'Universal Stack' })).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    expect((await footer.boundingBox())!.height).toBeLessThan(285)
    await expect(map).toHaveCount(0)
    const request = page.waitForRequest(mapEmbed)
    await contact.getByRole('button', { name: 'Show Map' }).tap()
    await request
    await expect(map).toBeVisible()
    await expect(contact.getByRole('button', { name: 'Hide Map' })).toHaveAttribute('aria-expanded', 'true')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
    await contact.getByRole('button', { name: 'Hide Map' }).tap()
    await expect(map).toHaveCount(0)
  })
})

test('tablet category row accepts native horizontal wheel input', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 860 })
  await page.goto('/menu')
  const nav = page.getByRole('navigation', { name: 'Photographic menu categories' })
  const bounds = (await nav.boundingBox())!
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)
  await page.mouse.wheel(150, 0)
  await expect.poll(() => nav.evaluate(row => row.scrollLeft)).toBeGreaterThan(30)
  await expect(nav.getByRole('link', { name: 'Thalis & Deals' })).toHaveAttribute('aria-current', 'location')
})
