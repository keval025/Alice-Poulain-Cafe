import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { cafe, cafeLocation } from '../src/content.ts'

const dist = new URL('../dist/', import.meta.url)
const html = await readFile(new URL('index.html', dist), 'utf8')
assert(!html.includes('<!--app-html-->'), 'Build the site before running the production smoke test')

const secret = /sb_secret_[\w-]{12,}|-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY-----|postgres(?:ql)?:\/\/[^\s"'<>]+:[^\s"'<>]+@/
const jwt = /eyJ[\w-]+\.([\w-]+)\.[\w-]+/g
const bundles = (await readdir(new URL('assets/', dist))).filter(file => /\.(?:js|css|map)$/.test(file))
for (const file of ['index.html', ...bundles.map(name => 'assets/' + name)]) {
  const content = await readFile(new URL(file, dist), 'utf8')
  assert(!secret.test(content), 'Private credential pattern found in ' + file)
  for (const match of content.matchAll(jwt)) {
    const payload = Buffer.from(match[1], 'base64url').toString()
    assert(!/"role"\s*:\s*"service_role"/.test(payload), 'Service-role JWT found in ' + file)
  }
  assert(!content.includes('fixture_session_token'), 'Fixture code found in ' + file)
}

const server = await preview({
  configFile: false,
  preview: { host: '127.0.0.1', port: 0 },
})
try {
  const origin = server.resolvedUrls.local[0]
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE })
  try {
    const staticPage = await browser.newPage({ javaScriptEnabled: false })
    await staticPage.goto(origin)
    await staticPage.getByRole('heading', { level: 1 }).waitFor()
    await staticPage.locator('#visit .visit-copy address').getByText(cafeLocation.streetAddress, { exact: true }).waitFor()
    await staticPage.getByRole('link', { name: 'View menu on Toast' }).waitFor()
    const business = JSON.parse(await staticPage.locator('script[type="application/ld+json"]').textContent())
    assert.deepEqual(business.address, { '@type': 'PostalAddress', ...cafeLocation })
    assert.equal(business.priceRange, cafe.priceRange)

    const canonicalLink = staticPage.locator('link[rel=canonical]')
    const canonical = await canonicalLink.count() ? await canonicalLink.getAttribute('href') : null
    const robots = await staticPage.request.get(new URL('robots.txt', origin).href)
    assert(robots.ok())
    if (process.env.SITE_URL) assert.equal(canonical, new URL(process.env.SITE_URL).href)
    if (canonical) {
      const sitemap = new URL('sitemap.xml', canonical)
      const response = await staticPage.request.get(new URL('sitemap.xml', origin).href)
      assert(response.ok())
      assert.match(response.headers()['content-type'], /xml/i)
      assert((await response.text()).includes('<loc>' + canonical + '</loc>'))
      assert((await robots.text()).includes('Sitemap: ' + sitemap.href))
    }
    await staticPage.close()

    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' })
    const failures = []
    const outbound = []
    await context.route('https://**/*', route => {
      const request = route.request()
      if (!request.isNavigationRequest()) failures.push('Unexpected outbound resource: ' + new URL(request.url()).hostname)
      outbound.push(request.url())
      return route.fulfill({ contentType: 'text/html', body: '<title>External destination fixture</title>' })
    })
    const page = await context.newPage()
    page.on('pageerror', error => failures.push(error.message))
    page.on('console', message => {
      if (['error', 'warning'].includes(message.type())) failures.push(message.text())
    })
    page.on('response', response => {
      if (response.url().startsWith(origin) && !response.ok()) failures.push(response.status() + ' ' + response.url())
    })
    await page.goto(origin)
    await page.locator('html[data-motion]').waitFor()
    const invalidFragments = await page.locator('a[href^="#"]').evaluateAll(links =>
      links.map(link => link.hash).filter(hash => !document.getElementById(decodeURIComponent(hash.slice(1)))))
    assert.deepEqual(invalidFragments, [])
    assert.equal(await page.getByText('Sample menu', { exact: false }).count(), 0)
    assert.equal(await page.locator('.gallery-frame').count(), 0)

    for (const width of [320, 390, 820, 1440]) {
      await page.setViewportSize({ width, height: 844 })
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Overflow at ' + width + 'px')
    }
    await page.setViewportSize({ width: 390, height: 844 })
    const menu = page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Menu', exact: true })
    await menu.focus()
    await page.keyboard.press('Enter')
    await page.waitForFunction(() => document.activeElement?.id === 'menu')
    assert.equal(await page.getByRole('link', { name: 'View menu on Toast' }).getAttribute('href'), cafe.hoursSource)
    const toggle = page.getByRole('button', { name: 'Open navigation' })
    await toggle.focus()
    await page.keyboard.press('Enter')
    await page.getByRole('dialog', { name: 'navigation' }).waitFor()
    await page.keyboard.press('Escape')
    await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Open navigation')
    await page.getByRole('link', { name: 'Find Us' }).tap()
    await page.waitForURL(/#visit$/)
    await page.locator('#visit .visit-copy address').getByText(cafeLocation.streetAddress, { exact: true }).waitFor()
    const directions = page.locator('#visit').getByRole('link', { name: 'Get Directions' })
    assert.equal(new URL(await directions.getAttribute('href')).searchParams.get('destination'), cafe.address)
    for (const [link, expected] of [
      [directions, cafe.directions],
      [page.getByRole('region', { name: 'On Instagram' }).getByRole('link'), cafe.instagram],
    ]) {
      const [popup] = await Promise.all([context.waitForEvent('page'), link.tap()])
      await popup.waitForURL(url => url.href.replace(/\/$/, '') === expected)
      await popup.close()
    }
    assert.equal(outbound.length, 2, 'Only the two user-initiated external navigations should occur')

    const assets = await page.evaluate(async () => {
      const images = [...document.images]
      for (const image of images) image.loading = 'eager'
      await Promise.all(images.map(image => image.decode()))
      await document.fonts.ready
      return [...new Set([
        ...images.map(image => image.getAttribute('src')),
        ...[...document.querySelectorAll('[srcset]')].flatMap(element =>
          element.getAttribute('srcset').split(',').map(candidate => candidate.trim().split(/\s+/)[0])),
        document.querySelector('link[rel="icon"]').getAttribute('href'),
        new URL(document.querySelector('meta[property="og:image"]').content, location.href).pathname,
      ])]
    })
    for (const path of assets) {
      const response = await page.request.get(new URL(path, origin).href)
      assert(response.ok(), 'Missing asset: ' + path)
      assert.match(response.headers()['content-type'], /^image\//, path)
    }
    assert.deepEqual(failures, [], 'Production runtime and network warnings')
    console.log('Production HTML, hydration, navigation, outbound links, assets, and build credential checks passed.')
  } finally {
    await browser.close()
  }
} finally {
  await server.close()
}
