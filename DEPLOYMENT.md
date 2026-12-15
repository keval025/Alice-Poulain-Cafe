# Deployment and content maintenance

## Build configuration

The repository contains a Vite static site. `vercel.json` sets the Vite preset, runs `npm ci` and `npm run build`, and publishes `dist/`. The repository root is the project root. The Node engine in `package.json` pins the build to 24.x. The same artifact can be served at the root of another static host. Homepage navigation uses URL fragments, so the project needs no SPA catch-all rewrite. [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite) · [Vercel Node versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)

| Variable | When to set it |
| --- | --- |
| `SITE_URL` | Set the confirmed HTTPS production origin, with no path, query or fragment. The build uses it for the canonical URL, structured data, absolute social image URLs, sitemap, and robots sitemap reference. |
| `VITE_SUPABASE_URL` | Leave blank while the read-only café sources are unavailable. For an approved integration, set the HTTPS Supabase project origin. |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Set alongside the Supabase origin once the readers are implemented. A legacy `VITE_SUPABASE_ANON_KEY` can substitute for the publishable key. Only a browser-safe key belongs in these variables. [Supabase API key types](https://supabase.com/docs/guides/getting-started/api-keys) |

Use `.env.local` for local values or the hosting dashboard for deployed values. `.env.example` is a template. Vite exports only the validated public Supabase connection settings and the sample-content flag. A development server shows labeled examples. A production build contains the public menu link and Instagram fallback until approved sources are implemented.

## Release procedure

1. Run `npm ci`, `npm run typecheck`, `npm run lint`, and `npm test` with Node 24.x. Run `npx playwright install chromium` once per testing environment if needed.
2. Build with the confirmed production `SITE_URL` and run `npm run test:production` against that artifact. `npm run preview` serves the same artifact locally for manual checks.
3. After release approval, import or link the repository in Vercel and set the production variables. Use a protected preview to verify the mobile masthead, menu handoff, address and hours, directions, Instagram, and errors before assigning the production domain. Review Git integration settings before linking a production branch because pushes to that branch can trigger deployment. [Vercel deployments](https://vercel.com/docs/deployments)
4. On the approved domain, confirm that `/`, `/robots.txt`, `/sitemap.xml`, the favicon, and the social preview image resolve. Check the canonical URL and run a mobile browser smoke test on the live site. If a release regresses, restore the last known good deployment from the hosting dashboard.

## Replace placeholder artwork

Use café-approved photos or illustrations, and keep illustrative captions when an image does not depict the actual site. Write alternative text for what the replacement shows.

| Asset | Where to update it |
| --- | --- |
| Hero photograph | Replace the `editorial-hero-*` AVIF and WebP variants in `public/images/`. Update matching paths, sizes, and width descriptors in `src/heroImage.ts`. Check the dimensions, crop, alt text, and credit in `src/Hero.tsx` and `src/hero.css`. |
| Story and café essay | Update the story’s `editorial-story-*` images and caption in `src/App.tsx`. For the essay, replace the existing originals and 360 px derivatives under `public/images/gallery/`. Update photo descriptions in `src/content.ts` and dimensions in `src/Experience.tsx` and `src/GalleryImage.tsx` when proportions change. |
| Austin postcard | Replace the 1000 px and 560 px WebP versions together. Update the dimensions, text description, visible imprint, and crop in `src/Postcard.tsx` and `src/postcard.css`. |
| Link preview and favicon | Replace the 1200 × 630 JPEG at `public/images/editorial-social.jpg` and update its alt text in `vite.config.ts`. Keep `public/favicon.svg` and its link in `index.html` in sync. |

Rebuild after replacing assets. Run the production smoke check and view the revised crops on a phone and a wide desktop.

## Update business content

- Edit the business name, address, price range, Instagram, and Toast destination in `src/content.ts`. The footer, structured address, directions URL, and postcard draw from the shared address. When the name or city changes, also update the page title and social descriptions in `index.html` and check the visible copy.
- Edit the regular schedule in `src/businessHours.ts` against the café’s published hours. The displayed ranges and open status use the same schedule. Verify the time zone if the location changes. The regular schedule has no holiday feed. [Published Toast listing](https://toast.app/r/alice-poulain-cafe-2214-south-1st-street/order)
- Update approved menu and gallery data through the business’s published channels. Local filters and lightbox content require approved read-only readers in `src/cafeSources.ts` and matching generated database types. The development samples in `src/content.ts` illustrate the interface and are excluded from production.
