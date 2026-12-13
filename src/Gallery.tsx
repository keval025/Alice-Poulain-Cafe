import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Instagram, Maximize2 } from 'lucide-react'
import { cafe, instagramPhotos, type Photo } from './content'
import { type useGallery } from './data'
import { Action, Eyebrow, Modal } from './ui'

type GallerySource = ReturnType<typeof useGallery>

function Lightbox({ items, index, change, close }: { items: Photo[]; index: number; change: (index: number) => void; close: () => void }) {
  const start = useRef<number | null>(null)
  const current = items[index]
  const move = (by: number) => change((index + by + items.length) % items.length)
  return <Modal label="gallery lightbox" onClose={close} className="lightbox" onKeyDown={(event) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        move(event.key === 'ArrowLeft' ? -1 : 1)
      }
    }}>
    <div className="lightbox-body" onTouchStart={(event) => { start.current = event.changedTouches[0].clientX }}
    onTouchEnd={(event) => {
      const initial = start.current
      start.current = null
      if (initial === null) return
      const distance = event.changedTouches[0].clientX - initial
      if (Math.abs(distance) > 45) move(distance > 0 ? -1 : 1)
    }}>
      <img key={current.src} src={current.src} alt={current.alt} />
      <div className="lightbox-controls">
        <button type="button" className="icon-button" onClick={() => move(-1)} aria-label="Previous photograph" disabled={items.length < 2}><ArrowLeft /></button>
        <p aria-live="polite">{current.caption || current.alt} <small>{index + 1} / {items.length}</small></p>
        <button type="button" className="icon-button" onClick={() => move(1)} aria-label="Next photograph" disabled={items.length < 2}><ArrowRight /></button>
      </div>
    </div>
  </Modal>
}

export function Gallery({ gallery }: { gallery: GallerySource }) {
  const [selected, setSelected] = useState<number>()
  return <section className="gallery section-space wrap" id="gallery">
    <div className="gallery-head"><div><Eyebrow>In pictures</Eyebrow><h2>Little Café <em>Moments.</em></h2></div>
      {gallery.status === 'demo' && <span className="sample-note">Illustrative photography</span>}
    </div>
    {gallery.status === 'loading' && <p role="status">Loading photographs…</p>}
    {gallery.status === 'error' && <p role="status">The gallery is temporarily unavailable. <button className="text-button" type="button" onClick={gallery.retry}>Try again</button></p>}
    {gallery.status === 'ready' && gallery.items.length === 0 && <p>Photographs will appear here soon.</p>}
    <div className="gallery-grid">{gallery.items.map((photo, index) => <figure key={photo.src + index} data-reveal>
      <button type="button" onClick={() => setSelected(index)} aria-label={'Enlarge ' + (photo.caption || photo.alt)}>
        <img src={photo.src} alt={photo.alt} loading="lazy" width="650" height="500" />
        <span className="gallery-expand"><Maximize2 size={18} /></span>
      </button>
      {photo.caption && <figcaption>{photo.caption}</figcaption>}
    </figure>)}</div>
    {selected !== undefined && <Lightbox items={gallery.items} index={selected} change={setSelected} close={() => setSelected(undefined)} />}
  </section>
}

export function InstagramSection({ gallery }: { gallery: GallerySource }) {
  const curated = gallery.status === 'ready' && gallery.items.length ? gallery.items : instagramPhotos
  return <section className="instagram section-space wrap" aria-labelledby="instagram-title">
    <div className="instagram-heading"><Instagram size={24} strokeWidth={1.3} /><h2 id="instagram-title">A Little More <em>Alice.</em></h2>
      <a className="text-link" href={cafe.instagram} target="_blank" rel="noreferrer">@alicepoulaincafe</a>
    </div>
    <div className="instagram-grid">{curated.slice(0, 4).map((photo, index) =>
      <a key={photo.src + index} href={cafe.instagram} target="_blank" rel="noreferrer" aria-label={'Visit Alice Poulain Cafe on Instagram · ' + photo.alt}>
        <img src={photo.src} alt={photo.alt} loading="lazy" width="400" height="400" /><span><ArrowUpRight size={24} /></span>
      </a>
    )}</div>
    <Action href={cafe.instagram} variant="text" external>Follow Our Little Corner</Action>
  </section>
}
