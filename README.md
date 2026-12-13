# Alice Poulain Cafe

An editorial café website built with React, TypeScript, and Vite. The application uses browser-native scroll, CSS and Web Animations for motion, Lucide for icons, and the Supabase JavaScript client for optional read-only data.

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

- `src/App.tsx` renders the navigation, hero, story, scroll experience, postcard, visit information, and footer.
- `src/Menu.tsx` and `src/Gallery.tsx` provide the interactive menu, featured items, lightbox, and Instagram links.
- `src/ui.tsx` contains shared controls and the accessible native dialog. `src/styles.css` contains the design tokens and responsive layout.
- `src/content.ts` contains business details, sample menu content, and image references. Published hours come from the café’s [Toast listing](https://toast.app/r/alice-poulain-cafe-2214-south-1st-street/order). Holiday changes can be confirmed there.
- `public/images/` contains generated WebP placeholders. Replace `hero.webp`, `hero-small.webp`, `window.webp`, `coffee.webp`, `pastry.webp`, `pour.webp`, `gallery-room.webp`, `espresso.webp`, `powdered-pastries.webp`, and `shared-coffee.webp` with approved café photography. The postcard uses an illustrated Austin view in `austin-postcard.webp`. Update image descriptions in `src/content.ts` and the postcard when replacing images. Keep the hero filenames for social sharing metadata.
- Cormorant Garamond and DM Sans are self-hosted under their SIL Open Font Licenses in `public/fonts/`.

## Supabase

The inspected `austin-cafe-demo` project has no café tables or Storage buckets. The site defaults to the labeled sample menu and illustrative gallery. When your existing approved public sources are available, copy `.env.example` to `.env.local` and set the project URL, a publishable key, and the respective table or view names. Use the existing anonymous read policies. The frontend performs read-only requests and caches each result for the page session. A configured source reports loading, empty, or retryable error states independently.

The data adapter in `src/data.ts` expects these field names. Adjust the explicit selectors and normalization there if your existing schema uses different names.

| Source | Fields |
| --- | --- |
| Menu | `id`, `sort_order`, `name`, `category`, `description`, `price` (USD), `image_path`, `dietary` (text array), `ingredients`, `featured` (boolean) |
| Gallery | `id`, `sort_order`, `image_path`, `alt`, `caption` |

Photo paths may be HTTPS URLs or object paths in the configured public Storage bucket. Keep secret and service-role keys in server-side configuration.

## Deployment

Set `SITE_URL` to the production origin before building to generate the canonical tag, absolute Open Graph image, and sitemap link in `robots.txt`. The build generates `sitemap.xml` when the production origin is supplied. Serve the contents of `dist/` at the site root.
