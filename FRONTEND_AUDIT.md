# Alice Poulain Cafe frontend audit

December 13, 2026 · Local repository and rendered Chromium review

The site is a working editorial prototype with a coherent palette, functional navigation and menu controls, and several strong layouts. The main launch gap is authenticity and utility. The first screen sells a mood, the menu contains illustrative items and prices, and three successive sections reuse the same café imagery. Visitors looking for hours, directions, and the actual menu have to work through more page than those tasks warrant.

## Current implementation

| Area | What exists |
| --- | --- |
| Entry and architecture | `index.html` and `src/main.tsx` mount one client-rendered React 19.2 + TypeScript 5.9 page with Vite 8.3. Navigation uses fragment links. There is no router, server render, or prerender. |
| Page and motion | `src/App.tsx` owns the header, hero, marquees and scenes, story, postcard, visit section, footer, and shared motion logic. `src/Menu.tsx` and `src/Gallery.tsx` own menu and gallery interactions. `src/ui.tsx` supplies shared buttons, the wordmark, and native dialogs. |
| Styling | `src/styles.css` holds global tokens, component rules, 1024/820/630 px layout breakpoints, and reduced-motion styles. Cormorant Garamond and DM Sans are served locally from `public/fonts/` with license files. |
| Content and data | `src/content.ts` stores business information, image references, and demo content. `src/data.ts` normalizes read-only Supabase menu and gallery responses. `.env.example` describes the runtime-facing build configuration. |
| Assets and tooling | `public/` contains the favicon, 12 WebPs, and three WOFF files. `package-lock.json` pins the toolchain. Runtime packages are React, React DOM, Lucide, and Supabase JS. React/Vite, ESLint and Hooks, TypeScript, Playwright, and axe-core are development tools. |
| Verification and delivery | `tests/site.mjs` provides browser integration tests. `dist/`, `node_modules/`, and `test-results/` are generated locally. README documents development and deployment. `AGENTS.md` still describes the original empty workspace. The repository has no CI or deploy workflow checked in. |

## Scorecard

Scores describe the audited baseline. They reflect design and implementation judgments rather than performance benchmarks.

| Category | Score | Weakness |
| --- | ---: | --- |
| Visual identity | 7/10 | Burgundy, ivory, espresso, and an editorial serif establish a clear mood. The café is hard to recognize from generic Parisian imagery, the fleur, and the lack of an authentic storefront or product photograph. |
| Creative originality | 5/10 | The overlapping story photographs and postcard have distinct compositions. Repeated flourishes, all-caps lead-ins, italic endings, coffee rituals, and lifestyle slogans make the rest feel like a familiar hospitality template. |
| Typography | 7/10 | The serif and sans pairing creates hierarchy. Almost every headline uses the same roman-to-italic cadence. Small, highly tracked labels, captions, and visitor details lose legibility first on mobile. |
| Layout composition | 7/10 | The hero, menu sheet, dark experience, and postcard vary the shape of the page. Wide section padding, a sparse desktop gallery, and the long sticky scene stretch the distance between useful content. |
| User experience | 6/10 | Menu search and direct directions links work. The hero copy leaves the category vague, the actual menu is absent, and opening hours are deep in the page. |
| Interaction design | 7/10 | The menu filters, native dialogs, swipe and keyboard lightbox, and click-to-load map are useful. Several routes lead to the same anchors or Instagram profile, and the mobile favorites strip relies on a clipped next tile as its swipe cue. |
| Animation quality | 6/10 | The sticky coffee sequence has a clear reading order. The timed welcome, marquee, drift, bobbing arrow, magnetic buttons, parallax, and reveals compete for emphasis. |
| Mobile experience | 7/10 | Useful primary links survive, sections reflow, and the width sweep found no page-level horizontal overflow with sample content. The long hero, small supporting labels, repeated photo blocks, and swipe-only visual cue in Favorites reduce efficiency. |
| Performance | 6/10 | Responsive hero sources, WebP, lazy images, delayed map loading, and a split data chunk help. Three WOFFs total about 646 KB, the welcome overlays the first render, and editorial scrolling does main-thread work. |
| Production readiness | 5/10 | The build and browser tests pass. The public data sources are empty, the asset set is illustrative, release SEO depends on deployment configuration, and the deployed experience remains unverified. |

## Rendered review

Baseline captures are from installed Chrome at 1440 × 900 and 390 × 844 CSS pixels. Each contact sheet shows consecutive slices from a single full-page capture, in left-to-right reading order. It uses reduced motion to make the page stable for inspection. The suite separately exercises normal-motion states.

![Desktop baseline contact sheet](audit-evidence/01-desktop-baseline.webp)

![Mobile baseline contact sheet](audit-evidence/02-mobile-baseline.webp)

| Step and rendered surface | Assessment |
| --- | --- |
| 1. Arrive and navigate | **Functional, identity needs work.** The thin wordmark and full-bleed hero establish the palette and leave room for two real actions. The Parisian counter, amber light, “A Little Taste of Somewhere Lovely,” and “Come Say Bonjour” could introduce many cafés. At 390 px, the headline wraps to three lines and the image fills the viewport, delaying practical details. The fixed header has useful section links on desktop and a modal navigation on mobile. “Visit Us” and “Find Us” duplicate the destination on desktop. |
| 2. Read marquee and story | **Mixed.** A slim burgundy divider makes the page transition clear, but the looping words repeat the hero's mood. The arched image and tilted coffee print give the Story a specific composition. Its two paragraphs and “Take your time” caption could describe almost any café. A fact about the people, place, or offering would give the collage a subject. |
| 3. Find an item and open its details | **Functional, sample content.** The ruled menu sheet organizes names and prices well. Category buttons, search, no-results recovery, and item dialogs work with the demo dataset. “Something to savor” and the default “Coffee, slowly” photo add little to the task. Small dietary text is easy to skim past. The panel's stock-style cup image repeats in Story and Favorites. On mobile the photo drops out and the list becomes the strongest part of the section. |
| 4. Browse Favorites | **Repetitive.** The two image-and-price cards repeat entries directly above them, using the same generic coffee and croissant images. “Meet Your New Favorites” promises a signature product the sample data cannot support. On mobile a clipped second tile implies horizontal scrolling, with no text, next control, or alternate presentation to explain how to reach it. |
| 5. Scroll through the café experience | **Expressive, overlong.** The dark spread gives the page a distinct change of tone and a clear sequence on desktop. The left text stays sparse while three large right-column photographs scroll past. The generic “first sip” and “last crumb” story adds little that a strong caption could not convey. Mobile's large first image and two smaller ones are more compact. These same coffee and pastry scenes recur in Gallery and Instagram. |
| 6. Browse Gallery and open the lightbox | **Functional, composition needs tightening.** The portrait interior gives the grid character. In the baseline desktop capture, the offset third tile opens a large gap above the fourth. The mobile two-column grid reads cleanly. Keyboard arrows, Escape, and touch swipe work. The staged images and captions recycle the experience section; the gallery label correctly identifies the photos as illustrative. |
| 7. Read the Austin postcard | **Most distinct graphic.** The angled paper, border, and stamp create a convincing printed-object layout. The skyline illustration is recognizable as an Austin motif, but a skyline plus an address contributes little about this stretch of South First Street. Address and visit CTA repeat the next visit path and the footer. |
| 8. Follow Instagram | **Template-like.** A four-square feed repeats imagery from Experience, Gallery, Story, and Favorites. All four tiles, the handle, and the follow CTA lead to the same profile. Tiles can read as links to individual published posts. A configured gallery also supplies these tiles when it has results. |
| 9. Plan a visit and use the footer | **Practical but delayed.** The visit area has address, price range, grouped hours, directions, and a labeled illustrative map. The CSS road pattern gives the impression of a location preview and offers little navigational detail. The actual embed is a second action. The footer supplies repeat navigation and directions, with a generic “Life happens. Coffee helps.” closing line. |

Several supplied photographs are documented generated placeholders. The repeated phrases and template patterns are design observations, independent of how the copy and interface were authored.

## Technical findings

### Supabase and data

- Read-only inspection confirmed the documented `austin-cafe-demo` project is active, with zero public tables or views listed and zero Storage buckets. The checkout has only `.env.example` and no loaded site or Supabase environment variables. Local pages therefore show demo content. Live anonymous reads of approved menu rows and Storage objects remain unverified.
- The adapter dynamically loads the SDK, uses explicit columns, sorts by `sort_order` and `id`, and keeps menu and gallery state separate. The existing browser fixture confirms GET requests, retry after a 403 fixture response, a ready-but-empty gallery, shared featured results, and public Storage URL resolution.
- A rejected client initialization was cached for the session even though the source cache cleared its rejected promise. The patch discards failed client initialization so a retry can reattempt it. The normal fixture verifies the existing request-and-retry path. Failed SDK module fetch recovery is subject to the browser's module loader.
- Current debt includes partial environment configuration surfacing as a generic retry state, silently discarded invalid rows, unbounded reads, no diagnostics for failed production reads, and missing media fallbacks for failed remote images. The checkout has no applicable publication policy or Storage configuration to exercise against real café content. Validate object grants and row policies with the approved public source before deployment. [Supabase Data API security guide](https://supabase.com/docs/guides/api/securing-your-api)

### Accessibility, responsiveness, and motion

- Positive baseline checks include a skip link, landmarks, visible focus, image descriptions, native modal focus return, a pressable filter group, announced result counts, and reduced-motion CSS. The desktop axe run reported zero violations in the rendered sample state.
- The menu search label wrapped a separate interactive clear button, and the empty-state reset removed the focused button without providing a next focus point. The patch gives the field its own label and restores search focus after either reset action. Long single-token menu names, descriptions, and category values can now wrap within their controls.
- Small all-caps labels, quiet focus outlines over photo edges, image contrast under different crops, and keyboard discovery of the horizontally scrolling favorites strip need manual checks. Screen-reader use, browser zoom and increased text size, forced colors, Safari, and real-device touch behavior remain outside the verified coverage.
- CSS manages the welcome, hero drift, marquee, text transitions, and hover states. JavaScript manages scroll progress, parallax, chapter selection, and entry reveals. The marquee has pause and reduced-motion handling, but the scroll callback still reads several bounds on each scheduled frame. Gallery nodes mounted from live data miss the initial reveal observer registration, and JavaScript reveals do not fully respond to live changes in motion preference.

### Assets, performance, SEO, and tooling

- The 1536 × 1024 desktop hero is 220 KB, and the 760 × 1000 mobile crop is 118 KB. The complete WebP folder is about 1.17 MB. Crops and local lazy loading are in place, but the remaining images use one size per asset. The 220 KB postcard offers the clearest additional image-saving opportunity. WOFF fonts total about 646 KB before transport compression. Profile on a throttled production build before switching to subset WOFF2 and adding responsive sources elsewhere.
- The default build produced about 224 KB of initial JavaScript and 26 KB of CSS before compression, or 70 KB and 7 KB gzipped. The lazy Supabase chunk is about 219 KB before compression and 57 KB gzipped. These are build sizes. Field Core Web Vitals, runtime frame timing, and deployment cache and compression behavior remain unmeasured.
- `index.html` provides a title, description, Open Graph fields, and café JSON-LD. `SITE_URL` drives the canonical link, absolute share image, Open Graph URL, sitemap, and robots sitemap pointer. The default local build omits those production URLs and the sitemap. Menu content and hours rely on rendered JavaScript. The café JSON-LD omits hours, and the deployment's rendered crawl, schema, share cards, and indexing state remain unverified.
- Lint and builds reported no project warnings. The browser suite detected no uncaught exceptions or HTTP errors from the local app in the sample flow. The fresh workspace was missing the Playwright-managed browser, so verification used installed Chrome through `PLAYWRIGHT_CHROMIUM_EXECUTABLE`. The npm registry audit endpoint was unavailable; dependency advisory status remains unverified. Package versions and the lockfile were preserved.

## Changes made during the audit

| Change | Scope |
| --- | --- |
| Menu search and reset | Label association, focus recovery, long-value wrapping, and regression assertions in the existing browser suite. |
| Desktop gallery spacing | Reduced the third tile's offset from 24% to a bounded 12–40 px so the fourth tile sits closer to its row. |
| Supabase client initialization | Clear rejected client initialization from the local promise cache. The SDK, client options, environment variables, selectors, demo mode, and Storage path handling are preserved. The remote inspection used read-only queries. |

[Desktop gallery after the spacing fix](audit-evidence/03-desktop-gallery-after.webp)

## Priorities for the next phases

| Priority | Work | Completion evidence |
| --- | --- | --- |
| P0 · Launch content | Confirm the approved public menu and prices, ingredients and dietary copy, hours, contact channel, and directions. Replace generated imagery with approved photography wherever it could be read as depicting the café or a menu item. Make any demo deployment clearly identifiable and control its indexing. | A published menu matches the business source. Photos, captions, and practical details are approved. |
| P0 · Data and deployment | Identify the approved existing read sources and configure the menu, gallery, and Storage paths against them. Verify the anonymous public read contract and configure `SITE_URL` in the production build. | Valid data, empty and unavailable states, images, canonical URL, sitemap, and social preview verified on the deploy target. |
| P1 · Visit-first journey | Use one clear primary menu action and one directions action. Surface address and current opening hours near the opening, shorten the route to Visit, and replace the illustrative road grid with a storefront image or verified locator. | Phone-width visitors can immediately find menu, hours, and directions, and those paths pass keyboard and touch checks. |
| P1 · Editorial content and hierarchy | Replace stock slogans with real details, build a small set of signature items, keep one canonical image gallery, and reduce Instagram to a profile link or a concise block of real posts. Give body copy, dietary information, and labels a stronger type hierarchy and consolidate the page's longest gaps. | Each remaining section answers a different visitor question and uses distinct, approved images. |
| P1 · Accessibility and perceived speed | Revisit first-load timing and the cumulative motion, run mobile contrast, zoom, keyboard, and VoiceOver checks, and profile the production page on mobile. Prioritize image and font sizes and graceful offline or remote-image failure states. | A release checklist records manual checks, a repeatable lab baseline, and essential tasks tested across supported browsers. |
| P2 · Maintenance and observability | Document ownership of hours, prices, imagery, and the public data contract. Add CI for lint, typecheck, build, and browser checks. Separate the section-specific motion and styles as the current components grow, and add lightweight production error and data-read visibility. | Content updates and releases have a named path, checks run consistently, and data failures are visible to maintainers. |

Missing launch capabilities are an approved live menu and photo source, a verified contact and location handoff, production monitoring, and an automated release check. Dedicated ordering, reservations, and a CMS are future product decisions. Verify demand and the café workflow before adding them.

## Recommended creative direction

Build around **the café on South First Street**. Open with a real photograph of the storefront, bar, or recognizable window at a specific time of day. Put “Alice Poulain Cafe” and “South First Street, Austin” in the opening copy, then give the park-once visitor, the neighbor, and the person checking the menu immediate practical links. Use a real owner-approved detail or quote in the Story.

Keep burgundy, espresso, cream, Cormorant Garamond, and DM Sans as a base. Reserve expressive italics for a few important moments. Use a compact sans treatment for operational information, a clear serif hierarchy for the menu, and varied composition driven by the subjects of the photos. Keep the printed postcard as one recognizable graphic device. Photograph signs, the bar, and signatures from the real menu at consistent color and exposure, then assign each photo to one editorial purpose.

Let the menu interactions and gallery lightbox do most of the interactive work. Keep one coffee sequence only if its images tell a specific story about the people or process in the café. Edit the rest of the motion for quick, predictable responses to user actions.

## Verification record

- Build, typecheck, lint, and the repository browser suite were run on Node 24.20. The browser suite covers widths 320, 375, 390, 768, 1024, 1440, and 1920 px, menu focus and filtering, mobile navigation, gallery keyboard and swipe, stubbed map load, marquee pause, welcome behavior, an axe scan, and mocked Supabase reads.
- Use `npm test` to reproduce full-size desktop and mobile screenshots under `test-results/`. The two embedded baseline sheets record the pre-fix design from this audit run.
- A separate build with a test `SITE_URL` generated the expected canonical link, absolute social image, Open Graph URL, robots sitemap pointer, and sitemap.
- The interactive browser pane was unavailable. Chromium evidence came from the repository browser suite using installed Chrome. The Google Maps test uses a local request fixture, and the audit did not validate external ordering or Instagram, real café content delivery, or a deployed origin.
