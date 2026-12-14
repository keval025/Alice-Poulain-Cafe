import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ArrowLeft, ArrowRight, ZoomIn, ZoomOut } from 'lucide-react'
import { type Photo } from './content'
import { GalleryImage } from './GalleryImage'
import { Modal } from './ui'

export function Lightbox({ items, index, open, change, close }: {
  items: Photo[]; index: number; open: boolean; change: (index: number) => void; close: () => void
}) {
  const stage = useRef<HTMLDivElement>(null)
  const touch = useRef<{ id: number; x: number; y: number } | null>(null)
  const [zoomed, setZoomed] = useState(false)
  const [unavailable, setUnavailable] = useState<string>()
  const current = items[index]

  useLayoutEffect(() => {
    const scrollport = stage.current
    if (!scrollport || !open) return
    scrollport.scrollLeft = zoomed ? (scrollport.scrollWidth - scrollport.clientWidth) / 2 : 0
    scrollport.scrollTop = zoomed ? (scrollport.scrollHeight - scrollport.clientHeight) / 2 : 0
  }, [index, open, zoomed])

  function move(by: number) {
    if (items.length < 2) return
    setZoomed(false)
    change((index + by + items.length) % items.length)
  }

  function handleKeys(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === 'Tab') {
      const controls = [...event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), [tabindex="0"]')]
      const first = controls[0]
      const last = controls.at(-1)
      if ((event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last)) {
        event.preventDefault()
        const wrapped = event.shiftKey ? last : first
        wrapped?.focus()
      }
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      if (zoomed && event.target === stage.current) return
      event.preventDefault()
      move(event.key === 'ArrowLeft' ? -1 : 1)
    }
  }

  return <Modal label="gallery lightbox" className="lightbox" open={open} onKeyDown={handleKeys} onClose={() => {
    touch.current = null
    setZoomed(false)
    close()
  }}>
    <div className={'lightbox-body' + (zoomed ? ' lightbox-zoomed' : '')} onTouchStart={(event) => {
      const point = event.changedTouches[0]
      touch.current = !zoomed && event.touches.length === 1 && point
        ? { id: point.identifier, x: point.clientX, y: point.clientY }
        : null
    }} onTouchEnd={(event) => {
      const initial = touch.current
      touch.current = null
      if (!initial) return
      const point = Array.from(event.changedTouches).find(touch => touch.identifier === initial.id)
      if (!point) return
      const dx = point.clientX - initial.x
      const dy = point.clientY - initial.y
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.35) move(dx > 0 ? -1 : 1)
    }} onTouchCancel={() => { touch.current = null }}>
      <button type="button" className="icon-button lightbox-zoom" aria-label="Zoom photograph" aria-pressed={zoomed}
        disabled={unavailable === current.src} onClick={() => setZoomed(!zoomed)}>
        {zoomed ? <ZoomOut aria-hidden="true" /> : <ZoomIn aria-hidden="true" />}
      </button>
      <div ref={stage} className="lightbox-stage" tabIndex={zoomed ? 0 : undefined}
        role={zoomed ? 'region' : undefined} aria-label={zoomed ? 'Zoomed photograph' : undefined}>
        <GalleryImage key={index} photo={current} lightbox onUnavailable={() => {
          setUnavailable(current.src)
          setZoomed(false)
        }} />
      </div>
      <div className="lightbox-controls">
        <button type="button" className="icon-button" onClick={() => move(-1)} aria-label="Previous photograph" disabled={items.length < 2}><ArrowLeft aria-hidden="true" /></button>
        <p aria-live="polite" aria-atomic="true">
          {current.caption || current.alt}
          <small aria-hidden="true">{index + 1} / {items.length}</small>
          <span className="sr-only"> Photograph {index + 1} of {items.length}.</span>
        </p>
        <button type="button" className="icon-button" onClick={() => move(1)} aria-label="Next photograph" disabled={items.length < 2}><ArrowRight aria-hidden="true" /></button>
      </div>
    </div>
  </Modal>
}
