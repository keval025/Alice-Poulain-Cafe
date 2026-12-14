import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function mountScrollEssay(section: HTMLElement) {
  const runway = section.querySelector<HTMLElement>('.essay-runway')
  const stage = section.querySelector<HTMLElement>('.essay-stage')
  const chapters = [...section.querySelectorAll<HTMLElement>('.essay-chapter')]
  const indicators = [...section.querySelectorAll<HTMLElement>('.essay-progress-chapter')]
  if (!runway || !stage || chapters.length < 2 || chapters.length !== indicators.length) return

  section.dataset.essayMotion = ''
  let active = 0
  indicators[active].dataset.current = ''

  const context = gsap.context(() => {
    const timeline = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
    gsap.set(stage, { backgroundColor: chapters[0].dataset.tone })

    chapters.forEach((chapter, index) => {
      const photo = chapter.querySelector('.essay-photo')
      const image = chapter.querySelector('img')
      const heading = chapter.querySelector('h3')
      const details = chapter.querySelectorAll('.essay-number, .essay-description')
      const indicator = indicators[index].querySelector('.essay-progress-line > span')
      const first = index === 0
      const last = index === chapters.length - 1
      const enter = first ? 0 : index - .24
      const exit = index + 1 - .24
      const revealDuration = .44
      const visibleUntil = last ? index + 1 : exit + revealDuration

      gsap.set(image, { scale: 1.065, yPercent: 1.4 })
      timeline.to(image, { scale: 1.095, yPercent: -1.4, duration: visibleUntil - enter }, enter)
      timeline.to(indicator, { scaleX: 1, duration: 1 }, index)

      if (!first) {
        gsap.set(photo, { clipPath: 'inset(0% 0% 0% 100%)', opacity: 0 })
        gsap.set(heading, { yPercent: 112, opacity: 0 })
        gsap.set(details, { y: 10, opacity: 0 })
        timeline
          .to(photo, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: revealDuration, ease: 'power2.inOut' }, enter)
          .to(stage, { backgroundColor: chapter.dataset.tone, duration: .48 }, enter)
          .to(heading, { yPercent: 0, opacity: 1, duration: .31, ease: 'power2.out' }, enter + .2)
          .to(details, { y: 0, opacity: 1, duration: .24, stagger: .03 }, enter + .29)
      }

      if (!last) {
        timeline
          .to([heading, ...details], { opacity: 0, duration: .19 }, exit)
          .to(photo, { opacity: 0, duration: .19 }, exit + .25)
      }
    })

    timeline.eventCallback('onUpdate', () => {
      const current = Math.min(Math.floor(timeline.time()), indicators.length - 1)
      if (current === active) return
      delete indicators[active].dataset.current
      indicators[current].dataset.current = ''
      active = current
    })

    ScrollTrigger.create({
      trigger: runway,
      animation: timeline,
      start: () => 'top top+=' + (parseFloat(getComputedStyle(stage).top) || 0),
      end: () => '+=' + Math.max(1, runway.offsetHeight - stage.offsetHeight),
      scrub: .32,
    })
  }, section)

  // The sections above the essay can resize after data loads.
  let frame = 0
  function refreshLayout() {
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      ScrollTrigger.refresh()
    })
  }
  const layout = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(refreshLayout)
  layout?.observe(document.body)
  layout?.observe(section)

  return () => {
    layout?.disconnect()
    cancelAnimationFrame(frame)
    context.revert()
    delete indicators[active].dataset.current
    delete section.dataset.essayMotion
  }
}
