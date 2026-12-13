import { useEffect, useState } from 'react'
import { gallery, sampleMenu, type MenuItem, type Photo } from './content'

type Result<T> = { status: 'loading' | 'demo' | 'ready' | 'error'; items: T[] }
type Source<T> = { initial: Result<T>; get: () => Promise<T[]> }

const env = import.meta.env
const url = env.VITE_SUPABASE_URL
const key = env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY
const menuTable = env.VITE_SUPABASE_MENU_TABLE
const galleryTable = env.VITE_SUPABASE_GALLERY_TABLE
const bucket = env.VITE_SUPABASE_IMAGE_BUCKET

let clientRequest: Promise<import('@supabase/supabase-js').SupabaseClient> | undefined

function isPublicKey(value: string) {
  if (value.startsWith('sb_publishable_')) return true
  try {
    const payload = value.split('.')[1]
    return JSON.parse(atob(payload.replaceAll('-', '+').replaceAll('_', '/'))).role === 'anon'
  } catch {
    return false
  }
}

function client() {
  return clientRequest ??= import('@supabase/supabase-js').then(({ createClient }) => {
    if (!url || !key || !isPublicKey(key)) throw new Error('Supabase public configuration is missing or invalid.')
    return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } })
  }).catch((error) => {
    clientRequest = undefined
    throw error
  })
}

async function read<T>(table: string, columns: string, parse: (row: Record<string, unknown>, image: (path: unknown) => string | undefined) => T | undefined) {
  const supabase = await client()
  const { data, error } = await supabase.from(table).select(columns).order('sort_order').order('id')
  if (error) throw error

  function image(path: unknown) {
    if (typeof path !== 'string' || !path.trim()) return undefined
    if (/^https:\/\//i.test(path)) return path
    if (!bucket || path.startsWith('/') || /^[a-z][a-z\d+.-]*:/i.test(path)) return undefined
    return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl
  }

  return (data as unknown as Record<string, unknown>[]).flatMap((row) => {
    const item = parse(row, image)
    return item ? [item] : []
  })
}

const optionalText = (value: unknown) => typeof value === 'string' ? value : undefined

function fetchMenu() {
  return read<MenuItem>(menuTable, 'id,name,category,description,price,image_path,dietary,ingredients,featured', (row, image) => {
    const amount = typeof row.price === 'number' || typeof row.price === 'string' && row.price.trim() ? Number(row.price) : NaN
    if (typeof row.name !== 'string' || typeof row.category !== 'string' || !Number.isFinite(amount) || amount < 0) return
    return {
      id: String(row.id), name: row.name, category: row.category, price: amount,
      description: optionalText(row.description), image: image(row.image_path),
      ingredients: optionalText(row.ingredients), featured: row.featured === true,
      dietary: Array.isArray(row.dietary) ? row.dietary.filter((item): item is string => typeof item === 'string') : undefined,
    }
  })
}

function fetchGallery() {
  return read<Photo>(galleryTable, 'id,image_path,alt,caption', (row, image) => {
    const src = image(row.image_path)
    if (!src) return
    return { src, alt: optionalText(row.alt) || 'Alice Poulain Cafe gallery photograph', caption: optionalText(row.caption) || '' }
  })
}

function source<T>(configured: boolean, fallback: T[], fetch: () => Promise<T[]>): Source<T> {
  let cached: Promise<T[]> | undefined
  const initial: Result<T> = configured ? { status: 'loading', items: [] } : { status: 'demo', items: fallback }
  return { initial, get: () => cached ??= fetch().catch((error) => { cached = undefined; throw error }) }
}

const menu = source(Boolean(menuTable), sampleMenu, fetchMenu)
const pictures = source(Boolean(galleryTable), gallery, fetchGallery)

function useSource<T>(source: Source<T>) {
  const [result, setResult] = useState(source.initial)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (source.initial.status !== 'loading') return
    let active = true
    source.get().then(
      (items) => { if (active) setResult({ status: 'ready', items }) },
      () => { if (active) setResult({ status: 'error', items: [] }) },
    )
    return () => { active = false }
  }, [source, attempt])

  return {
    ...result,
    retry() {
      setResult(source.initial)
      setAttempt((value) => value + 1)
    },
  }
}

export const useMenu = () => useSource(menu)
export const useGallery = () => useSource(pictures)
