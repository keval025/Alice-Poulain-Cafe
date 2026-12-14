# Alice Poulain Cafe

An editorial café website built with React, TypeScript, and Vite. The application uses browser-native scroll, CSS and Web Animations for most motion, Lucide for icons, and the Supabase JavaScript client for optional read-only data.

## Development

Use Node.js 24 or later. In Windows PowerShell, use `npm.cmd` in place of `npm` if script execution is disabled.

| Command | Purpose |
| --- | --- |
| `npm ci` | Install the locked dependencies |
| `npm run dev` | Serve the site locally with hot reload |
| `npm run lint` | Run ESLint and the React Hooks rules |
| `npm run typecheck` | Check the TypeScript source |
| `npm run build` | Create the static production site in `dist/` |
| `npm run preview` | Preview the production build |
| `npx playwright install chromium` | Install the browser for local tests |
| `npm test` | Run the viewport, interaction, and accessibility checks and save screenshots under `test-results/` |

## Source and assets

- `src/App.tsx` renders the homepage sections. `src/Experience.tsx` and `src/experience.css` define the four-chapter café story and its stacked layout.
- `src/Menu.tsx`, `src/MenuPreview.tsx`, and `src/menu.css` provide the menu filters, desktop photo preview, featured items, and item detail dialog.
- `src/Gallery.tsx` and `src/gallery.css` lay out the gallery and curated Instagram strip. `src/GalleryImage.tsx` handles responsive sources and failed images. `src/Lightbox.tsx` handles full-screen browsing, zoom, and swipe gestures.
- `src/Postcard.tsx` and `src/postcard.css` provide the illustrated Visit postcard, its two faces, and the address, directions, and sharing controls.
- `src/ui.tsx` contains shared controls and the accessible native dialog. `src/styles.css` contains the design tokens and responsive layout.
- `src/motion.ts` and `src/motion.css` provide shared reveal, navigation, and pointer behavior. `src/scrollEssay.ts` contains the desktop photo essay timeline, loaded on demand with GSAP ScrollTrigger.
- `src/content.ts` contains business details, sample menu content, and image references. Published hours come from the café’s [Toast listing](https://toast.app/r/alice-poulain-cafe-2214-south-1st-street/order). Holiday changes can be confirmed there.
- `public/images/` contains generated WebP placeholders. Replace `hero.webp`, `hero-small.webp`, `window.webp`, `coffee.webp`, `pastry.webp`, `pour.webp`, `gallery-room.webp`, `espresso.webp`, `powdered-pastries.webp`, and `shared-coffee.webp` with approved café photography. The postcard uses an illustrated Austin view in `austin-postcard.webp`. Update image descriptions in `src/content.ts` and the postcard when replacing images. Keep the hero filenames for social sharing metadata.
- `public/images/gallery/` contains 360-pixel WebP variants of the bundled gallery and Instagram assets. Update these alongside their originals and update the intrinsic dimensions in `src/GalleryImage.tsx` when replacing the bundled photos. A configured gallery uses the supplied image files.
- Cormorant Garamond, DM Sans, and La Belle Aurore are self-hosted under their SIL Open Font Licenses in `public/fonts/`. The postcard uses [La Belle Aurore](https://fonts.google.com/specimen/La+Belle+Aurore) for its handwritten lettering.

## Supabase

The inspected `austin-cafe-demo` project has no café tables or Storage buckets. The site defaults to the labeled sample menu and illustrative gallery. When your existing approved public sources are available, copy `.env.example` to `.env.local` and set the project URL, a publishable key, and the respective table or view names. Use the existing anonymous read policies. The frontend performs read-only requests and caches each result for the page session. A configured source reports loading, empty, or retryable error states independently.

The data adapter in `src/data.ts` expects these field names. Adjust the explicit selectors and normalization there if your existing schema uses different names.

| Source | Fields |
| --- | --- |
| Menu | `id`, `sort_order`, `name`, `category`, `description`, `price` (USD), `image_path`, `dietary` (text array), `ingredients`, `featured` (boolean) |
| Gallery | `id`, `sort_order`, `image_path`, `alt`, `caption` |

Photo paths may be HTTPS URLs or object paths in the configured public Storage bucket. Keep secret and service-role keys in server-side configuration.

The menu builds its dietary filter from the labels supplied in `dietary`. Desktop previews load near the menu and crossfade after the incoming photo decodes. The mobile detail sheet requests its photograph on open.

## Deployment

Set `SITE_URL` to the production origin before building to generate the canonical tag, absolute Open Graph image, and sitemap link in `robots.txt`. The build generates `sitemap.xml` when the production origin is supplied. Serve the contents of `dist/` at the site root.
