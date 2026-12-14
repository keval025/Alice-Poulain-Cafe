import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function mountScrollEssay(section: HTMLElement) {
  const spread = section.querySelector('.experience-images')
  if (!spread) return

  const context = gsap.context(() => {
    gsap.timeline({
      scrollTrigger: {
        trigger: spread,
        start: 'top bottom',
        end: 'bottom top',
        scrub: .45,
      },
    }).fromTo('[data-essay-image]', { yPercent: 1.5, scale: 1.045 }, {
      yPercent: -1.5,
      scale: 1.045,
      duration: 1,
      ease: 'none',
      stagger: .15,
    })
  }, section)

  // The menu and gallery can change the document's height after data loads.
  let frame = 0
  const layout = new ResizeObserver(() => {
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      ScrollTrigger.refresh()
    })
  })
  layout.observe(document.body)
  layout.observe(section)

  return () => {
    layout.disconnect()
    cancelAnimationFrame(frame)
    context.revert()
  }
}
