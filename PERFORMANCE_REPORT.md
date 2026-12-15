# Alice Poulain Cafe performance report

## Optimizations completed

- Pre-rendered the homepage at build time so the hero, navigation, menu link, address, and price range are present in the first HTML response. React hydrates the page for interactions.
- Matched the high-priority preload to the responsive hero source. The portrait crop uses AVIF on supporting browsers and WebP as a fallback. Added smaller WebP variants for the landscape hero, café story, and Austin postcard.
- Replaced the three WOFF files with Latin and Latin Extended WOFF2 subsets using the same typefaces and `font-display: swap`. Their combined asset size dropped from 646.0 kB to 208.2 kB.
- Replaced GSAP and ScrollTrigger with an on-demand Web Animations timeline. The desktop essay keeps its sticky stage, four chapters, progress indicators, and reverse progression. The timeline releases its observers, scroll handlers, and animations when disabled. The lightbox loads when a photograph is opened, and Coffee Mood loads when published menu data is ready.
- Moved scroll navigation state into the header so changes to the active section no longer re-render the entire page. Pointer-motion handlers now subscribe to global events while a pointer effect is active. The opening-hours timer pauses while the document is hidden.
- Scheduled configured Supabase reads for idle time with a one-second deadline and kept the existing in-flight deduplication, success cache, and retry behavior. The checked-out production configuration issues zero Supabase requests because the public data readers are unconfigured.

## Measured results

The baseline is commit `ece0985`. The comparison uses local production builds with no Supabase readers or public origin configured. Lighthouse 13.8.0 ran against headless Microsoft Edge 159. Scores and metrics use the median of three runs for each profile.

| Lighthouse metric | Target | Mobile before → after | Desktop before → after |
| --- | ---: | ---: | ---: |
| Performance | 90+ | 86 → 90 | 100 → 100 |
| Accessibility | 95+ | 100 → 100 | 100 → 100 |
| Best Practices | 95+ | 100 → 100 | 100 → 100 |
| SEO | 95+ | 100 → 100 | 100 → 100 |
| Largest Contentful Paint | ≤ 2.5 s | 2.42 → 2.23 s | 0.72 → 0.58 s |
| Cumulative Layout Shift | ≤ 0.1 | 0.0009 → 0.0000 | 0.0002 → 0.0008 |
| Total Blocking Time | — | 458 → 362 ms | 19 → 0 ms |
| Network transfer | — | 1,196 → 769 kB | 1,273 → 709 kB |

The primary mobile figures use the series with browser tests finished. Individual optimized performance scores in that series were 90, 81, and 93. In the earlier mobile series, the baseline and optimized medians were both 89. In that series the optimized runs coincided with the browser test suite. The results show variable mobile CPU cost even as LCP and transferred bytes improved. Lighthouse recorded 14 requests before and 15 after on mobile and 14 on desktop in both builds.

In a separate 390 × 844 browser run with 4× CPU throttling, the slowest of six measured interaction groups across mobile navigation and postcard controls dropped from 320 ms to 200 ms. These are scripted Event Timing samples. The field INP target of 200 ms remains unverified.

The production build, ESLint, utility tests, browser interaction suite, and axe checks passed. Production smoke checks verified hydration, one hero image request per tested mobile load, and useful HTML with JavaScript disabled. A separate build using `https://cafe.example` verified the generated canonical, social image URLs, sitemap, and sitemap reference in robots.

### Production bundle

Sizes use Vite's decimal kB output. Initial JS and CSS exclude deferred chunks.

| Asset | Before, raw / gzip | After, raw / gzip |
| --- | ---: | ---: |
| Homepage HTML | 1.78 / 0.82 kB | 29.17 / 5.70 kB |
| Initial JavaScript | 245.72 / 76.59 kB | 241.49 / 75.40 kB |
| Initial CSS | 65.04 / 13.61 kB | 61.76 / 13.13 kB |
| Desktop photo essay JavaScript | 115.25 / 45.23 kB | 2.71 / 1.18 kB |
| Lightbox JavaScript | Included in initial bundle | 2.96 / 1.24 kB on demand |
| Coffee Mood JavaScript and CSS | Included in initial bundles | 7.65 / 3.02 kB on demand |

## Accessibility issues resolved

- Kept hero text and artwork visible during the entrance, preserving motion without initially hiding the core content. Reduced-motion and compact layouts use the stacked photo essay.
- Kept menu and gallery live regions mounted so status text can be announced when data changes. Added feedback while the photo viewer loads and if its module fails. The pending viewer yields if keyboard focus has moved away from its opener.
- Kept the hours status useful in the static HTML and announce the current status after hydration. The official schedule remains linked from the Visit section.
- Checked the existing heading hierarchy, image descriptions, visible keyboard focus, skip link, mobile navigation, menu dialogs, gallery zoom and keyboard controls, and postcard. The browser suite exercises reduced motion, focus restoration, responsive layouts, and axe checks. Automated checks cover a subset of WCAG AA.

### Visual checks

1. The desktop and mobile hero retain the existing artwork, typography, layout, and placement of the menu and visit links. [Before and after comparison](test-results/performance-hero-comparison.webp)
2. The desktop photo essay retains full-width chapter imagery and its chapter progress treatment. [Desktop photo essay](test-results/story-desktop.png)
3. On touch layouts, the navigation, menu details, and gallery lightbox fit the viewport. [Mobile interaction captures](test-results/mobile-review/)

## SEO implementation status

| Item | Status |
| --- | --- |
| Search and sharing metadata | Title and description identify the café and South First in Austin. Open Graph and Twitter card tags share a 1200 × 630 JPEG derived from the existing hero illustration. The favicon remains available. |
| Local business data | The `CafeOrCoffeeShop` JSON-LD uses the visible name, address, and `$10–20` price range. The Visit section displays the price per person. |
| Canonical URL | Generated from `SITE_URL` together with `og:url` and absolute social preview URLs. The public origin is unconfirmed. |
| Sitemap and robots | Every build emits `robots.txt`. A build with `SITE_URL` emits `sitemap.xml` and adds its absolute URL to `robots.txt`. |

## Remaining bottlenecks and limits

- The hero, webfonts, and main React bundle still account for most of the initial work. Mobile Lighthouse results vary with simulated CPU and network conditions.
- The local preview does not include production CDN behavior, real user conditions, live Supabase data, or the on-demand Google Maps transfer. Cache headers and field Core Web Vitals remain deployment-dependent.
- The current gallery and menu data paths were verified against synthetic fixtures. The deployed domain is needed to verify live crawlability and social previews.
