import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react'
import { links } from './content'

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'
const desktopMotionQuery = '(min-width: 821px)'
const essayMotionQuery = '(min-width: 900px) and (min-height: 580px)'
const fineMotionQuery = desktopMotionQuery + ' and (hover: hover) and (pointer: fine)'
const revealSelector = '[data-reveal]'
export type MotionMode = 'full' | 'lite' | 'reduced'
export type SectionId = typeof links[number][1]

type MotionNavigator = Navigator & {
  deviceMemory?: number
  connection?: EventTarget & { saveData?: boolean }
}

function getMotionMode(): MotionMode {
  if (matchMedia(reducedMotionQuery).matches) return 'reduced'
  if (!matchMedia(fineMotionQuery).matches) return 'lite'
  const device = navigator as MotionNavigator
  if (device.connection?.saveData || (device.deviceMemory ?? Infinity) <= 2 || device.hardwareConcurrency <= 2) return 'lite'
  return 'full'
}

export function useMotionMode() {
  const [mode, setMode] = useState<MotionMode>('lite')

  useEffect(() => {
    const preference = matchMedia(reducedMotionQuery)
    const pointer = matchMedia(fineMotionQuery)
    const connection = (navigator as MotionNavigator).connection
    const root = document.documentElement
    function sync() {
      const next = getMotionMode()
      root.dataset.motion = next
      setMode(next)
    }
    sync()
    preference.addEventListener('change', sync)
    pointer.addEventListener('change', sync)
    connection?.addEventListener('change', sync)
    return () => {
      preference.removeEventListener('change', sync)
      pointer.removeEventListener('change', sync)
      connection?.removeEventListener('change', sync)
      delete root.dataset.motion
    }
  }, [])

  return mode
}

export function usePageMotion(
  mainRef: RefObject<HTMLElement | null>,
  headerRef: RefObject<HTMLElement | null>,
  progressRef: RefObject<HTMLDivElement | null>,
  mode: MotionMode,
) {
  const [navigation, setNavigation] = useState<{ scrolled: boolean; active: SectionId }>({ scrolled: false, active: 'home' })

  useEffect(() => {
    const main = mainRef.current
    const header = headerRef.current
    const progress = progressRef.current
    if (!main || !header || !progress) return

    const root = document.documentElement
    const hero = main.querySelector<HTMLElement>('.hero-media')
    const sections = links.flatMap(([, id]) => {
      const element = main.querySelector<HTMLElement>('#' + id)
      return element ? [{ id, element, top: 0 }] : []
    })
    let viewport = 0
    let scrollDistance = 0
    let activationLine = 0
    let frame = 0
    let needsMeasurement = true
    let active: SectionId | undefined
    let filled: boolean | undefined
    let parallax = 0

    function update() {
      frame = 0
      const position = Math.max(0, window.scrollY)
      if (needsMeasurement) {
        viewport = window.innerHeight
        scrollDistance = Math.max(0, root.scrollHeight - viewport)
        activationLine = (header?.offsetHeight ?? 0) + Math.min(110, viewport * .14)
        for (const section of sections) section.top = section.element.getBoundingClientRect().top + position
        needsMeasurement = false
      }

      let current: SectionId = 'home'
      for (const section of sections) {
        if (section.top <= position + activationLine) current = section.id
      }
      if (scrollDistance > 0 && position >= scrollDistance - 2) current = sections.at(-1)?.id ?? current
      const scrolled = position > 36
      if (current !== active || scrolled !== filled) {
        active = current
        filled = scrolled
        setNavigation({ active: current, scrolled })
      }

      progress?.style.setProperty('--progress', String(scrollDistance > 0 ? Math.min(position / scrollDistance, 1) : 0))
      const offset = mode === 'full' ? Math.min(position * .045, 24) : 0
      if (offset !== parallax) {
        hero?.style.setProperty('--hero-parallax', offset + 'px')
        parallax = offset
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }

    function invalidate() {
      needsMeasurement = true
      schedule()
    }

    const resize = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(invalidate) : undefined
    resize?.observe(main)
    resize?.observe(header)
    resize?.observe(document.body)
    for (const { element } of sections) resize?.observe(element)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', invalidate)
    window.addEventListener('pageshow', invalidate)
    schedule()

    return () => {
      resize?.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', invalidate)
      window.removeEventListener('pageshow', invalidate)
      hero?.style.removeProperty('--hero-parallax')
      progress.style.removeProperty('--progress')
    }
  }, [mainRef, headerRef, progressRef, mode])

  return navigation
}

export function useEditorialReveals(mainRef: RefObject<HTMLElement | null>, mode: MotionMode) {
  const played = useRef(new WeakSet<Element>())

  useEffect(() => {
    const main = mainRef.current
    if (!main || mode !== 'full' || typeof IntersectionObserver === 'undefined' || typeof Element.prototype.animate !== 'function') return

    const style = getComputedStyle(document.documentElement)
    const duration = Number.parseFloat(style.getPropertyValue('--motion-scene'))
    const stagger = Number.parseFloat(style.getPropertyValue('--motion-stagger'))
    const easing = style.getPropertyValue('--ease').trim()
    const observed = new Set<Element>()
    const animations = new Map<Element, Animation[]>()
    const seen = played.current

    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting || !observed.delete(target)) continue
        observer.unobserve(target)
        seen.add(target)

        if (target.matches(':focus-within') || target.closest(':focus-visible')) continue
        const kind = target.getAttribute('data-reveal')
        const group = kind === 'text'
          ? Array.from(target.querySelectorAll('.motion-line > *'), (line, index) => line.animate(
            [{ translate: '0 105%' }, { translate: '0 0' }],
            { duration, easing, delay: index * stagger, fill: 'backwards' },
          ))
          : [target.animate(kind === 'fade'
            ? [{ translate: '0 8px', opacity: .72 }, { translate: '0 0', opacity: 1 }]
            : [{ clipPath: 'inset(0 0 9%)', opacity: .78 }, { clipPath: 'inset(0)', opacity: 1 }],
          { duration, easing })]
        animations.set(target, group)
        void Promise.allSettled(group.map((animation) => animation.finished)).then(() => animations.delete(target))
      }
    }, { threshold: .16 })

    function refresh() {
      for (const target of observed) {
        if (!main?.contains(target)) {
          observed.delete(target)
          observer.unobserve(target)
        }
      }
      for (const [target, group] of animations) {
        if (!main?.contains(target)) group.forEach((animation) => animation.cancel())
      }
      main?.querySelectorAll(revealSelector).forEach((target) => {
        if (seen.has(target) || observed.has(target)) return
        observed.add(target)
        observer.observe(target)
      })
    }

    const mutations = new MutationObserver(refresh)
    mutations.observe(main, { childList: true, subtree: true })
    function showFocusedContent(event: FocusEvent) {
      if (!(event.target instanceof Element) || !event.target.matches(':focus-visible')) return
      for (const [target, group] of animations) {
        if (target.contains(event.target) || event.target.contains(target)) {
          group.forEach((animation) => animation.cancel())
        }
      }
    }
    main.addEventListener('focusin', showFocusedContent)
    refresh()
    return () => {
      mutations.disconnect()
      observer.disconnect()
      main.removeEventListener('focusin', showFocusedContent)
      for (const group of animations.values()) group.forEach((animation) => animation.cancel())
    }
  }, [mainRef, mode])
}

export function useScrollEssay(sectionRef: RefObject<HTMLElement | null>, mode: MotionMode) {
  useEffect(() => {
    const section = sectionRef.current
    if (mode !== 'full' || !section || typeof IntersectionObserver === 'undefined') return

    const desktop = matchMedia(essayMotionQuery)
    let dispose: (() => void) | undefined
    let pending: AbortController | undefined
    const nearby = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || !desktop.matches || pending || dispose) return

      const request = new AbortController()
      pending = request
      nearby.disconnect()
      void import('./scrollEssay').then(({ mountScrollEssay }) => {
        if (!request.signal.aborted) dispose = mountScrollEssay(section)
      }).catch(() => {
        // The photos already render in their final layout if the motion chunk fails to load.
      }).finally(() => {
        if (pending === request) pending = undefined
      })
    }, { rootMargin: '100% 0px' })

    function reset() {
      nearby.disconnect()
      pending?.abort()
      pending = undefined
      dispose?.()
      dispose = undefined
    }

    function sync() {
      reset()
      if (desktop.matches && section) nearby.observe(section)
    }

    sync()
    desktop.addEventListener('change', sync)
    return () => {
      reset()
      desktop.removeEventListener('change', sync)
    }
  }, [mode, sectionRef])
}

export function usePointerMotion<T extends HTMLElement>(effect: 'magnet' | 'cue' | 'tilt') {
  const pointer = useRef<{ target: T; rect: DOMRect; scrollX: number; scrollY: number } | null>(null)
  const position = useRef({ x: 0, y: 0 })
  const frame = useRef(0)
  const removeListeners = useRef<() => void>(undefined)

  function clear() {
    removeListeners.current?.()
    removeListeners.current = undefined
    cancelAnimationFrame(frame.current)
    frame.current = 0
    const target = pointer.current?.target
    target?.removeAttribute('data-pointer-active')
    target?.style.removeProperty('--pointer-x')
    target?.style.removeProperty('--pointer-y')
    pointer.current = null
  }

  useEffect(() => clear, [])

  function move(event: PointerEvent<T>) {
    if (event.pointerType !== 'mouse' || document.documentElement.dataset.motion !== 'full') return
    if (pointer.current?.target !== event.currentTarget) {
      const media = matchMedia(fineMotionQuery)
      if (!media.matches) return
      clear()
      const preference = matchMedia(reducedMotionQuery)
      window.addEventListener('resize', clear)
      media.addEventListener('change', clear)
      preference.addEventListener('change', clear)
      removeListeners.current = () => {
        window.removeEventListener('resize', clear)
        media.removeEventListener('change', clear)
        preference.removeEventListener('change', clear)
      }
      const target = event.currentTarget
      pointer.current = { target, rect: target.getBoundingClientRect(), scrollX: window.scrollX, scrollY: window.scrollY }
    }
    position.current = { x: event.clientX, y: event.clientY }
    if (frame.current) return

    frame.current = requestAnimationFrame(() => {
      frame.current = 0
      const tracked = pointer.current
      if (!tracked?.target.isConnected) return
      const { target, rect, scrollX, scrollY } = tracked
      const x = position.current.x - rect.left + window.scrollX - scrollX
      const y = position.current.y - rect.top + window.scrollY - scrollY
      if (effect === 'cue') {
        target.style.setProperty('--pointer-x', x + 'px')
        target.style.setProperty('--pointer-y', y + 'px')
      } else {
        const horizontal = Math.max(-1, Math.min(1, x / rect.width * 2 - 1))
        const vertical = Math.max(-1, Math.min(1, y / rect.height * 2 - 1))
        const unit = effect === 'tilt' ? 'deg' : 'px'
        target.style.setProperty('--pointer-x', horizontal * 6 + unit)
        target.style.setProperty('--pointer-y', vertical * 4 + unit)
      }
      target.dataset.pointerActive = ''
    })
  }

  return { onPointerMove: move, onPointerLeave: clear, onPointerCancel: clear }
}
