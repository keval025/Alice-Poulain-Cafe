import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { isPublicKey, legacyKeyRole, projectOrigin } from './src/publicConfig.ts'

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
  const homepage = site ? new URL('/', site) : null

  return {
    envPrefix: [],
    define: {
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(origin ?? ''),
      'import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY': JSON.stringify(key ?? ''),
      'import.meta.env.CAFE_DEV_SAMPLES': JSON.stringify(command === 'serve' && !isPreview),
    },
    plugins: [
      react(),
      {
        name: 'site-seo',
        transformIndexHtml(html) {
          if (!homepage) return html
          return {
            html: html.replace('content="/images/hero.webp"', 'content="' + new URL('images/hero.webp', homepage).href + '"'),
            tags: [
              { tag: 'link', attrs: { rel: 'canonical', href: homepage.href }, injectTo: 'head' },
              { tag: 'meta', attrs: { property: 'og:url', content: homepage.href }, injectTo: 'head' },
            ],
          }
        },
        generateBundle() {
          if (homepage) {
            const url = homepage.href.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
            this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' + url + '</loc></url></urlset>\n' })
          }
          this.emitFile({ type: 'asset', fileName: 'robots.txt', source: 'User-agent: *\nAllow: /\n' + (homepage ? 'Sitemap: ' + new URL('sitemap.xml', homepage).href + '\n' : '') })
        },
      },
    ],
  }
})
