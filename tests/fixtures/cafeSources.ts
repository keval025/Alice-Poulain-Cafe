import type { MenuItem, Photo } from '../../src/content'
import { publicClient, publicImageUrl } from '../../src/supabase'

// Synthetic sources intercepted by Playwright. Never part of the production build.
type FixtureTable = {
  Row: Record<string, unknown>
  Insert: never
  Update: never
  Relationships: []
}
type FixtureDatabase = {
  public: {
    Tables: { public_menu: FixtureTable; public_gallery: FixtureTable }
    Views: Record<never, never>
    Functions: Record<never, never>
  }
}

const client = publicClient<FixtureDatabase>()
const storage = { origin: 'https://cafe-fixture.supabase.co', bucket: 'cafe' }

const optionalText = (value: unknown) => typeof value === 'string' ? value : undefined

export async function readMenu(): Promise<MenuItem[]> {
  const supabase = await client()
  const { data, error } = await supabase.from('public_menu')
    .select('id,name,category,description,price,image_path,dietary,ingredients,featured').order('sort_order').order('id')
  if (error) throw error
  return data.flatMap((row) => {
    const amount = typeof row.price === 'number' || typeof row.price === 'string' && row.price.trim() ? Number(row.price) : NaN
    if (typeof row.name !== 'string' || typeof row.category !== 'string' || !Number.isFinite(amount) || amount < 0) return []
    return [{
      id: String(row.id), name: row.name, category: row.category, price: amount,
      description: optionalText(row.description), image: publicImageUrl(row.image_path, storage),
      ingredients: optionalText(row.ingredients), featured: row.featured === true,
      dietary: Array.isArray(row.dietary) ? row.dietary.filter((item): item is string => typeof item === 'string') : undefined,
    }]
  })
}

export async function readGallery(): Promise<Photo[]> {
  const supabase = await client()
  const { data, error } = await supabase.from('public_gallery')
    .select('id,image_path,alt,caption').order('sort_order').order('id')
  if (error) throw error
  return data.flatMap((row) => {
    const src = publicImageUrl(row.image_path, storage)
    return src ? [{ src, alt: optionalText(row.alt) || 'Alice Poulain Cafe gallery photograph', caption: optionalText(row.caption) || '' }] : []
  })
}
