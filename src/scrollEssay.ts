export function mountScrollEssay(section: HTMLElement) {
  const runway = section.querySelector<HTMLElement>('.essay-runway')
  const stage = section.querySelector<HTMLElement>('.essay-stage')
  const chapters = [...section.querySelectorAll<HTMLElement>('.essay-chapter')]
  const controls = section.querySelector<HTMLElement>('.essay-progress')
  const indicators = [...section.querySelectorAll<HTMLButtonElement>('.essay-progress-chapter')]
  if (!runway || !stage || !controls || chapters.length < 2 || chapters.length !== indicators.length ||
    typeof Element.prototype.animate !== 'function') return

  const animations: Animation[] = []
  const duration = chapters.length
  const sweep: Keyframe[] = []
  let active = 0
  let start = 0
  let distance = 1
  let measure = true
  let frame = 0
  let previous = -1

  // One unit of animation time corresponds to one chapter of scroll.
  function track(element: Element | null, keyframes: Keyframe[], from: number, to: number, easing = 'linear') {
    if (!element) return
    const animation = element.animate(keyframes, {
      delay: from * 1000, duration: (to - from) * 1000, easing, fill: 'both',
    })
    animation.pause()
    animation.currentTime = 0
    animations.push(animation)
  }

  section.dataset.essayMotion = ''
  setCurrent(0, true)
  chapters.forEach((chapter, index) => {
    const first = index === 0
    const last = index === duration - 1
    const enter = first ? 0 : index - .24
    const exit = index + .76
    const photo = chapter.querySelector('.essay-photo')
    const heading = chapter.querySelector('h3')
    const details = [...chapter.querySelectorAll('.essay-number, .essay-description')]
    const opacity = (shown: number, hidden: number): Keyframe[] => [
      { opacity: 0, offset: 0 }, { opacity: 0, offset: first ? 0 : enter / duration },
      { opacity: 1, offset: shown / duration }, { opacity: 1, offset: (last ? duration : hidden) / duration },
      { opacity: last ? 1 : 0, offset: (last ? duration : hidden + .19) / duration },
      { opacity: last ? 1 : 0, offset: 1 },
    ]
    const previousTone = chapters[Math.max(0, index - 1)].dataset.tone
    sweep.push({ backgroundColor: previousTone, offset: enter / duration })
    sweep.push({ backgroundColor: chapter.dataset.tone, offset: (first ? 0 : enter + .48) / duration })

    track(chapter.querySelector('img'), [
      { transform: 'translateY(1.4%) scale(1.065)' },
      { transform: 'translateY(-1.4%) scale(1.095)' },
    ], enter, last ? duration : exit + .44)
    track(indicators[index].querySelector('.essay-progress-line > span'),
      [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], index, index + 1)
    track(photo, opacity(first ? 0 : enter + .44, exit + .25), 0, duration)
    track(heading, opacity(first ? 0 : enter + .51, exit), 0, duration)
    details.forEach((detail, position) => track(detail, opacity(first ? 0 : enter + .53 + position * .03, exit), 0, duration))
    if (!first) {
      track(photo, [{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0)' }], enter, enter + .44, 'ease-in-out')
      track(heading, [{ transform: 'translateY(112%)' }, { transform: 'translateY(0)' }], enter + .2, enter + .51, 'ease-out')
      details.forEach((detail, position) => {
        const begin = enter + .29 + position * .03
        track(detail, [{ transform: 'translateY(10px)' }, { transform: 'translateY(0)' }], begin, begin + .24)
      })
    }
  })
  sweep.push({ backgroundColor: chapters.at(-1)?.dataset.tone, offset: 1 })
  track(stage, sweep, 0, duration)

  function setCurrent(index: number, current: boolean) {
    const indicator = indicators[index]
    indicator.toggleAttribute('data-current', current)
    if (current) indicator.setAttribute('aria-current', 'step')
    else indicator.removeAttribute('aria-current')
  }

  function measureRunway(position: number) {
    const top = Number.parseFloat(getComputedStyle(stage!).top) || 0
    start = runway!.getBoundingClientRect().top + position - top
    distance = Math.max(1, runway!.offsetHeight - stage!.offsetHeight)
    measure = false
  }

  function jumpToChapter(event: MouseEvent) {
    if (!(event.target instanceof Element)) return
    const button = event.target.closest<HTMLButtonElement>('.essay-progress-chapter')
    const index = button ? indicators.indexOf(button) : -1
    if (index < 0) return
    measureRunway(window.scrollY)
    // Land on a fully visible frame after the chapter's entrance.
    window.scrollTo({ top: start + distance * (index + .48) / duration, behavior: 'smooth' })
  }

  function schedule() {
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      const position = window.scrollY
      if (measure) measureRunway(position)
      const time = Math.min(duration, Math.max(0, (position - start) / distance * duration))
      if (time === previous) return
      previous = time
      for (const animation of animations) animation.currentTime = time * 1000

      const current = Math.min(Math.floor(time), duration - 1)
      if (current === active) return
      setCurrent(active, false)
      setCurrent(current, true)
      active = current
    })
  }

  function invalidate() {
    measure = true
    schedule()
  }

  const layout = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(invalidate)
  layout?.observe(document.body)
  layout?.observe(runway)
  const nearby = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      window.addEventListener('scroll', schedule, { passive: true })
      invalidate()
    } else {
      window.removeEventListener('scroll', schedule)
    }
  })
  nearby.observe(runway)
  controls.addEventListener('click', jumpToChapter)
  window.addEventListener('resize', invalidate)
  schedule()

  return () => {
    nearby.disconnect()
    layout?.disconnect()
    controls.removeEventListener('click', jumpToChapter)
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', invalidate)
    cancelAnimationFrame(frame)
    for (const animation of animations) animation.cancel()
    setCurrent(active, false)
    delete section.dataset.essayMotion
  }
}
