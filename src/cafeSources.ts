import type { MenuItem, Photo } from './content'

// The inspected public schema has no café data sources.
export const readMenu: (() => Promise<MenuItem[]>) | undefined = undefined
export const readGallery: (() => Promise<Photo[]>) | undefined = undefined
