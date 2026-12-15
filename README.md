# Alice Poulain Cafe

An editorial café website built with React, TypeScript, and Vite. The application uses browser-native scroll, CSS and Web Animations for most motion, Lucide for icons, and the Supabase JavaScript client for optional read-only data.

## Development

Use Node.js 24.x and npm. In Windows PowerShell, use `npm.cmd` in place of `npm` if script execution is disabled.

| Command | Purpose |
| --- | --- |
| `npm ci` | Install the locked dependencies |
| `npm run dev` | Serve the site locally with hot reload |
| `npm run lint` | Run ESLint and the React Hooks rules |
| `npm run typecheck` | Check the TypeScript source |
| `npm run build` | Create the static production site in `dist/` |
| `npm run preview` | Preview the production build |
| `npx playwright install chromium` | Install the browser for local tests |
| `npm test` | Run opening-hours, viewport, interaction, and accessibility checks and save screenshots under `test-results/` |
| `npm run test:production` | Verify the current `dist/` build in Chromium after running `npm run build` |
| `node --test tests/business-hours.test.mjs` | Run only the opening-hours checks |

The mobile browser checks cover touch layouts at 320, 375, 390, 414, 768, and 1024 pixels, plus three short landscape viewports. Review captures for the hero, navigation, menu details, and lightbox are saved in `test-results/mobile-review/`. Both browser scripts use the Playwright Chromium installation by default. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to a local Chromium or Edge executable to use that browser instead.

## Source and assets

- `src/App.tsx` renders the homepage sections. `src/Experience.tsx` and `src/experience.css` define the four-chapter café story and its stacked layout.
- `src/Menu.tsx`, `src/MenuPreview.tsx`, and `src/menu.css` provide the menu filters, desktop photo preview, featured items, and item detail dialog.
- `src/CoffeeMood.tsx` and `src/coffee-mood.css` provide the optional menu discovery panel.
- `src/Gallery.tsx` and `src/gallery.css` lay out the gallery and Instagram link. `src/GalleryImage.tsx` handles responsive sources and failed images. `src/Lightbox.tsx` handles full-screen browsing, zoom, and swipe gestures.
- `src/Postcard.tsx` and `src/postcard.css` provide the illustrated Visit postcard, its two faces, and the address copy and sharing controls.
- `src/ui.tsx` contains shared controls and the accessible native dialog. `src/styles.css` contains the design tokens and responsive layout.
- `src/motion.ts` and `src/motion.css` provide shared reveal, navigation, and pointer behavior. `src/scrollEssay.ts` contains the browser-native desktop photo essay timeline, loaded near the section.
- `src/content.ts` contains business details, development samples, and image references. `src/businessHours.ts` contains the regular schedule and Chicago-time status calculation.
- `public/images/editorial-*` contains the current hero and story photographs and their responsive variants, plus the 1200 × 630 social JPEG. When replacing the hero, update `src/heroImage.ts` and the social image reference in `vite.config.ts`. The café essay still uses labeled illustrations, and the postcard uses `austin-postcard.webp` and a smaller WebP variant.
- The hero photograph is by Inc inductgroup and the story photograph is by Lx1. Both are editorial images sourced under the Unsplash License. [Hero photograph](https://unsplash.com/photos/a-croissant-and-a-cup-of-coffee-on-a-table-RxMActpuDzE) · [Story photograph](https://unsplash.com/photos/pastry-with-fruit-and-a-fork-on-a-marble-table-msIyM3yxcHk) · [Unsplash License](https://unsplash.com/license)
- `public/images/gallery/` contains 360-pixel WebP variants of the bundled gallery and Instagram assets. Update these alongside their originals and update the intrinsic dimensions in `src/GalleryImage.tsx` when replacing the bundled photos. A configured gallery uses the supplied image files.
- Cormorant Garamond, DM Sans, and La Belle Aurore are self-hosted as WOFF2 under their SIL Open Font Licenses in `public/fonts/`. The Cormorant and DM Sans files cover Latin and Latin Extended text. Other scripts use the system font fallback. The postcard uses [La Belle Aurore](https://fonts.google.com/specimen/La+Belle+Aurore) for its handwritten lettering.

## Supabase

The read-only audit on December 14, 2026 inspected `austin-cafe-demo` (`sfnekyozqxuqyfqtaapy`), the project recorded in this repository. PostgreSQL catalogs and generated TypeScript types confirmed zero public tables, columns, views, or functions. The project had zero Storage buckets and zero policies on public relations or Storage buckets and objects. The anonymous Storage API returned an empty bucket list. The Data API root returned HTTP 401 and required a secret key for the schema document. With no public café relations, there were no café rows or column grants to test through the anonymous Data API. The checkout had no configured Supabase environment variables, so the deployment’s project reference could not be confirmed.

`src/database.types.ts` reflects the verified public schema. `src/cafeSources.ts` declares the menu and gallery readers as unavailable until a public data source exists. The site uses an anonymous-only client with no sign-in flow, URL session detection, or persisted session. The audit did not inspect Auth users or customer records.

| Data | Production behavior |
| --- | --- |
| Menu categories and items | Links to the café’s published Toast menu. Local menu filters require published rows. |
| Featured products | The favorites section requires published items explicitly marked as featured. |
| Gallery images | The gallery appears when a public source is available. The café’s Instagram link remains available without a configured gallery. Bundled editorial artwork is labeled as illustrative. |
| Café information and opening hours | Shows the published address and regular weekly schedule. The status uses `America/Chicago` and updates at minute boundaries and when the page becomes active. |
| Announcements and seasonal specials | Sections are omitted until a public data source is verified. |

The regular weekly schedule and address come from the café’s [Toast listing](https://toast.app/r/alice-poulain-cafe-2214-south-1st-street/order). The status requires all seven days, accounts for shifts that cross midnight, and uses Chicago’s daylight saving rules. Holiday and temporary exceptions require a separate verified source. The Visit section links to the published hours.

When the existing backend provides approved public data, confirm the project reference, regenerate the public database types, and add readers in `src/cafeSources.ts` with explicit typed column selections. Verify access with the anonymous role and the existing grants and policies. Use `.env.local` or deployment settings for `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (or `VITE_SUPABASE_ANON_KEY` for a legacy anon key). Configure the HTTPS project origin and public key together. Vite forwards only the validated origin and public key to the data client. [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys)

The image resolver accepts HTTPS image URLs and relative object paths in a verified public bucket. Signed and authenticated Supabase Storage URLs are rejected. The menu and gallery show an image placeholder if the object fails to load. [Supabase Storage buckets](https://supabase.com/docs/guides/storage/buckets/fundamentals)

`src/data.ts` starts configured reads during browser idle time with a short deadline, shares in-flight requests, and caches successful results, including empty responses, until the page reloads. Configured sources report loading, empty, and retryable error states independently. The Supabase Data API client sets a request timeout. Sample menu and gallery records are available only when running the development server. Browser tests inject synthetic sources to exercise this behavior.

The menu builds its dietary filter from the labels supplied in `dietary`. Desktop previews load near the menu and crossfade after the incoming photo decodes. The mobile detail sheet requests its photograph on open.

Coffee Mood uses the same published menu response. It matches complete category labels against the list in `src/CoffeeMood.tsx` after normalizing case, spacing, and hyphens. Each supported mood shows up to three items in menu order. The panel stays hidden for the development demo, unavailable data, and menus without recognized categories.

## Deployment

The production build pre-renders the homepage to HTML using `src/prerender.tsx`. The entry point hydrates that HTML to enable interactive features. Serve the contents of `dist/` at the site root.

Set `SITE_URL` to the production origin before building. This adds the canonical URL, absolute social image URLs, `sitemap.xml`, and the sitemap entry in `robots.txt`.

[Deployment and release checks](DEPLOYMENT.md) cover Vercel, configuration, approved asset replacement, and business content updates. [Project status](PROJECT_STATUS.md) records the current verification results and remaining limitations.
