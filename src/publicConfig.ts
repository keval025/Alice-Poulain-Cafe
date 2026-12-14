export function legacyKeyRole(key: string): unknown {
  const parts = key.split('.')
  if (parts.length !== 3 || parts.some((part) => !/^[\w-]+$/.test(part))) return
  try {
    return JSON.parse(atob(parts[1].replaceAll('-', '+').replaceAll('_', '/')))?.role
  } catch {
    return undefined
  }
}

export function isPublicKey(key: string) {
  return /^sb_publishable_[\w-]+$/.test(key) || legacyKeyRole(key) === 'anon'
}

export function projectOrigin(value: string) {
  try {
    const url = new URL(value)
    if (url.protocol === 'https:' && !url.username && !url.password &&
      url.pathname === '/' && !url.search && !url.hash) return url.origin
  } catch {
    return undefined
  }
}
