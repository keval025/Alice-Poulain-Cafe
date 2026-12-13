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
  const hero = page.locator('#home')
  await page.getByRole('heading', { name: 'A Little Taste of Somewhere Lovely.' }).waitFor()
  assert.equal(await hero.evaluate((element) => element.getAnimations({ subtree: true }).length), 0, 'Reduced motion skips the hero entrance')
  await checkHeroImage(page, '/images/hero.webp')
  const heroBounds = await hero.boundingBox()
  assert(Math.abs(heroBounds.y + heroBounds.height - 900) < 2, 'Masthead and hero fill the desktop viewport')
  for (const width of [320, 375, 390, 630, 631, 768, 920, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Horizontal overflow at ' + width + 'px')
  }
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.screenshot({ path: 'test-results/desktop-hero.png' })
  await capturePage(page, 'desktop')
  await checkAccessibility(page, 'desktop')

  await page.getByRole('button', { name: 'Pastries', exact: true }).click()
  assert.equal(await page.locator('.menu-row').count(), 2)
  await page.getByRole('searchbox').fill('chocolat')
  assert.equal(await page.locator('.menu-row').count(), 1)
  const item = page.getByRole('button', { name: /Pain au Chocolat/ })
  await item.click()
  await page.getByRole('dialog', { name: 'Pain au Chocolat' }).waitFor()
  await page.keyboard.press('Escape')
  assert.equal(await item.evaluate((element) => element === document.activeElement), true)
  const search = page.getByRole('searchbox', { name: 'Search the menu', exact: true })
  await page.getByRole('button', { name: 'Clear menu search' }).click()
  assert.equal(await search.inputValue(), '')
  assert.equal(await search.evaluate((element) => element === document.activeElement), true)
  await search.fill('no matching item')
  await page.getByText('No items match your search.').waitFor()
  await page.getByRole('button', { name: 'Show all items' }).click()
  assert.equal(await page.locator('.menu-row').count(), 6)
  assert.equal(await search.evaluate((element) => element === document.activeElement), true)

  const featured = page.locator('.favorite').getByText('Café Crème', { exact: true })
  await featured.click()
  await page.getByRole('dialog', { name: 'Café Crème' }).waitFor()
  await page.keyboard.press('Escape')
  assert(await featured.evaluate((element) => element.closest('button') === document.activeElement), 'Featured item dialog restores focus')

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
  await checkHeroImage(mobile, '/images/hero-small.webp')
  const mobileMenuAction = await mobile.getByRole('link', { name: 'Explore Our Menu' }).boundingBox()
  assert(mobileMenuAction.height >= 44 && mobileMenuAction.y + mobileMenuAction.height < 844, 'Mobile CTA is touch sized and above the fold')
  await mobile.screenshot({ path: 'test-results/mobile-hero.png' })
  await capturePage(mobile, 'mobile')
  await checkAccessibility(mobile, 'mobile')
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
  await page.goto(origin)
  await hero.locator('h1').waitFor()
  const entrance = await hero.locator('.hero-line > span').evaluate((element) => getComputedStyle(element).animationName)
  assert.equal(entrance, 'hero-type')
  await hero.evaluate((element) => Promise.all(element.getAnimations({ subtree: true }).map((animation) => animation.finished)))
  const heroAction = page.getByRole('link', { name: 'Explore Our Menu' })
  await heroAction.hover({ position: { x: 20, y: 15 } })
  assert.notEqual(await heroAction.evaluate((element) => getComputedStyle(element).getPropertyValue('--magnet-x')), '')
  await page.mouse.move(0, 0)
  assert.equal(await heroAction.evaluate((element) => getComputedStyle(element).getPropertyValue('--magnet-x')), '')
  await page.evaluate(() => scrollTo({ top: 180, behavior: 'instant' }))
  await page.waitForFunction(() => Number.parseFloat(document.querySelector('.hero-media').style.getPropertyValue('--hero-parallax')) > 0)
  await page.getByRole('button', { name: 'Pause marquee' }).click()
  await page.getByRole('button', { name: 'Play marquee' }).waitFor()
  assert.equal(await page.locator('.experience .moment').count(), 3, 'All three images are included in the café photo essay')
  console.log('Ten viewport widths, hero entrance and motion, menu and featured items, lightbox keyboard and swipe, mobile navigation, map, marquee, and axe checks passed.')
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

async function checkHeroImage(page, expectedPath) {
  const image = await page.locator('.hero-media img').evaluate(async (element) => {
    await element.decode()
    const requests = performance.getEntriesByType('resource')
      .filter((entry) => /\/images\/hero(?:-small)?\.webp$/.test(entry.name))
      .map((entry) => ({ path: new URL(entry.name).pathname, initiator: entry.initiatorType }))
    return { path: new URL(element.currentSrc).pathname, requests }
  })
  assert.equal(image.path, expectedPath, 'The hero uses the crop for the initial viewport')
  assert.deepEqual(image.requests, [{ path: expectedPath, initiator: 'link' }], 'Only the matching crop is fetched by the preload')
}

async function checkAccessibility(page, view) {
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') })
  const violations = await page.evaluate(async () => (await window.axe.run()).violations.map(({ id, nodes }) => ({
    id, targets: nodes.map((node) => node.target.join(' ')),
  })))
  assert.deepEqual(violations, [], 'Automated accessibility scan for ' + view)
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
