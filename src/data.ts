import { useEffect, useSyncExternalStore } from 'react'
import { readGallery, readMenu } from './cafeSources'
import { gallery, sampleMenu } from './content'

type Result<T> = {
  status: 'loading' | 'unavailable' | 'demo' | 'ready' | 'empty' | 'error'
  items: T[]
}

export function createSource<T>(read?: () => Promise<T[]>, demo?: T[]) {
  const loading: Result<T> = { status: 'loading', items: [] }
  let result: Result<T> = read ? loading : demo ? { status: 'demo', items: demo } : { status: 'unavailable', items: [] }
  let pending: Promise<void> | undefined
  const listeners = new Set<() => void>()

  function publish(next: Result<T>) {
    result = next
    listeners.forEach((listener) => listener())
  }

  function load() {
    if (!read || pending || result.status !== 'loading') return
    pending = Promise.resolve().then(read).then(
      (items) => {
        pending = undefined
        publish({ status: items.length ? 'ready' : 'empty', items })
      },
      () => {
        pending = undefined
        publish({ status: 'error', items: [] })
      },
    )
  }

  return {
    load,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    snapshot: () => result,
    retry() {
      if (result.status !== 'error') return
      publish(loading)
      load()
    },
  }
}

export function useSource<T>(source: ReturnType<typeof createSource<T>>) {
  const result = useSyncExternalStore(source.subscribe, source.snapshot, source.snapshot)
  useEffect(() => {
    if (result.status !== 'loading') return
    if (typeof window.requestIdleCallback === 'function') {
      const task = window.requestIdleCallback(source.load, { timeout: 1000 })
      return () => window.cancelIdleCallback(task)
    }
    const timer = window.setTimeout(source.load, 0)
    return () => window.clearTimeout(timer)
  }, [result.status, source])
  return { ...result, retry: source.retry }
}

const menu = createSource(readMenu, import.meta.env.CAFE_DEV_SAMPLES ? sampleMenu : undefined)
const pictures = createSource(readGallery, import.meta.env.CAFE_DEV_SAMPLES ? gallery : undefined)

export const useMenu = () => useSource(menu)
export const useGallery = () => useSource(pictures)
