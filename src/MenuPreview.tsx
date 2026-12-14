import { useEffect, useRef, useState } from 'react'
import { type MenuItem, price } from './content'
import { Monogram } from './ui'

const desktopPreview = '(min-width: 821px) and (hover: hover) and (pointer: fine)'

export function useDesktopMenuPreview() {
  const [enabled, setEnabled] = useState(() => matchMedia(desktopPreview).matches)

  useEffect(() => {
    const media = matchMedia(desktopPreview)
    const sync = () => setEnabled(media.matches)
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  return enabled
}

type PhotoFrame = { item: MenuItem; src?: string }

export function MenuPreview({ item }: { item: MenuItem }) {
  const figure = useRef<HTMLElement>(null)
  const [near, setNear] = useState(false)
  const [frames, setFrames] = useState<{ current?: PhotoFrame; previous?: string }>({})
  const image = item.image

  useEffect(() => {
    const element = figure.current
    if (!element) return
    if (typeof IntersectionObserver === 'undefined') {
      const frame = requestAnimationFrame(() => setNear(true))
      return () => cancelAnimationFrame(frame)
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setNear(true)
      observer.disconnect()
    }, { rootMargin: '240px' })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!near || !image) return
    const photo = new Image()
    photo.src = image
    let active = true

    function show(src?: string) {
      if (!active) return
      setFrames(({ current, previous }) => ({
        current: { item, src },
        previous: current?.src === src ? previous : current?.src,
      }))
    }

    void photo.decode().then(() => show(image), () => show())
    return () => { active = false }
  }, [image, item, near])

  const current = image ? frames.current : undefined
  const shown = current?.item.image === image ? item : current?.item ?? item
  const visibleImages = current?.src ? [frames.previous, current.src].filter((src) => src !== undefined) : []

  return <figure className="menu-photo" ref={figure}>
    <div className="menu-photo-frame">
      <div className="menu-photo-placeholder">
        <Monogram />
        {(!image || current?.item.image === image && !current?.src) && <span>Photograph unavailable</span>}
      </div>
      {visibleImages.map((src) => <img key={src} src={src} alt="" width="620" height="700"
        decoding="async" className={src === current?.src ? 'menu-photo-current' : 'menu-photo-previous'} />)}
    </div>
    <figcaption>
      <span className="menu-photo-category">{shown.featured ? 'Featured · ' : ''}{shown.category}</span>
      <div className="menu-photo-title"><span>{shown.name}</span><span className="price">{price(shown.price)}</span></div>
      {shown.description && <p>{shown.description}</p>}
    </figcaption>
  </figure>
}
