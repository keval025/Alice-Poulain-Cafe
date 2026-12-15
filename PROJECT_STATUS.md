# Alice Poulain Cafe — Production QA

## Release status

The local static build is ready for review on the intended host. The production domain and hosting project still need confirmation. No public deployment was made. The current release serves the café’s published Toast menu and Instagram profile while the in-site menu and gallery have no approved live data source.

## Completed features

- Pre-rendered editorial homepage with a responsive hero, café story, four-chapter photo essay, and Austin postcard.
- Desktop and mobile navigation, keyboard-operable dialogs, reduced-motion layouts, and visible address, price range, regular hours, and directions.
- On-site menu categories, search, dietary filtering, item details, favorites, and Coffee Mood recommendations when published menu data is available.
- Gallery browsing, responsive photos, and keyboard- and touch-operable lightbox when gallery data is available. The public fallback links to Instagram.
- Café structured data, local metadata, social preview, favicon, and robots file. Setting the confirmed `SITE_URL` adds canonical and sitemap metadata.

## Stack and component architecture

| Layer | Technology and responsibilities |
| --- | --- |
| Build | Node.js 24.x, TypeScript, React 19, and Vite 8. `src/prerender.tsx` renders the homepage at build time and `src/main.tsx` hydrates it. `vite.config.ts` validates environment inputs and generates SEO metadata and crawl files. |
| UI | `App.tsx` owns page sections and navigation. `Hero`, `Menu`, `Experience`, `Gallery`, `OpeningHours`, and `Postcard` own feature rendering and behavior. `ui.tsx` contains shared actions, wordmark elements, and the native dialog. |
| Styling and motion | Responsive CSS in feature stylesheets, self-hosted WOFF2 fonts, responsive AVIF and WebP imagery, and the browser Web Animations API. The photo essay timeline and lightbox load on demand. |
| Data | `content.ts` is the source for the business address, price range, external destinations, and editorial image references. `businessHours.ts` supplies the published schedule and Chicago-time status. `data.ts` owns loading, empty, error, and retry states, shared requests, and page-level cache. |
| Verification | Node’s test runner, Playwright using Microsoft Edge, and axe-core. The integration suite injects read-only Supabase fixtures; the production smoke suite uses the built artifact. |

## Supabase integration

The read-only connector reported that the project recorded in the repository, `austin-cafe-demo`, is healthy and has zero tables in the public schema. The checkout has no production Supabase variables or linked Vercel project metadata. A search of the connected Vercel scope found no project matching the repository or site name. A live production connection could therefore not be verified.

Both production readers in `src/cafeSources.ts` are unavailable, so the current build makes no Supabase requests. Fixture tests exercised the anonymous client, restricted column queries, public Storage URLs, loading, error, empty, and retry paths. Synthetic build inputs verified that private keys and incomplete credentials are rejected. The built HTML and client bundles passed the credential-pattern scan. The only environment file found in Git is the placeholder `.env.example`. No database schema or security policy changed.

## Build and testing results

| Check | Result |
| --- | --- |
| `npm run typecheck` | Passed using Node.js 24.20.0. |
| `npm run lint` | Passed with a zero-warning limit. |
| `npm test` | Passed all five opening-hours unit tests and the browser integration suite. Coverage includes ten general viewport widths, six touch widths, three short landscape cases, keyboard interactions, and axe checks. |
| `npm run build` | Passed and generated statically rendered HTML, CSS, JavaScript, public assets, and robots metadata in `dist/`. |
| `npm run test:production` | Passed with the default configuration and again with a sample `SITE_URL`. It checked pre-rendered content with JavaScript disabled, clean hydration and console, all rendered internal fragments, responsive image candidates, and page overflow at 320, 390, 820, and 1440 px. The sample-domain build also confirmed canonical and sitemap output. The final artifact was rebuilt with the default configuration. |

### Visitor journeys

| Journeys | What was exercised |
| --- | --- |
| Open the homepage and navigate to Menu | Static and hydrated production HTML, keyboard activation of the Menu anchor, and the intended Toast link. |
| Change menu category, search, and open details | Labeled sample and synthetic records, accented search, category and dietary filters, empty search and reset, desktop details, mobile sheets, and focus restoration. |
| Browse the gallery and open the lightbox | Sample gallery and public Storage fixtures, zoom, keyboard navigation, swipe, missing photos, and focus restoration. |
| Find the café and click Get Directions | Production visit anchor and rendered address. The directions link opened a new tab with the full address in the Google Maps destination. |
| Open Instagram | Production profile link opened the intended new-tab URL. Directions and Instagram navigations used controlled browser responses to verify the destinations independently of third-party availability. |
| Use mobile navigation | Open, Escape to close, focus return, and internal section navigation using touch and keyboard. |
| Encounter a data failure | A mocked HTTP failure showed the menu fallback and retry. The retry recovered the menu, and missing Storage images produced the expected photo fallback. Empty responses were also exercised. |

The address and posted regular hours were checked against the public Toast listing. [Published Toast listing](https://toast.app/r/alice-poulain-cafe-2214-south-1st-street/order)

## Performance

The default build emits 5.12 kB gzip for HTML, 74.78 kB for initial JavaScript, and 11.55 kB for initial CSS. The deferred essay and lightbox JavaScript are 1.18 kB and 1.24 kB gzip respectively. These are build sizes, separate from production CDN transfer and field timings.

A single local mobile Lighthouse 13.8.0 run against the final build in Edge measured Performance **98**, Accessibility **100**, Best Practices **100**, and SEO **100**. Largest Contentful Paint was **2.21 s**, Cumulative Layout Shift was **0.020**, and Total Blocking Time was **119 ms**. These are simulated lab results. Field INP remains unmeasured. The raw report is in `test-results/lighthouse-release-qa-mobile-1.json`.

## Business information and placeholder assets

- The site has the supplied business name, Austin street address, Instagram profile, typical price range, and the published regular schedule. A verified production domain, holiday exceptions, and an owner-approved local menu and gallery are outstanding. A café phone number is not published on this site.
- Production still uses labeled illustrative café images for the hero, story and essay, an illustrated skyline for the postcard, and a hero-derived social preview. The demo also uses sample photography and menu prices. See the replacement matrix in [Deployment and content maintenance](DEPLOYMENT.md#replace-placeholder-artwork).
- The published-menu handoff and Instagram link depend on third-party services. Browser behavior was verified in Chromium/Edge. Live hosting behavior, real-user performance, Safari, Firefox, physical devices, and screen-reader coverage remain outside this run.

## Local commands and deployment

```sh
npm ci
npm run dev
npm run typecheck
npm run lint
npx playwright install chromium
npm test
npm run build
npm run test:production
npm run preview
```

On Vercel, use the repository root, the Vite preset, Node.js 24.x, `npm ci`, `npm run build`, and output directory `dist/`. Set the confirmed `SITE_URL` before the production build and validate a protected preview before public release. Leave the Supabase variables blank until approved sources are implemented. The [deployment guide](DEPLOYMENT.md) contains release checks, environment settings, and instructions for changing business content.
