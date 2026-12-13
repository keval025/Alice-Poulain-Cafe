import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const require = createRequire(import.meta.url)
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE })
process.env.VITE_SUPABASE_MENU_TABLE = ''
process.env.VITE_SUPABASE_GALLERY_TABLE = ''
const server = await createServer({ configLoader: 'native', cacheDir: 'node_modules/.vite/cafe-test', server: { host: '127.0.0.1', port: 0 } })
await server.listen()
const origin = server.resolvedUrls.local[0]

try {
  await mkdir('test-results', { recursive: true })
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('response', (response) => {
    if (response.url().startsWith(origin) && response.status() >= 400) errors.push(response.status() + ' ' + response.url())
  })
  await page.goto(origin)
  await page.locator('h1').waitFor()
  await page.evaluate(() => document.fonts.ready)
  assert(await page.evaluate(() => [...document.fonts].every((font) => font.status === 'loaded')), 'Self-hosted fonts loaded')
  for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Horizontal overflow at ' + width + 'px')
  }
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.screenshot({ path: 'test-results/desktop-hero.png' })
  await capturePage(page, 'desktop')
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') })
  const accessibility = await page.evaluate(async () => (await window.axe.run()).violations.map(({ id, nodes }) => ({
    id, targets: nodes.map((node) => node.target.join(' ')),
  })))
  assert.deepEqual(accessibility, [], 'Automated accessibility scan')

  await page.getByRole('button', { name: 'Pastries', exact: true }).click()
  assert.equal(await page.locator('.menu-row').count(), 2)
  await page.getByRole('searchbox').fill('chocolat')
  assert.equal(await page.locator('.menu-row').count(), 1)
  const item = page.getByRole('button', { name: /Pain au Chocolat/ })
  await item.click()
  await page.getByRole('dialog', { name: 'Pain au Chocolat' }).waitFor()
  await page.keyboard.press('Escape')
  assert.equal(await item.evaluate((element) => element === document.activeElement), true)
  await page.getByRole('searchbox').fill('no matching item')
  await page.getByText('No items match your search.').waitFor()
  await page.getByRole('button', { name: 'Show all items' }).click()
  assert.equal(await page.locator('.menu-row').count(), 6)

  await page.getByRole('button', { name: /Enlarge a corner/i }).click()
  const lightbox = page.getByRole('dialog', { name: 'gallery lightbox' })
  await lightbox.getByText('1 / 4').waitFor()
  await page.keyboard.press('ArrowRight')
  await lightbox.getByText('2 / 4').waitFor()
  await lightbox.getByRole('button', { name: 'Previous photograph' }).click()
  await lightbox.getByText('1 / 4').waitFor()
  await page.keyboard.press('Escape')
  await lightbox.waitFor({ state: 'hidden' })

  // Confirm the map only loads after interaction without depending on third-party availability.
  await page.route('https://maps.google.com/**', (route) => route.fulfill({ contentType: 'text/html', body: '<title>Map fixture</title>' }))
  await page.getByRole('button', { name: 'Load Google Map' }).click()
  await page.locator('iframe[title^="Google Maps"]').waitFor()
  assert.match(await page.locator('iframe').getAttribute('src'), /output=embed/)
  assert.deepEqual(errors, [], 'Page runtime and local resource errors')

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' })
  await mobile.goto(origin)
  await mobile.locator('h1').waitFor()
  await mobile.evaluate(() => document.fonts.ready)
  await mobile.screenshot({ path: 'test-results/mobile-hero.png' })
  await capturePage(mobile, 'mobile')
  await mobile.getByRole('button', { name: 'Open navigation' }).click()
  const navigation = mobile.getByRole('dialog', { name: 'navigation' })
  await navigation.getByRole('link', { name: 'Gallery' }).click()
  await navigation.waitFor({ state: 'hidden' })
  await mobile.waitForURL(/#gallery$/)
  await mobile.getByRole('button', { name: /Enlarge a corner/i }).tap()
  const swipeArea = mobile.locator('.lightbox-body')
  await swipeArea.evaluate((element) => {
    for (const [event, clientX] of [['touchstart', 250], ['touchend', 100]]) {
      const touch = new Touch({ identifier: 0, target: element, clientX })
      element.dispatchEvent(new TouchEvent(event, { bubbles: true, changedTouches: [touch] }))
    }
  })
  await swipeArea.getByText('2 / 4').waitFor()
  await mobile.getByRole('button', { name: 'Close gallery lightbox' }).tap()

  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.evaluate(() => localStorage.removeItem('alice-welcome'))
  await page.goto(origin)
  await page.locator('.preloader').waitFor()
  await page.locator('.preloader').waitFor({ state: 'detached' })
  await page.getByRole('button', { name: 'Pause marquee' }).click()
  await page.getByRole('button', { name: 'Play marquee' }).waitFor()
  await page.locator('.moment').nth(1).evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await page.locator('.experience[data-moment="1"]').waitFor()
  await page.reload()
  assert.equal(await page.locator('.preloader').count(), 0)
  console.log('Seven viewport widths, menu, lightbox keyboard and swipe, mobile navigation, map, marquee, preloader, and axe checks passed.')
  await checkSupabase()
} finally {
  await browser.close()
  await server.close()
}

async function capturePage(page, name) {
  await page.locator('img[loading="lazy"]').evaluateAll((images) => Promise.all(images.map((image) => {
    image.loading = 'eager'
    return image.decode()
  })))
  await page.screenshot({ path: 'test-results/' + name + '.png', fullPage: true })
}

async function checkSupabase() {
  process.env.VITE_SUPABASE_URL = 'https://cafe-fixture.supabase.co'
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_fixture'
  process.env.VITE_SUPABASE_MENU_TABLE = 'public_menu'
  process.env.VITE_SUPABASE_GALLERY_TABLE = 'public_gallery'
  process.env.VITE_SUPABASE_IMAGE_BUCKET = 'cafe'
  const fixture = await createServer({ configLoader: 'native', cacheDir: 'node_modules/.vite/cafe-data-test', server: { host: '127.0.0.1', port: 0 } })
  await fixture.listen()

  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' })
    let menuRequests = 0
    await page.route('https://cafe-fixture.supabase.co/rest/v1/**', async (route) => {
      assert.equal(route.request().method(), 'GET')
      assert.equal(route.request().headers().apikey, 'sb_publishable_fixture')
      const path = new URL(route.request().url()).pathname
      if (path.endsWith('/public_gallery')) return route.fulfill({ json: [] })
      if (++menuRequests === 1) return route.fulfill({ status: 403, json: { message: 'Temporary fixture failure' } })
      return route.fulfill({ json: [{
        id: 'fixture', name: 'Test Espresso', category: 'Coffee', description: 'Data fixture',
        price: '4.00', image_path: 'espresso.webp', dietary: [], ingredients: 'Coffee', featured: true,
      }] })
    })
    await page.route('https://cafe-fixture.supabase.co/storage/v1/object/public/cafe/espresso.webp', (route) =>
      route.fulfill({ path: 'public/images/coffee.webp' }))
    await page.goto(fixture.resolvedUrls.local[0])
    await page.getByText('The café menu is temporarily unavailable.').waitFor()
    await page.getByText('Photographs will appear here soon.').waitFor()
    await page.getByRole('button', { name: 'Try again' }).click()
    await page.locator('.menu-row').getByText('Test Espresso').waitFor()
    await page.locator('.favorites').getByText('Test Espresso').waitFor()
    assert.match(await page.locator('.menu-photo img').getAttribute('src'), /storage\/v1\/object\/public\/cafe\/espresso\.webp$/)
    assert.equal(await page.getByText('Sample menu', { exact: false }).count(), 0)
    assert.equal(menuRequests, 2, 'Shared menu results avoid duplicate network calls')
    console.log('Mock Supabase read-only menu, retry, gallery empty state, featured data, and Storage image checks passed.')
  } finally {
    await fixture.close()
  }
}
