import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  for (const [name, value] of Object.entries(env)) {
    if (name.startsWith('VITE_') && (value.startsWith('sb_secret_') || /VITE_.*SUPABASE.*(?:SECRET|SERVICE_ROLE)/i.test(name)) && value) {
      throw new Error('Move private Supabase credentials out of VITE_ environment variables.')
    }
  }
  for (const key of [env.VITE_SUPABASE_PUBLISHABLE_KEY, env.VITE_SUPABASE_ANON_KEY]) {
    if (!key || key.startsWith('sb_publishable_')) continue
    let role: string | undefined
    try { role = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString()).role } catch { /* Invalid key. */ }
    if (role !== 'anon') throw new Error('Use a Supabase publishable key or legacy anon key for VITE_SUPABASE credentials.')
  }
  const site = env.SITE_URL?.trim()
  const homepage = site ? new URL('/', site) : null

  return {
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
