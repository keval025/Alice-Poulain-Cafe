import { createServer, defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { isPublicKey, legacyKeyRole, projectOrigin } from './src/publicConfig.ts'
import { cafe, cafeAddress } from './src/content.ts'
import { heroLandscape, heroPortraitAvif } from './src/heroImage.ts'

export default defineConfig(({ mode, command, isPreview }) => {
  const env = loadEnv(mode, process.cwd(), '')
  for (const [name, value] of Object.entries(env)) {
    const candidate = value.trim()
    if (name.startsWith('VITE_') && candidate && (candidate.startsWith('sb_secret_') ||
      legacyKeyRole(candidate) === 'service_role' || /VITE_.*SUPABASE.*(?:SECRET|SERVICE_ROLE)/i.test(name))) {
      throw new Error('Move private Supabase credentials out of VITE_ environment variables.')
    }
  }
  for (const key of [env.VITE_SUPABASE_PUBLISHABLE_KEY, env.VITE_SUPABASE_ANON_KEY]) {
    if (key?.trim() && !isPublicKey(key.trim())) throw new Error('Use a Supabase publishable key or legacy anon key for VITE_SUPABASE credentials.')
  }
  const url = env.VITE_SUPABASE_URL?.trim()
  const origin = url ? projectOrigin(url) : undefined
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() || env.VITE_SUPABASE_ANON_KEY?.trim()
  if (url && !origin) {
    throw new Error('Use the HTTPS Supabase project origin for VITE_SUPABASE_URL.')
  }
  if (Boolean(origin) !== Boolean(key)) {
    throw new Error('Set both the Supabase project URL and public key, or leave both unset.')
  }
  const site = env.SITE_URL?.trim()
  const configuredSite = site ? new URL(site) : undefined
  if (configuredSite && (!['https:', 'http:'].includes(configuredSite.protocol) ||
    configuredSite.username || configuredSite.password || configuredSite.pathname !== '/' || configuredSite.search || configuredSite.hash)) {
    throw new Error('SITE_URL must be the production origin, such as https://example.com.')
  }
  const homepage = configuredSite?.href
  const defines = {
    'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(origin ?? ''),
    'import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY': JSON.stringify(key ?? ''),
    'import.meta.env.CAFE_DEV_SAMPLES': JSON.stringify(command === 'serve' && !isPreview),
  }

  return {
    envPrefix: [],
    define: defines,
    plugins: [
      react(),
      {
        name: 'site-seo',
        async transformIndexHtml(html) {
          if (command === 'build') {
            const renderer = await createServer({
              configFile: false,
              mode,
              define: defines,
              plugins: [react()],
              server: { middlewareMode: true, hmr: false, watch: null },
            })
            try {
              const { renderHome } = await renderer.ssrLoadModule('/src/prerender.tsx')
              html = html.replace('<!--app-html-->', () => renderHome())
            } finally {
              await renderer.close()
            }
          }
          const business = {
            '@context': 'https://schema.org',
            '@type': 'CafeOrCoffeeShop',
            name: cafe.name,
            address: {
              '@type': 'PostalAddress',
              streetAddress: cafeAddress[0],
              addressLocality: 'Austin',
              addressRegion: 'TX',
              postalCode: '78704',
              addressCountry: 'US',
            },
            priceRange: cafe.priceRange,
            sameAs: [cafe.instagram],
            url: homepage,
          }
          const meta = (key: string, content: string) => ({
            tag: 'meta',
            attrs: { [key.startsWith('og:') ? 'property' : 'name']: key, content },
            injectTo: 'head' as const,
          })
          const alt = 'Illustrated café counter with a brass espresso machine and pastries'
          const image = homepage ? new URL('images/social-preview.jpg', homepage).href : '/images/social-preview.jpg'
          return {
            html,
            tags: [
              ...[{ ...heroLandscape, type: 'image/webp' }, heroPortraitAvif].map(({ media, srcSet, sizes, type }) => ({
                tag: 'link',
                attrs: { rel: 'preload', as: 'image', type, media, imagesrcset: srcSet, imagesizes: sizes, fetchpriority: 'high' },
                injectTo: 'head' as const,
              })),
              { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(business).replaceAll('<', '\\u003c'), injectTo: 'head' },
              meta('og:image', image),
              meta('og:image:type', 'image/jpeg'),
              meta('og:image:width', '1200'),
              meta('og:image:height', '630'),
              meta('og:image:alt', alt),
              meta('twitter:image', image),
              meta('twitter:image:alt', alt),
              ...(homepage ? [
                { tag: 'link', attrs: { rel: 'canonical', href: homepage }, injectTo: 'head' as const },
                meta('og:url', homepage),
              ] : []),
            ],
          }
        },
        generateBundle() {
          if (homepage) {
            const url = homepage.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
            this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' + url + '</loc></url></urlset>\n' })
          }
          this.emitFile({ type: 'asset', fileName: 'robots.txt', source: 'User-agent: *\nAllow: /\n' + (homepage ? 'Sitemap: ' + new URL('sitemap.xml', homepage).href + '\n' : '') })
        },
      },
    ],
  }
})
