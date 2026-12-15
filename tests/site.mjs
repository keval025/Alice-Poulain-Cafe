import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const require = createRequire(import.meta.url)
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE })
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
  assert.equal(await page.locator('.coffee-mood').count(), 0, 'Development samples never power mood suggestions')
  await page.evaluate(() => document.fonts.ready)
  assert(await page.evaluate(() => [...document.fonts].every((font) => font.status === 'loaded')), 'Self-hosted fonts loaded')
  const hero = page.locator('#home')
  await page.getByRole('heading', { name: 'A Little Taste of Somewhere Lovely.' }).waitFor()
  assert.equal(await hero.evaluate((element) => element.getAnimations({ subtree: true }).length), 0, 'Reduced motion skips the hero entrance')
  await checkHeroImage(page, '/images/hero-landscape-1152.webp')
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

  const menuLink = page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Menu', exact: true })
  await menuLink.focus()
  await page.keyboard.press('Enter')
  await page.waitForURL(/#menu$/)
  await page.waitForFunction(() => document.activeElement?.id === 'menu')
  await page.waitForFunction(() => document.querySelector('.nav-shell a[href="#menu"]')?.getAttribute('aria-current') === 'location')
  assert(await page.locator('.progress').evaluate(element => Number(element.style.getPropertyValue('--progress')) > 0), 'Reading progress advances on anchor navigation')
  await page.goBack()
  await page.waitForURL(origin)
  await page.goForward()
  await page.waitForURL(/#menu$/)

  const preview = page.locator('.menu-photo')
  await preview.locator('.menu-photo-current').waitFor()
  await preview.getByText('Featured · Coffee').waitFor()
  await page.screenshot({ path: 'test-results/menu-desktop.png' })
  await page.getByRole('button', { name: /^Espresso/ }).hover()
  await preview.locator('figcaption').getByText('Espresso', { exact: true }).waitFor()
  assert.match(await preview.locator('.menu-photo-current').getAttribute('src'), /\/images\/pour.webp$/)
  const creme = page.getByRole('button', { name: /^Café Crème/ }).first()
  await creme.focus()
  await preview.locator('figcaption').getByText('Café Crème', { exact: true }).waitFor()
  await page.getByRole('button', { name: /^Americano/ }).focus()
  await preview.getByText('Photograph unavailable').waitFor()
  await preview.locator('figcaption').getByText('Americano', { exact: true }).waitFor()
  assert.equal(await preview.locator('img').count(), 0, 'An item without a photo does not show another item’s image')

  const dietaryFilter = page.getByRole('combobox', { name: 'Filter by dietary information' })
  await dietaryFilter.selectOption('Contains milk')
  assert.equal(await page.locator('.menu-row').count(), 2)
  await page.getByRole('button', { name: 'Tea', exact: true }).click()
  await page.getByText('No items match your search.').waitFor()
  await page.getByRole('button', { name: 'Show all items' }).click()
  assert.equal(await dietaryFilter.inputValue(), '')
  const search = page.getByRole('searchbox', { name: 'Search the menu', exact: true })
  await search.fill('cafe creme')
  assert.equal(await page.locator('.menu-row').count(), 1, 'Search matches accented item names')
  await page.getByRole('button', { name: 'Clear menu search' }).click()

  await page.getByRole('button', { name: 'Pastries', exact: true }).click()
  assert.equal(await page.locator('.menu-row').count(), 2)
  await page.getByRole('searchbox').fill('chocolat')
  assert.equal(await page.locator('.menu-row').count(), 1)
  const item = page.getByRole('button', { name: /Pain au Chocolat/ })
  await item.click()
  await page.getByRole('dialog', { name: 'Pain au Chocolat' }).waitFor()
  await page.keyboard.press('Escape')
  assert.equal(await item.evaluate((element) => element === document.activeElement), true)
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

  const galleryOpener = page.getByRole('button', { name: /Enlarge a corner/i })
  await galleryOpener.click()
  const lightbox = page.getByRole('dialog', { name: 'gallery lightbox' })
  await lightbox.getByText('1 / 4').waitFor()
  assert(await lightbox.evaluate(element => element.clientWidth === innerWidth && element.clientHeight === innerHeight))
  assert(await lightbox.getByRole('button', { name: 'Close gallery lightbox' }).evaluate(element => element === document.activeElement))
  await page.keyboard.press('Shift+Tab')
  assert(await lightbox.getByRole('button', { name: 'Next photograph' }).evaluate(element => element === document.activeElement))
  await page.keyboard.press('Tab')
  assert(await lightbox.getByRole('button', { name: 'Close gallery lightbox' }).evaluate(element => element === document.activeElement))
  await page.keyboard.press('ArrowLeft')
  await lightbox.getByText('4 / 4').waitFor()
  await page.keyboard.press('ArrowRight')
  await lightbox.getByText('1 / 4').waitFor()
  await lightbox.getByRole('button', { name: 'Next photograph' }).click()
  await lightbox.getByText('2 / 4').waitFor()
  await lightbox.getByRole('button', { name: 'Previous photograph' }).click()
  await lightbox.getByText('1 / 4').waitFor()
  const zoom = lightbox.getByRole('button', { name: 'Zoom photograph' })
  await zoom.click()
  assert.equal(await zoom.getAttribute('aria-pressed'), 'true')
  const stage = lightbox.getByRole('region', { name: 'Zoomed photograph' })
  assert(await stage.evaluate(element => element.scrollWidth > element.clientWidth && element.scrollLeft > 0))
  await stage.focus()
  await page.keyboard.press('ArrowRight')
  await lightbox.getByText('1 / 4').waitFor()
  await zoom.click()
  await checkAccessibility(page, 'full-screen lightbox')
  await page.keyboard.press('Escape')
  await lightbox.waitFor({ state: 'hidden' })
  assert(await galleryOpener.evaluate(element => element === document.activeElement))
  const instagram = page.getByRole('region', { name: 'A Little More Alice.' })
  assert.equal(await instagram.getByRole('link', { name: '@alicepoulaincafe' }).getAttribute('href'), 'https://www.instagram.com/alicepoulaincafe')
  await page.locator('.gallery-spread').first().screenshot({ path: 'test-results/gallery-desktop.png' })

  await checkPostcard(page)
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
  await checkHeroImage(mobile, '/images/hero-portrait-480.avif')
  const mobileMenuAction = await mobile.getByRole('link', { name: 'Explore Our Menu' }).boundingBox()
  assert(mobileMenuAction.height >= 44 && mobileMenuAction.y + mobileMenuAction.height < 844, 'Mobile CTA is touch sized and above the fold')
  await mobile.screenshot({ path: 'test-results/mobile-hero.png' })
  await capturePage(mobile, 'mobile')
  await checkAccessibility(mobile, 'mobile')
  const mobilePostcard = mobile.getByRole('region', { name: 'With Love, From Austin.' })
  const mobileFlip = mobilePostcard.getByRole('button', { name: 'Read the postcard' })
  await mobileFlip.tap()
  await mobilePostcard.locator('.postcard-back').getByText('2214 S 1st St').waitFor()
  assert.equal(await mobileFlip.count(), 0, 'The flip control indicates that the reverse is showing')
  await mobilePostcard.locator('.postcard-card').screenshot({ path: 'test-results/postcard-mobile.png' })
  await mobilePostcard.getByRole('button', { name: 'Show postcard front' }).tap()
  const mobileChapters = mobile.locator('.essay-chapter')
  assert.equal(await mobileChapters.count(), 4)
  const mobileLayout = await mobileChapters.first().evaluate(chapter => ({
    imageBottom: chapter.querySelector('.essay-photo').getBoundingClientRect().bottom,
    copyTop: chapter.querySelector('.essay-copy').getBoundingClientRect().top,
  }))
  assert(mobileLayout.copyTop >= mobileLayout.imageBottom, 'Mobile chapters stack their photos and copy')
  assert.equal(await mobile.locator('[data-essay-motion]').count(), 0)
  await mobileChapters.first().screenshot({ path: 'test-results/story-mobile.png' })
  await mobile.locator('#menu').evaluate(menu => menu.scrollIntoView({ behavior: 'instant' }))
  assert.equal(await mobile.locator('.menu-photo').count(), 0)
  assert.equal(await mobile.locator('.categories').evaluate(element => getComputedStyle(element).flexWrap), 'nowrap')
  const mobileItem = mobile.locator('.menu-row').filter({ hasText: 'Butter Croissant' })
  await mobileItem.tap()
  const sheet = mobile.getByRole('dialog', { name: 'Butter Croissant' })
  await sheet.getByText('$5.00', { exact: true }).waitFor()
  assert.equal(Math.round((await sheet.boundingBox()).y + (await sheet.boundingBox()).height), 844)
  await mobile.screenshot({ path: 'test-results/menu-mobile-details.png' })
  await sheet.getByRole('button', { name: 'Close Butter Croissant' }).tap()
  assert(await mobileItem.evaluate(element => element === document.activeElement), 'Mobile item details restore focus')
  await mobile.emulateMedia({ reducedMotion: 'no-preference' })
  await mobile.getByRole('button', { name: 'Open navigation' }).click()
  const navigation = mobile.getByRole('dialog', { name: 'navigation' })
  await navigation.waitFor()
  if (await mobile.evaluate(() => CSS.supports('overlay', 'auto') && CSS.supports('transition-behavior', 'allow-discrete'))) {
    await mobile.waitForFunction(() => document.querySelector('.mobile-menu').getAnimations().some(animation =>
      animation instanceof CSSTransition && animation.transitionProperty === 'opacity'))
    await navigation.evaluate(element => Promise.all(element.getAnimations().map(animation => animation.finished)))
    await mobile.keyboard.press('Escape')
    await mobile.waitForFunction(() => {
      const dialog = document.querySelector('.mobile-menu')
      return !dialog.open && dialog.getAnimations().some(animation =>
        animation instanceof CSSTransition && animation.transitionProperty === 'opacity')
    })
    await navigation.waitFor({ state: 'hidden' })
    assert.equal(await mobile.getByRole('button', { name: 'Open navigation' }).evaluate(element => element === document.activeElement), true)
    await mobile.getByRole('button', { name: 'Open navigation' }).click()
  }
  await navigation.getByRole('link', { name: 'Gallery' }).click()
  await navigation.waitFor({ state: 'hidden' })
  await mobile.waitForURL(/#gallery$/)
  await mobile.waitForFunction(() => document.activeElement?.id === 'gallery')
  const mobileGalleryPhoto = mobile.locator('.gallery-frame img').first()
  await mobileGalleryPhoto.evaluate(image => image.decode())
  assert.match(await mobileGalleryPhoto.evaluate(image => image.currentSrc), /gallery\/gallery-room-360\.webp$/)
  assert(await mobile.locator('.instagram-strip').evaluate(element => element.scrollWidth > element.clientWidth))
  await mobile.locator('.gallery-spread').first().screenshot({ path: 'test-results/gallery-mobile.png', animations: 'disabled' })
  await mobile.getByRole('button', { name: /Enlarge a corner/i }).tap()
  const swipeArea = mobile.locator('.lightbox-body')
  async function swipe(end) {
    await swipeArea.evaluate((element, position) => {
      for (const [event, clientX, clientY] of [['touchstart', 250, 100], ['touchend', ...position]]) {
        const touch = new Touch({ identifier: 0, target: element, clientX, clientY })
        element.dispatchEvent(new TouchEvent(event, { bubbles: true, changedTouches: [touch], touches: event === 'touchstart' ? [touch] : [] }))
      }
    }, end)
  }
  await swipe([170, 310])
  await swipeArea.getByText('1 / 4').waitFor()
  await swipe([100, 106])
  await swipeArea.getByText('2 / 4').waitFor()
  await swipeArea.locator('img').evaluate(image => image.decode())
  await mobile.screenshot({ path: 'test-results/gallery-mobile-lightbox.png', animations: 'disabled' })
  await mobile.getByRole('button', { name: 'Close gallery lightbox' }).tap()
  await mobile.getByRole('dialog', { name: 'gallery lightbox' }).waitFor({ state: 'hidden' })

  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto(origin)
  await hero.locator('h1').waitFor()
  const entrance = await hero.locator('.hero-line > span').evaluate((element) => getComputedStyle(element).animationName)
  assert.equal(entrance, 'hero-type')
  await hero.evaluate((element) => Promise.all(element.getAnimations({ subtree: true }).map((animation) => animation.finished)))
  const heroAction = page.getByRole('link', { name: 'Explore Our Menu' })
  await heroAction.hover({ position: { x: 20, y: 15 } })
  await page.waitForFunction(() => document.querySelector('.motion-magnet')?.hasAttribute('data-pointer-active'))
  await page.mouse.move(0, 0)
  assert.equal(await heroAction.evaluate((element) => getComputedStyle(element).getPropertyValue('--pointer-x')), '')
  await preview.scrollIntoViewIfNeeded()
  await preview.locator('.menu-photo-current').waitFor()
  await page.getByRole('button', { name: /^Espresso/ }).hover()
  await page.waitForFunction(() => {
    const photo = document.querySelector('.menu-photo-current[src$="/pour.webp"]')
    return photo?.getAnimations().some(animation => animation.animationName === 'menu-photo-in')
  })
  assert.equal(await preview.locator('.menu-photo-previous').count(), 1)
  await page.getByRole('button', { name: 'Pastries', exact: true }).click()
  assert.equal(await page.locator('.menu-list').evaluate(element => getComputedStyle(element).animationName), 'fade-up')
  await page.locator('#story-title').evaluate(element => element.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await page.waitForFunction(() => document.querySelector('#story-title').getAnimations({ subtree: true }).length === 2)
  await page.evaluate(() => scrollTo({ top: 180, behavior: 'instant' }))
  await page.waitForFunction(() => Number.parseFloat(document.querySelector('.hero-media').style.getPropertyValue('--hero-parallax')) > 0)
  await page.getByRole('button', { name: 'Pause marquee' }).click()
  await page.getByRole('button', { name: 'Play marquee' }).waitFor()
  await checkScrollEssay(page)
  const postcardStage = page.locator('.postcard-stage')
  await postcardStage.hover({ position: { x: 30, y: 30 } })
  await page.waitForFunction(() => Number.parseFloat(document.querySelector('.postcard-stage').style.getPropertyValue('--pointer-x')) < 0)
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.postcard-tilt')).transform !== 'matrix(1, 0, 0, 1, 0, 0)' &&
    getComputedStyle(document.querySelector('.postcard-tilt')).transform !== 'none')
  await page.mouse.move(0, 0)
  assert.equal(await postcardStage.getAttribute('data-pointer-active'), null)
  await page.getByRole('button', { name: 'Read the postcard' }).click()
  assert.match(await page.locator('.postcard-card').evaluate(element => getComputedStyle(element).transitionProperty), /transform/)
  await page.locator('.postcard-card').evaluate(element => Promise.all(element.getAnimations().map(animation => animation.finished)))
  await page.getByRole('button', { name: 'Show postcard front' }).click()
  const galleryButton = page.getByRole('button', { name: /Enlarge a corner/i })
  await galleryButton.hover()
  await page.waitForFunction(() => document.querySelector('.gallery-grid button')?.hasAttribute('data-pointer-active'))
  assert.equal(await galleryButton.evaluate(element => getComputedStyle(element).cursor), 'zoom-in')
  await page.mouse.move(0, 0)
  assert.equal(await galleryButton.getAttribute('data-pointer-active'), null)
  await galleryButton.click()
  await lightbox.waitFor()
  await page.keyboard.press('ArrowRight')
  await page.waitForFunction(() => document.querySelector('.lightbox-stage .gallery-image')?.getAnimations().some(
    animation => animation.animationName === 'lightbox-photo-in'))
  await page.keyboard.press('Escape')
  await lightbox.waitFor({ state: 'hidden' })
  await checkLimitedMotion()
  assert.deepEqual(errors, [], 'Full-motion runtime and local resource errors')
  console.log('Ten viewport widths, motion preferences, menu, story, gallery, postcard flip, tilt, clipboard, share, map, and axe checks passed.')
  await checkMobileLayouts()
  await checkSupabase()
} finally {
  await browser.close()
  await server.close()
}

async function checkPostcard(page) {
  const postcard = page.getByRole('region', { name: 'With Love, From Austin.' })
  const stage = postcard.locator('.postcard-stage')
  const face = postcard.locator('.postcard-card')
  const flip = postcard.locator('.postcard-turn')
  const front = postcard.locator('.postcard-front')
  const back = postcard.locator('.postcard-back')
  assert.equal(await front.getAttribute('aria-hidden'), 'false')
  assert.equal(await back.getAttribute('inert'), '')
  await front.locator('img').evaluate(image => image.decode())
  await stage.screenshot({ path: 'test-results/postcard-front.png' })

  await flip.focus()
  await page.keyboard.press('Enter')
  assert.equal(await flip.getAttribute('aria-expanded'), 'true')
  assert(await flip.evaluate(button => document.activeElement === button))
  assert.equal(await front.getAttribute('inert'), '')
  assert.equal(await back.getAttribute('aria-hidden'), 'false')
  await back.getByText('2214 S 1st St').waitFor()
  await back.getByText('Austin, TX 78704').waitFor()
  await back.getByText('United States').waitFor()
  assert.equal(await face.evaluate(element => getComputedStyle(element).transform), 'none')
  await stage.screenshot({ path: 'test-results/postcard-back.png' })
  await checkAccessibility(page, 'postcard reverse')
  await page.keyboard.press('Space')
  assert.equal(await flip.getAttribute('aria-expanded'), 'false')
  assert.match(await postcard.getByRole('link', { name: 'Get Directions' }).getAttribute('href'), /google\.com\/maps\/dir/)

  await page.evaluate(() => {
    window.postcardCopied = []
    window.postcardShares = []
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: async value => { window.postcardCopied.push(value) },
    } })
    Object.defineProperty(navigator, 'share', { configurable: true, writable: true, value: undefined })
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true })
  })
  const copy = postcard.getByRole('button', { name: 'Copy Address' })
  const share = postcard.getByRole('button', { name: 'Share Cafe' })
  const status = postcard.getByRole('status')
  await copy.click()
  await status.getByText('Address copied.').waitFor()
  assert.deepEqual(await page.evaluate(() => window.postcardCopied), ['2214 S 1st St\nAustin, TX 78704\nUnited States'])
  await share.click()
  await status.getByText('Café link copied.').waitFor()
  assert.equal(await page.evaluate(() => window.postcardCopied.at(-1)), origin + '#visit')

  await page.evaluate(() => { navigator.share = async data => { window.postcardShares.push(data) } })
  await share.click()
  assert.deepEqual(await page.evaluate(() => window.postcardShares), [{
    title: 'Alice Poulain Cafe', text: '2214 S 1st St, Austin, TX 78704, United States', url: origin + '#visit',
  }])
  await page.evaluate(() => { navigator.share = async () => { throw new DOMException('Canceled', 'AbortError') } })
  await share.click()
  assert.equal(await page.evaluate(() => window.postcardCopied.length), 2, 'Canceling native sharing does not copy a link')

  await page.evaluate(() => {
    navigator.share = async () => { throw new DOMException('Unavailable', 'NotAllowedError') }
    navigator.clipboard.writeText = async () => { throw new DOMException('Denied', 'NotAllowedError') }
  })
  await share.click()
  await status.getByText('Copy the café link from the field below.').waitFor()
  const link = postcard.getByRole('textbox', { name: 'Café link', exact: true })
  assert.equal(await link.inputValue(), origin + '#visit')
  await page.waitForFunction(() => {
    const input = document.querySelector('.postcard-manual-copy input')
    return input === document.activeElement && input.selectionEnd === input.value.length
  })
  await copy.click()
  await postcard.getByRole('textbox', { name: 'Address', exact: true }).waitFor()
  assert.equal(await postcard.getByRole('textbox', { name: 'Address', exact: true }).inputValue(),
    '2214 S 1st St, Austin, TX 78704, United States')

  const shared = await browser.newPage({ reducedMotion: 'reduce' })
  try {
    await shared.goto(origin + '#visit')
    await shared.waitForFunction(() => Math.abs(document.querySelector('#visit').getBoundingClientRect().top) < 150)
  } finally {
    await shared.close()
  }
}

async function checkScrollEssay(page) {
  const essay = page.getByRole('region', { name: 'From the First Sip to the Last Crumb.' })
  const chapters = essay.locator('.essay-chapter')
  const stage = essay.locator('.essay-stage')
  assert.deepEqual(await essay.getByRole('heading', { level: 3 }).allTextContents(),
    ['The Beginning', 'The First Pour', 'Something Sweet', 'A Moment to Yourself'])
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), 'smooth')
  await essay.evaluate(element => element.scrollIntoView({ behavior: 'instant' }))
  await page.locator('[data-essay-motion]').waitFor()
  const tones = new Set()

  async function showChapter(index, fraction = .48) {
    await stage.evaluate((element, { index, fraction }) => {
      const runway = element.parentElement
      const start = runway.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(element).top)
      scrollTo({ top: start + (runway.offsetHeight - element.offsetHeight) * (index + fraction) / 4, behavior: 'instant' })
    }, { index, fraction })
    await page.waitForFunction(index => {
      const headings = [...document.querySelectorAll('.essay-copy h3')]
      const steps = [...document.querySelectorAll('.essay-progress-chapter')]
      return steps[index].hasAttribute('data-current') &&
        headings.every((heading, position) => Number(getComputedStyle(heading).opacity) === (position === index ? 1 : 0))
    }, index)
    return stage.evaluate(element => getComputedStyle(element).backgroundColor)
  }

  for (const index of [0, 1, 2, 3]) tones.add(await showChapter(index))
  await chapters.nth(3).locator('img').evaluate(image => image.decode())
  await page.screenshot({ path: 'test-results/story-desktop.png' })
  assert.equal(tones.size, 4, 'Each chapter has its own background')
  assert(await stage.evaluate(element => Math.abs(element.getBoundingClientRect().top - parseFloat(getComputedStyle(element).top)) < 2))
  const previous = await showChapter(1)
  assert(tones.has(previous), 'Scrolling back restores the earlier chapter')
  assert(await chapters.nth(1).locator('img').evaluate(element => getComputedStyle(element).transform !== 'none'))
  assert.equal(await essay.locator('.essay-progress-chapter[data-current]').count(), 1)

  await page.setViewportSize({ width: 768, height: 900 })
  await page.locator('[data-essay-motion]').waitFor({ state: 'detached' })
  assert.equal(await stage.evaluate(element => getComputedStyle(element).position), 'static')
  await page.setViewportSize({ width: 1440, height: 900 })
  await essay.evaluate(element => element.scrollIntoView({ behavior: 'instant' }))
  await page.locator('[data-essay-motion]').waitFor()

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.locator('[data-essay-motion]').waitFor({ state: 'detached' })
  assert(await chapters.evaluateAll(items => items.every(item =>
    item.querySelector('img').style.transform === '' && getComputedStyle(item.querySelector('h3')).opacity === '1')))
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), 'auto')
  const skip = essay.getByRole('link', { name: 'Skip to gallery' })
  await skip.focus()
  await page.keyboard.press('Enter')
  await page.waitForURL(/#gallery$/)
  await page.waitForFunction(() => document.activeElement?.id === 'gallery')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
}

async function checkLimitedMotion() {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })
  try {
    await page.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { value: 2 }))
    await page.goto(origin + '#cafe-moments')
    await page.waitForFunction(() => document.documentElement.dataset.motion === 'lite')
    await page.waitForFunction(() => {
      const top = document.querySelector('#cafe-moments').getBoundingClientRect().top
      return top >= 0 && top < 150
    })
    const image = page.locator('.hero-media img')
    assert.equal(await image.evaluate(element => getComputedStyle(element).animationName), 'none')
    assert.equal(await page.locator('.marquee-track').evaluate(element => getComputedStyle(element).animationName), 'none')
    await page.evaluate(() => scrollTo({ top: 180, behavior: 'instant' }))
    await page.waitForFunction(() => Number(document.querySelector('.progress').style.getPropertyValue('--progress')) > 0)
    assert.equal(await image.evaluate(element => element.parentElement.style.getPropertyValue('--hero-parallax')), '')
    await page.locator('.essay-chapters').evaluate(element => element.scrollIntoView({ block: 'center', behavior: 'instant' }))
    assert.equal(await page.locator('.essay-chapter img').first().evaluate(element => element.style.transform), '')
    assert.equal(await page.evaluate(() => performance.getEntriesByType('resource').some(resource => /\/scrollEssay\./.test(resource.name))), false)
  } finally {
    await page.close()
  }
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
      .filter((entry) => /\/images\/hero(?:-[\w-]+)?\.(?:webp|avif)$/.test(entry.name))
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

async function checkMobileLayouts() {
  const page = await browser.newPage({ isMobile: true, hasTouch: true, reducedMotion: 'no-preference' })
  const sizes = [[320, 568], [375, 667], [390, 844], [414, 896], [768, 1024], [1024, 1366], [568, 320], [844, 390], [1024, 768]]
  const path = 'test-results/mobile-review'
  await mkdir(path, { recursive: true })

  try {
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height })
      await page.goto(origin)
      await page.locator('h1').waitFor()
      await page.evaluate(() => document.fonts.ready)
      await page.locator('.hero-media img').evaluate(image => image.decode())
      await page.waitForFunction(() => document.documentElement.dataset.motion === 'lite')
      assert(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth), `Page overflow at ${width}×${height}`)
      const primary = await page.getByRole('link', { name: 'Explore Our Menu' }).boundingBox()
      await page.screenshot({ path: `${path}/hero-${width}x${height}.png`, animations: 'disabled' })
      assert(primary.width >= 44 && primary.height >= 43.9 && primary.y + primary.height <= height,
        `Primary action at ${width}×${height}: ${JSON.stringify(primary)}`)
      assert.equal(await page.locator('.menu-photo').count(), 0)
      assert.equal(await page.locator('[data-essay-motion]').count(), 0)
      assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), 'smooth')

      if (width === 320 || width === 568 || width === 844) {
        const trigger = page.getByRole('button', { name: 'Open navigation' })
        const triggerSize = await trigger.boundingBox()
        assert(triggerSize.width >= 44 && triggerSize.height >= 44)
        await page.locator('#story').evaluate(element => element.scrollIntoView({ behavior: 'instant' }))
        const scroll = await page.evaluate(() => scrollY)
        const { x, y, width: buttonWidth, height: buttonHeight } = await trigger.boundingBox()
        await page.touchscreen.tap(x + buttonWidth / 2, y + buttonHeight / 2)
        const dialog = page.getByRole('dialog', { name: 'navigation' })
        const close = dialog.getByRole('button', { name: 'Close navigation' })
        await dialog.waitFor()
        assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY), 'hidden')
        assert.equal(await page.evaluate(() => scrollY), scroll)
        assert(await close.evaluate(element => document.activeElement === element))
        await page.keyboard.press('Shift+Tab')
        assert(await dialog.getByRole('link', { name: 'Instagram' }).evaluate(element => document.activeElement === element))
        await page.keyboard.press('Tab')
        assert(await close.evaluate(element => document.activeElement === element))
        await page.screenshot({ path: `${path}/navigation-${width}x${height}.png`, animations: 'disabled' })
        await page.keyboard.press('Escape')
        await dialog.waitFor({ state: 'hidden' })
        assert(await trigger.evaluate(element => document.activeElement === element))
        assert.equal(await page.evaluate(() => scrollY), scroll)
      }

      if (width === 320 || width === 844) {
        const product = page.locator('.menu-row').filter({ hasText: 'Butter Croissant' })
        await product.tap()
        const sheet = page.getByRole('dialog', { name: 'Butter Croissant' })
        await sheet.getByRole('img').evaluate(image => image.decode())
        const close = sheet.getByRole('button', { name: 'Close Butter Croissant' })
        await page.screenshot({ path: `${path}/product-${width}x${height}.png`, animations: 'disabled' })
        const closeSize = await close.boundingBox()
        assert(closeSize.height >= 43.9 && closeSize.y >= 0 && closeSize.y + closeSize.height <= height,
          `Product close control at ${width}×${height}: ${JSON.stringify(closeSize)}`)
        await close.tap()
        const galleryImage = page.getByRole('button', { name: /Enlarge a corner/i })
        await galleryImage.tap()
        const viewer = page.getByRole('dialog', { name: 'gallery lightbox' })
        await viewer.getByRole('img').evaluate(image => image.decode())
        await page.screenshot({ path: `${path}/lightbox-${width}x${height}.png`, animations: 'disabled' })
        const next = viewer.getByRole('button', { name: 'Next photograph' })
        const nextSize = await next.boundingBox()
        assert(nextSize.width >= 44 && nextSize.height >= 44 && nextSize.y + nextSize.height <= height)
        await next.tap()
        await viewer.getByText('2 / 4').waitFor()
        await viewer.getByRole('button', { name: 'Close gallery lightbox' }).tap()
      }
    }
    console.log('Six touch viewport widths and three landscape dimensions passed mobile layout checks.')
  } finally {
    await page.close()
  }
}

async function checkSupabase() {
  process.env.VITE_SUPABASE_URL = 'https://cafe-fixture.supabase.co'
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_fixture'
  const fixture = await createServer({
    configLoader: 'native',
    cacheDir: 'node_modules/.vite/cafe-data-test',
    resolve: { alias: { './cafeSources': fileURLToPath(new URL('./fixtures/cafeSources.ts', import.meta.url)) } },
    server: { host: '127.0.0.1', port: 0 },
  })
  await fixture.listen()

  try {
    const moodItems = [
      { id: 'sweet', name: 'Fixture pastry', category: '  PASTRIES  ', price: 4.25 },
      { id: 'energy', name: 'Fixture short pour', category: 'Espresso Drinks', price: 4 },
      { id: 'cozy', name: 'Fixture tea', category: 'Tea', price: 5 },
      { id: 'iced', name: 'Fixture iced drink', category: 'Iced–Tea', price: 4.75 },
      { id: 'more-coffee1', name: 'Fixture filter coffee', category: 'Filter Coffee', price: 4 },
      { id: 'more-coffee2', name: 'Fixture drip coffee', category: 'Drip Coffee', price: 4 },
      { id: 'more-coffee3', name: 'Fixture coffee beyond limit', category: 'Coffee', price: 4 },
      { id: 'accessory', name: 'Espresso Pastry Cup', category: 'Coffee Accessories', price: 16 },
    ]
    const page = await browser.newPage({ reducedMotion: 'reduce' })
    let menuRequests = 0
    let allowMenuResponse
    const menuResponse = new Promise(resolve => { allowMenuResponse = resolve })
    await page.route('https://cafe-fixture.supabase.co/rest/v1/**', async (route) => {
      assert.equal(route.request().method(), 'GET')
      assert.equal(route.request().headers().apikey, 'sb_publishable_fixture')
      assert.equal(route.request().headers().authorization, 'Bearer sb_publishable_fixture')
      const path = new URL(route.request().url()).pathname
      if (path.endsWith('/public_gallery')) return route.fulfill({ json: [] })
      assert.equal(new URL(route.request().url()).searchParams.get('select'),
        'id,name,category,description,price,image_path,dietary,ingredients,featured')
      if (++menuRequests === 1) {
        await menuResponse
        return route.fulfill({ status: 403, json: { message: 'Temporary fixture failure' } })
      }
      return route.fulfill({ json: [{
        id: 'fixture', name: 'Test Espresso', category: 'Coffee', description: 'Data fixture',
        price: '4.00', image_path: 'espresso.webp', dietary: ['Fixture label'], ingredients: 'Coffee', featured: true,
      }, {
        id: 'missing', name: 'Item without optional fields', category: 'Other',
        price: '6.50', image_path: 'unavailable.webp', dietary: null, ingredients: null, featured: false,
      }, ...moodItems] })
    })
    await page.route('https://cafe-fixture.supabase.co/storage/v1/object/public/cafe/espresso.webp', (route) =>
      route.fulfill({ path: 'public/images/coffee.webp' }))
    await page.route('https://cafe-fixture.supabase.co/storage/v1/object/public/cafe/unavailable.webp', (route) =>
      route.fulfill({ status: 404 }))
    await page.goto(fixture.resolvedUrls.local[0] + '#access_token=fixture_session_token&refresh_token=fixture_refresh_token')
    await page.getByText('Loading the menu…').waitFor()
    assert.equal(await page.locator('.skeleton i').count(), 3)
    assert.equal(await page.locator('.coffee-mood').count(), 0)
    allowMenuResponse()
    await page.getByText('The café menu is temporarily unavailable.').waitFor()
    await page.getByRole('link', { name: 'View the current menu on Toast' }).waitFor()
    assert.equal(await page.locator('.coffee-mood').count(), 0)
    await page.getByText('Photographs will appear here soon.').waitFor()
    await page.getByRole('button', { name: 'Try again' }).click()
    await page.locator('.menu-row').getByText('Test Espresso').waitFor()
    await page.locator('.favorites').getByText('Test Espresso').waitFor()
    await page.locator('.menu-photo').scrollIntoViewIfNeeded()
    const photo = page.locator('.menu-photo-current')
    await photo.waitFor()
    assert.match(await photo.getAttribute('src'), /storage\/v1\/object\/public\/cafe\/espresso\.webp$/)
    assert.equal(await page.getByText('Sample menu', { exact: false }).count(), 0)
    assert.equal(menuRequests, 2, 'Shared menu results avoid duplicate network calls')

    const espresso = page.getByRole('button', { name: /^Test Espresso/ }).first()
    await espresso.focus()
    await page.keyboard.press('Enter')
    const details = page.getByRole('dialog', { name: 'Test Espresso' })
    await details.getByText('Ingredients', { exact: true }).waitFor()
    await details.getByText('Coffee', { exact: true }).last().waitFor()
    await details.getByText('Fixture label', { exact: true }).waitFor()
    await details.getByText('$4.00', { exact: true }).waitFor()
    for (const key of ['Tab', 'Shift+Tab']) {
      await page.keyboard.press(key)
      assert(await details.getByRole('button', { name: 'Close Test Espresso' }).evaluate(element => element === document.activeElement))
    }
    await checkAccessibility(page, 'menu details')
    await page.keyboard.press('Escape')
    assert(await espresso.evaluate(element => element === document.activeElement))
    await page.getByRole('combobox', { name: 'Filter by dietary information' }).selectOption('Fixture label')
    assert.equal(await page.locator('.menu-row').count(), 1)
    await page.getByRole('combobox', { name: 'Filter by dietary information' }).selectOption('')
    await page.getByRole('button', { name: /^Item without optional fields/ }).click()
    const missing = page.getByRole('dialog', { name: 'Item without optional fields' })
    await missing.getByText('Photograph unavailable').waitFor()
    assert.equal(await missing.locator('dl').count(), 0)
    await page.keyboard.press('Escape')

    const discovery = page.locator('.coffee-mood')
    const summary = discovery.locator('summary')
    await summary.getByText("What's Your Coffee Mood?").waitFor()
    assert.equal(await discovery.getAttribute('open'), null, 'Mood discovery starts collapsed')
    await summary.press('Enter')
    assert.equal(await discovery.getByRole('radio').count(), 5)
    assert.equal(await discovery.getByRole('list').count(), 0)
    const slow = discovery.getByRole('radio', { name: 'A Slow Morning' })
    await slow.press('Space')
    assert.equal(await slow.isChecked(), true)
    const suggestions = discovery.getByRole('list', { name: 'Menu suggestions for A Slow Morning' })
    assert.deepEqual(await suggestions.locator('strong').allTextContents(),
      ['Test Espresso', 'Fixture filter coffee', 'Fixture drip coffee'])
    await discovery.getByText('3 suggestions for A Slow Morning.').waitFor({ state: 'attached' })
    const suggestion = suggestions.getByRole('button', { name: /^Test Espresso/ })
    await suggestion.press('Enter')
    await details.getByText('$4.00', { exact: true }).waitFor()
    await page.keyboard.press('Escape')
    assert(await suggestion.evaluate(element => element === document.activeElement))
    await slow.press('ArrowRight')
    assert(await discovery.getByRole('radio', { name: 'Something Sweet' }).isChecked())
    await discovery.getByRole('list', { name: 'Menu suggestions for Something Sweet' }).getByText('Fixture pastry').waitFor()
    assert.equal(await discovery.getByText('Espresso Pastry Cup').count(), 0)
    await discovery.locator('img').evaluate(image => image.decode())
    await discovery.screenshot({ path: 'test-results/coffee-mood-desktop.png' })
    await checkAccessibility(page, 'coffee mood')
    assert.equal(menuRequests, 2, 'Mood discovery uses the existing menu response')
    await page.close()

    const empty = await browser.newPage({ viewport: { width: 320, height: 800 }, isMobile: true, hasTouch: true })
    await empty.route('https://cafe-fixture.supabase.co/rest/v1/**', route => route.fulfill({ json: [] }))
    await empty.goto(fixture.resolvedUrls.local[0])
    await empty.getByText('The café menu will be available here soon.').waitFor()
    assert.equal(await empty.locator('.coffee-mood').count(), 0)
    assert.equal(await empty.getByRole('combobox', { name: 'Filter by dietary information' }).count(), 0)
    assert.equal(await empty.locator('.menu-photo').count(), 0)
    await empty.route('https://cafe-fixture.supabase.co/rest/v1/public_menu*', route => route.fulfill({
      json: Array.from({ length: 8 }, (_, index) => ({
        id: index, name: 'Fixture item ' + index, category: 'Fixture category ' + index, price: 4,
      })),
    }))
    await empty.reload()
    const categoryBar = empty.getByRole('group', { name: 'Filter by category' })
    await categoryBar.waitFor()
    assert.equal(await empty.locator('.coffee-mood').count(), 0, 'Unrecognized categories do not unlock discovery')
    assert(await categoryBar.evaluate(element => element.scrollWidth > element.clientWidth), 'Long mobile category lists scroll horizontally')
    await categoryBar.getByRole('button', { name: 'Fixture category 7' }).tap()
    assert(await categoryBar.evaluate(element => element.scrollLeft > 0))
    await empty.locator('.menu-row').getByText('Fixture item 7').waitFor()
    assert.equal(await empty.locator('.menu-row').count(), 1)
    assert.equal(await empty.getByRole('combobox').count(), 0)
    await empty.route('https://cafe-fixture.supabase.co/rest/v1/public_gallery*', route => route.fulfill({
      json: [
        { id: 1, image_path: 'missing-gallery.webp', alt: 'A café counter', caption: 'At the counter' },
        { id: 2, image_path: 'gallery-fixture.webp', alt: 'Sunlight on a café table', caption: 'Window seat' },
        { id: 3, image_path: 'https://cafe-fixture.supabase.co/storage/v1/object/sign/cafe/private.webp?token=fixture', alt: 'Private image' },
        { id: 4, image_path: 'https://cafe-fixture.supabase.co/storage/v1/object/public/cafe/other.webp?token=fixture', alt: 'Tokenized image' },
        { id: 5, image_path: '../other.webp', alt: 'Invalid object path' },
      ],
    }))
    await empty.route('https://cafe-fixture.supabase.co/storage/v1/object/public/cafe/missing-gallery.webp', route => route.fulfill({ status: 404 }))
    await empty.route('https://cafe-fixture.supabase.co/storage/v1/object/public/cafe/gallery-fixture.webp', route =>
      route.fulfill({ path: 'public/images/gallery-room.webp' }))
    await empty.goto(fixture.resolvedUrls.local[0] + '?gallery=fixture#gallery')
    await empty.getByRole('button', { name: 'Enlarge At the counter' }).tap()
    const remoteLightbox = empty.getByRole('dialog', { name: 'gallery lightbox' })
    await remoteLightbox.getByRole('img', { name: 'Photograph unavailable: A café counter' }).waitFor()
    assert(await remoteLightbox.getByRole('button', { name: 'Zoom photograph' }).isDisabled())
    await remoteLightbox.getByRole('button', { name: 'Next photograph' }).tap()
    await remoteLightbox.getByRole('img', { name: 'Sunlight on a café table' }).evaluate(image => image.decode())
    await remoteLightbox.getByText('2 / 2').waitFor()
    assert.equal(await empty.locator('.gallery .sample-note').count(), 0)
    await empty.route('https://cafe-fixture.supabase.co/rest/v1/public_menu*', route => route.fulfill({
      json: moodItems.filter(item => item.id === 'iced'),
    }))
    await empty.goto(fixture.resolvedUrls.local[0] + '?mood=fixture#menu')
    const mobileMood = empty.locator('.coffee-mood')
    await mobileMood.locator('summary').tap()
    assert.equal(await mobileMood.getByRole('radio').count(), 1, 'Only supported moods are offered')
    await mobileMood.locator('label').getByText('Something Refreshing').tap()
    await mobileMood.getByRole('list').getByText('Fixture iced drink').waitFor()
    assert(await empty.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await mobileMood.screenshot({ path: 'test-results/coffee-mood-mobile.png' })
    await empty.close()
    console.log('Mock Supabase menu states, deterministic coffee moods, keyboard and mobile discovery, item details, and gallery Storage images passed.')
  } finally {
    await fixture.close()
  }
}
