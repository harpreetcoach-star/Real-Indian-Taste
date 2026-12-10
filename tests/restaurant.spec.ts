import { expect, test } from '@playwright/test'
import { isOpen } from '../lib/restaurant'
import { menuSections, money } from '../lib/menu-data'
import { menuCategories } from '../lib/menu-categories'

const primaryCategories = /^(Desktop menu categories|Photographic menu categories)$/

test('uses Auckland summer and winter opening boundaries', () => {
  for (const [before, open, last, close] of [
    ['2026-12-08T20:59:59Z', '2026-12-08T21:00:00Z', '2026-12-09T07:29:59Z', '2026-12-09T07:30:00Z'],
    ['2026-06-08T21:59:59Z', '2026-06-08T22:00:00Z', '2026-06-09T08:29:59Z', '2026-06-09T08:30:00Z'],
  ]) {
    expect(isOpen(new Date(before))).toBe(false)
    expect(isOpen(new Date(open))).toBe(true)
    expect(isOpen(new Date(last))).toBe(true)
    expect(isOpen(new Date(close))).toBe(false)
  }
})

test('shows supplied prices, variants and the combo conditions', async ({ page }) => {
  await page.goto('/menu')
  await expect(page.locator('.menu-row')).toHaveCount(96)
  const ids = menuSections.flatMap(section => section.items.map(item => item.id))
  expect(new Set(ids).size).toBe(96)
  const rows = await page.locator('.menu-row').evaluateAll(elements => Object.fromEntries(elements.map(row => [row.id, row.textContent])))
  for (const item of menuSections.flatMap(section => section.items)) {
    expect(item.description).toBeTruthy()
    expect(rows[item.id]).toContain(item.description)
    for (const variant of item.variants ?? [item]) expect(rows[item.id]).toContain(money(variant.cents))
  }
  await expect(page.locator('#butter-chicken')).toContainText('$19.99')
  await expect(page.locator('#vegetable-samosa-1-pc')).toContainText('Takeaway$2.50')
  await expect(page.locator('#vegetable-samosa-1-pc')).toContainText('Dine-in$3.00')
  await expect(page.locator('#punjabi-thali')).toContainText('$15.99')
  await expect(page.locator('#two-curry-combo')).toContainText('$41.99')
  await expect(page.locator('#three-curry-combo')).toContainText('$61.99')
  await expect(page.locator('#three-curry-combo')).toContainText('one vegetarian and two non-vegetarian')
  await expect(page.getByText('No lamb in combo deals.')).toBeVisible()
})

test('searches and combines dietary filters with the query', async ({ page }) => {
  await page.goto('/menu#category=breads')
  const nav = page.getByRole('navigation', { name: primaryCategories })
  await expect(nav.getByRole('link', { name: 'Breads', exact: true })).toHaveAttribute('aria-current', 'location')
  const input = page.getByRole('searchbox')
  await input.fill('BuTter Chicken')
  await expect(page.getByRole('status')).toHaveText('1 matching item')
  await page.getByRole('button', { name: 'Vegetarian', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('No dishes match')
  await page.getByRole('button', { name: 'Non-Vegetarian', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Butter Chicken', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(input).toBeEmpty()
  await expect(nav.getByRole('link', { name: 'Breads', exact: true })).toHaveAttribute('aria-current', 'location')
  await page.getByRole('link', { name: 'Show All Categories', exact: true }).filter({ visible: true }).last().click()
  await page.getByRole('button', { name: 'Vegetarian', exact: true }).click()
  await expect(page.locator('#egg-burji-2-eggs')).toHaveCount(0)
  await expect(page.locator('#palak-paneer')).toBeVisible()
  await input.fill('cashew cream gravy')
  await expect(page.getByRole('status')).toHaveText('1 matching item')
  await expect(page.locator('#vegetable-korma')).toBeVisible()
  await expect(nav.getByRole('link')).toHaveCount(1)
  await page.getByRole('button', { name: 'Clear search', exact: true }).click()
  await expect(input).toBeFocused()
  await expect(input).toBeEmpty()
  await expect(page.getByRole('button', { name: 'Vegetarian', exact: true })).toHaveAttribute('aria-pressed', 'true')
})

test('fresh menu opens at Thalis and a homepage Lamb tile opens the focused category', async ({ page }) => {
  await page.goto('/menu')
  const tiles = page.getByRole('navigation', { name: primaryCategories })
  await expect(tiles.getByRole('link', { name: 'Thalis & Deals', exact: true })).toHaveAttribute('aria-current', 'location')
  await expect(tiles.getByRole('link', { name: 'Drinks', exact: true })).not.toHaveAttribute('aria-current')
  await expect.poll(() => tiles.evaluate(element => element.scrollLeft)).toBe(0)
  await expect(page.getByRole('button', { name: 'All dishes' })).toHaveAttribute('aria-pressed', 'true')
  await page.goto('/')
  await page.getByRole('link', { name: 'Lamb', exact: true }).click()
  await expect(page).toHaveURL(/\/menu#category=lamb$/)
  await expect(tiles.getByRole('link', { name: 'Lamb', exact: true })).toHaveAttribute('aria-current', 'location')
  await expect(page.locator('.menu-row')).toHaveCount(9)
})

test('homepage links open a focused category and focused categories remain selectable', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Tandoori Breads', exact: true }).click()
  await expect(page).toHaveURL(/\/menu#category=breads$/)
  const nav = page.getByRole('navigation', { name: primaryCategories })
  await expect(nav.getByRole('link', { name: 'Breads', exact: true })).toHaveAttribute('aria-current', 'location')
  for (const category of menuCategories) {
    const link = nav.getByRole('link', { name: category.name, exact: true })
    await link.click()
    await expect(link).toHaveAttribute('aria-current', 'location')
    const items = menuSections.filter(section => category.sections.includes(section.id)).flatMap(section => section.items)
    await expect(page.locator('.menu-row')).toHaveCount(items.length)
    expect((await page.locator('.menu-row').evaluateAll(rows => rows.map(row => row.id))).sort()).toEqual(items.map(item => item.id).sort())
  }
  await page.goBack()
  await expect(nav.getByRole('link', { name: 'Desserts' })).toHaveAttribute('aria-current', 'location')
})

test('sticky scrollspy highlights every section in all-category view', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/menu')
  const tiles = page.getByRole('navigation', { name: 'Photographic menu categories' })
  const bar = page.locator('.menu-photo-bar')
  await expect(bar).toHaveAttribute('data-compact', 'false')
  await expect(tiles.locator('img').first()).toHaveCSS('width', '68px')
  await expect(page.locator('.menu-sidebar')).toBeHidden()
  await tiles.getByRole('link', { name: 'Street Food', exact: true }).click()
  await expect(tiles.getByRole('link', { name: 'Street Food', exact: true })).toHaveAttribute('aria-current', 'location')
  await expect(bar).toHaveAttribute('data-compact', 'true')
  await expect(tiles.locator('img').first()).toHaveCSS('width', '40px')
  await expect(page.locator('.menu-row')).toHaveCount(96)
  for (const { id, name } of menuCategories) {
    await page.locator('section#' + id).evaluate(section => {
      section.scrollIntoView({ block: 'start' })
      if (section.id === 'combos') window.scrollBy(0, 70)
    })
    const active = tiles.getByRole('link', { name, exact: true })
    await expect(active).toHaveAttribute('aria-current', 'location')
    await expect(active).toBeInViewport({ ratio: .98 })
  }
  const header = await page.locator('.site-header').boundingBox()
  const sticky = await bar.boundingBox()
  expect(sticky?.y).toBeCloseTo((header?.y ?? 0) + (header?.height ?? 0))
})

for (const viewport of [{ width: 1280, height: 768 }, { width: 1440, height: 900 }]) {
  test('desktop photographic sidebar tracks sections and stops before the footer at ' + viewport.height + 'px', async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.goto('/menu')
    const sidebar = page.getByRole('complementary', { name: 'Explore menu' })
    const nav = sidebar.getByRole('navigation', { name: 'Desktop menu categories' })
    await expect(sidebar).toBeVisible()
    await expect(page.locator('.menu-photo-bar')).toBeHidden()
    await expect(nav.getByRole('link')).toHaveCount(11)
    await expect(nav.locator('a img')).toHaveCount(11)
    await expect(nav.getByRole('link', { name: 'Thalis & Deals', exact: true })).toHaveAttribute('aria-current', 'location')
    const call = page.getByRole('link', { name: 'Call to Order', exact: true })
    await expect(call).toHaveCount(1)
    await expect(call).toHaveAttribute('href', 'tel:+6478471234')

    await nav.getByRole('link', { name: 'Street Food', exact: true }).click()
    await expect(nav.getByRole('link', { name: 'Street Food', exact: true })).toHaveAttribute('aria-current', 'location')
    const offset = await page.locator('.site-header').evaluate(header => header.getBoundingClientRect().bottom + 12)
    expect((await sidebar.boundingBox())?.y).toBeCloseTo(offset)

    for (const { id, name } of menuCategories) {
      const current = nav.getByRole('link', { name, exact: true })
      if (id === 'sweets' || id === 'drinks') await current.click()
      else await page.locator('section#' + id).evaluate(section => section.scrollIntoView({ block: 'start' }))
      await expect(current).toHaveAttribute('aria-current', 'location')
      await expect.poll(() => current.evaluate(link => {
        const item = link.getBoundingClientRect()
        const list = link.closest('nav')!.getBoundingClientRect()
        return item.top >= list.top - 1 && item.bottom <= list.bottom + 1
      })).toBe(true)
    }

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    const footerTop = await page.locator('.footer').evaluate(footer => footer.getBoundingClientRect().top)
    const sidebarBottom = await sidebar.evaluate(aside => aside.getBoundingClientRect().bottom)
    expect(sidebarBottom).toBeLessThan(footerTop)
  })
}

test('exposes telephone links and keyboard-operable mobile navigation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.getByRole('region', { name: /Real flavours/ }).getByRole('link', { name: 'Call to Order' }))
    .toHaveAttribute('href', 'tel:+6478471234')
  await expect(page.getByRole('region', { name: 'Great Food. Even Better Value.' }).getByRole('link', { name: 'Call to Order' }))
    .toHaveCount(0)
  const navToggle = page.getByRole('button', { name: 'Open navigation' })
  await navToggle.focus()
  await page.keyboard.press('Enter')
  const drawer = page.getByRole('dialog')
  await expect(drawer).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(drawer).toBeHidden()
  await expect(navToggle).toBeFocused()
  await navToggle.click()
  await drawer.getByRole('link', { name: 'Contact' }).click()
  await expect(page).toHaveURL(/\/contact$/)
  await expect(page.getByText(/Open now|Closed/, { exact: true })).toBeVisible()
  expect(await page.locator('a[href^="tel:"]').evaluateAll(links => links.map(link => link.getAttribute('href'))))
    .toEqual(expect.arrayContaining(['tel:+6478471234']))
  await expect(page.locator('.order-call')).toHaveAttribute('href', 'tel:+6478471234')
})

test('carousel respects reduced motion and exposes manual controls', async ({ page }) => {
  await page.goto('/')
  const region = page.getByRole('region', { name: 'Restaurant Top Picks' })
  await expect(region.getByRole('button', { name: 'Play carousel' })).toBeDisabled()
  const track = region.locator('.pick-track')
  const start = await track.evaluate(element => element.scrollLeft)
  await region.getByRole('button', { name: 'Next dishes' }).click()
  await expect.poll(() => track.evaluate(element => element.scrollLeft)).toBeGreaterThan(start)
  await region.getByRole('button', { name: 'Previous dishes' }).click()
  await expect.poll(async () => Math.abs(await track.evaluate(element => element.scrollLeft) - start)).toBeLessThanOrEqual(1)
  await expect(region.getByRole('link', { name: /Butter Chicken/ })).toHaveAttribute('href', '/menu#butter-chicken')
  const samosa = region.getByRole('link', { name: /Vegetable Samosa/ })
  await expect(samosa).toHaveAttribute('href', '/menu#vegetable-samosa-1-pc')
  await expect(samosa.getByText('No. 1 Pick')).toBeVisible()
  await expect(samosa).toContainText('$2.50')
  await expect(samosa).toContainText('Takeaway')
  const channaSamosa = region.getByRole('link', { name: /^Channa Samosa/ })
  await expect(channaSamosa).toHaveAttribute('href', '/menu#channa-samosa-plate')
  await expect(channaSamosa).toContainText('$10.99')
  const channaBhatura = region.getByRole('link', { name: /^Channa Bhatura/ })
  await expect(channaBhatura).toHaveAttribute('href', '/menu#channa-bhatura-puri-plate')
  await expect(channaBhatura).toContainText('$12.99')
  await expect(channaBhatura.locator('img')).toHaveAttribute('src', /menu-channa-bhature\.webp/)
})

test('mobile carousel preserves its position across both loop seams', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const track = page.locator('.pick-track')
  await track.scrollIntoViewIfNeeded()
  await expect.poll(() => track.evaluate(row => row.scrollLeft)).toBeGreaterThan(0)
  const width = await track.evaluate(row => row.children[1].getBoundingClientRect().left - row.children[0].getBoundingClientRect().left)
  const bounds = (await track.boundingBox())!
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)
  for (const [start, movement, destination] of [[width * 2 - 25, 100, width + 75], [width + 25, -100, width * 2 - 75]]) {
    await track.evaluate((row, left) => { row.scrollLeft = left }, start)
    await page.mouse.wheel(movement, 0)
    await expect.poll(async () => Math.abs(await track.evaluate(row => row.scrollLeft) - destination)).toBeLessThan(2)
  }
})

test('mobile Call to Order pulses when motion is enabled', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const call = page.locator('.order-call')
  await expect(call).toHaveCSS('animation-name', 'mobile-order-signal')
  await expect(call).toHaveAttribute('href', 'tel:+6478471234')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(call).toHaveCSS('animation-name', 'none')
})

test('carousel advances and pauses when a control receives focus', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const track = page.locator('.pick-track')
  const start = await track.evaluate(element => element.scrollLeft)
  await expect.poll(() => track.evaluate(element => element.scrollLeft)).toBeGreaterThan(start + 4)
  const pause = page.getByRole('button', { name: 'Pause carousel' })
  await pause.focus()
  const paused = await track.evaluate(element => element.scrollLeft)
  await expect.poll(() => track.evaluate(element => element.scrollLeft)).toBe(paused)
  await pause.press('Enter')
  await expect(page.getByRole('button', { name: 'Play carousel' })).toBeEnabled()
})

for (const width of [320, 375, 390, 430, 768, 820, 1024, 1280, 1440, 1920]) {
  test('home and menu fit a ' + width + 'px viewport', async ({ page }) => {
    await page.setViewportSize({ width, height: 860 })
    for (const path of ['/', '/menu']) {
      await page.goto(path)
      await expect(page.locator('h1')).toBeVisible()
      const dimensions = await page.evaluate(() => ({
        page: document.documentElement.scrollWidth,
        viewport: document.documentElement.clientWidth,
      }))
      expect(dimensions.page).toBe(dimensions.viewport)
      const order = page.locator('.order-call')
      await expect(order).toHaveCount(1)
      await expect(order).toBeInViewport({ ratio: 1 })
      await expect(order).toHaveCSS('position', 'fixed')
      await expect(order).toHaveCSS('right', '12px')
      await expect(order).toHaveCSS('bottom', '12px')
      await expect(order).toHaveCSS('animation-name', 'none')
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
      await expect(order).toBeHidden()
    }
  })
}

test('staging stays noindex and demo routes return 404', async ({ request }) => {
  const home = await request.get('/')
  expect(home.headers()['x-robots-tag']).toBe('noindex, nofollow')
  expect(await home.text()).toContain('https://www.realindiantaste.nz')
  for (const route of ['/cart', '/bag', '/checkout', '/payment', '/orders', '/account', '/loyalty', '/admin', '/dashboard', '/kitchen']) {
    expect((await request.get(route)).status()).toBe(404)
  }
  expect((await request.get('/sitemap.xml')).ok()).toBe(true)
  expect((await request.get('/robots.txt')).ok()).toBe(true)
})

test('local landing pages are linked from the footer and sitemap', async ({ page, request }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  const sitemap = await request.get('/sitemap.xml')
  const xml = await sitemap.text()

  for (const [name, path, heading] of [
    ['Indian takeaway', '/takeaway', 'Indian takeaway in Hamilton'],
    ['Indian sweets', '/indian-sweets', 'Indian sweets in Hamilton'],
  ]) {
    await page.goto('/')
    const footer = page.getByRole('navigation', { name: 'Footer navigation' })
    await footer.getByRole('link', { name, exact: true }).click()
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible()
    await expect(page).toHaveURL(path)
    await page.reload()
    const canonical = 'https://www.realindiantaste.nz' + path
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', canonical)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Hamilton|Nawton/)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow')
    await expect(page.locator('.landing').getByRole('link', { name: 'Call 07 847 1234' })).toHaveAttribute('href', 'tel:+6478471234')
    expect(await page.evaluate(() => document.documentElement.scrollWidth === document.documentElement.clientWidth)).toBe(true)
    expect(xml).toContain(canonical)
  }
})

