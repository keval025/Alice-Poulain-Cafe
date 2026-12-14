import type { Database } from './database.types'
import { isPublicKey, projectOrigin } from './publicConfig'

export function publicClient<Schema = Database>() {
  let request: ReturnType<typeof create> | undefined

  async function create() {
    const origin = projectOrigin(import.meta.env.VITE_SUPABASE_URL)
    const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
    if (!origin || !key || !isPublicKey(key)) throw new Error('Supabase public configuration is missing or invalid.')
    const { createClient } = await import('@supabase/supabase-js')
    return createClient<Schema>(origin, key, {
      accessToken: async () => null,
      db: { timeout: 10_000 },
    })
  }

  return () => request ??= create().catch((error) => {
    request = undefined
    throw error
  })
}

export const getCafeClient = publicClient()

export function publicImageUrl(value: unknown, storage?: { origin: string; bucket: string }) {
  if (typeof value !== 'string') return
  const path = value.trim()
  if (!path || path.includes('\\') || [...path].some((character) => character < ' ' || character === '\x7f')) return

  if (/^https:\/\//i.test(path)) {
    try {
      const url = new URL(path)
      if (url.username || url.password) return
      if (url.pathname.startsWith('/storage/v1/') &&
        (!/^\/storage\/v1\/(?:object|render\/image)\/public\/[^/]+\/.+/.test(url.pathname) || url.searchParams.has('token'))) return
      return url.href
    } catch {
      return undefined
    }
    return
  }

  if (!storage || /^[a-z][\da-z+.-]*:/i.test(path)) return
  const origin = projectOrigin(storage.origin)
  if (!origin || !/^[\w.-]+$/.test(storage.bucket) || storage.bucket === '.' || storage.bucket === '..') return
  const segments = path.split('/')
  if (segments.some((segment) => !segment || segment === '.' || segment === '..')) return
  try {
    return origin + '/storage/v1/object/public/' + [storage.bucket, ...segments].map(encodeURIComponent).join('/')
  } catch {
    return undefined
  }
}
