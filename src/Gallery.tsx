import { useRef, useState } from 'react'
import { Instagram, Maximize2 } from 'lucide-react'
import { cafe, instagramPhotos } from './content'
import { type useGallery } from './data'
import { Eyebrow, RevealLines } from './ui'
import { usePointerMotion } from './motion'
import { GalleryImage } from './GalleryImage'
import './gallery.css'

type GallerySource = ReturnType<typeof useGallery>
type LightboxComponent = typeof import('./Lightbox').Lightbox

const spreadSize = 4
const cinematicSizes = '(max-width: 1510px) 90vw, 1360px'
const printSizes = '(max-width: 820px) 45vw, (max-width: 1510px) 48vw, 640px'

export function Gallery({ gallery }: { gallery: GallerySource }) {
  const [viewer, setViewer] = useState<{ index: number; open: boolean }>()
  const [Lightbox, setLightbox] = useState<LightboxComponent>()
  const [viewerStatus, setViewerStatus] = useState('')
  const pending = useRef(false)
  const section = useRef<HTMLElement>(null)
  const pointer = usePointerMotion<HTMLButtonElement>('cue')
  const spreads = Array.from({ length: Math.ceil(gallery.items.length / spreadSize) }, (_, number) =>
    gallery.items.slice(number * spreadSize, (number + 1) * spreadSize))

  async function showPhoto(index: number, opener: HTMLButtonElement) {
    if (pending.current) return
    if (Lightbox) {
      setViewer({ index, open: true })
      return
    }
    pending.current = true
    setViewerStatus('Loading photo viewer…')
    try {
      const module = await import('./Lightbox')
      setLightbox(() => module.Lightbox)
      if (document.activeElement === opener) setViewer({ index, open: true })
      setViewerStatus('')
    } catch {
      setViewerStatus('The photo viewer could not load. Refresh the page and try again.')
    } finally {
      pending.current = false
    }
  }

  return <section className="gallery section-space paper" id="gallery" tabIndex={-1} aria-labelledby="gallery-title" ref={section}>
    <div className="wrap">
      <div className="section-heading gallery-head">
        <div><Eyebrow>In pictures</Eyebrow><h2 id="gallery-title"><RevealLines first="The café" second={<em>in frames.</em>} /></h2></div>
        {import.meta.env.CAFE_DEV_SAMPLES && gallery.status === 'demo' && <span className="sample-note">Illustrative photography · Development placeholders</span>}
      </div>
      <p className="gallery-status-message" role="status">
        {gallery.status === 'loading' && 'Loading photographs…'}
        {gallery.status === 'error' && 'The gallery is temporarily unavailable.'}
        {gallery.status === 'empty' && 'Photographs will appear here soon.'}
        {viewerStatus}
      </p>
      {gallery.status === 'error' && <div className="gallery-status">
        <button className="text-button" type="button" onClick={() => {
          section.current?.focus({ preventScroll: true })
          gallery.retry()
        }}>Try again</button>
      </div>}
      {gallery.status === 'unavailable' && <p>Gallery photographs are currently unavailable.</p>}
      <div className="gallery-grid">
        {spreads.map((spread, number) => <div className="gallery-spread" key={number}>
          {spread.map((photo, position) => {
            const index = number * spreadSize + position
            return <figure className="gallery-frame" key={photo.src + index}>
              <button type="button" aria-haspopup="dialog" aria-label={'Enlarge ' + (photo.caption || photo.alt)} {...pointer}
                onClick={(event) => {
                  if (pending.current) return
                  event.currentTarget.focus({ preventScroll: true })
                  void showPhoto(index, event.currentTarget)
                }}>
                <GalleryImage photo={photo} sizes={position === 0 || position === 3 || spread.length === 2 ? cinematicSizes : printSizes} />
                <span className="gallery-pointer" aria-hidden="true" />
                <span className="gallery-expand" aria-hidden="true"><Maximize2 size={18} /></span>
              </button>
              {photo.caption && <figcaption>{photo.caption}</figcaption>}
            </figure>
          })}
        </div>)}
      </div>
    </div>
    {Lightbox && viewer && gallery.items[viewer.index] && <Lightbox items={gallery.items} index={viewer.index} open={viewer.open}
      change={(index) => setViewer({ index, open: true })} close={() => setViewer({ ...viewer, open: false })} />}
  </section>
}

export function InstagramSection({ gallery }: { gallery: GallerySource }) {
  const demo = import.meta.env.CAFE_DEV_SAMPLES && gallery.status === 'demo'
  const curated = gallery.status === 'ready' ? gallery.items.slice(0, 4) : demo ? instagramPhotos : []

  return <section className="instagram wrap" aria-labelledby="instagram-title">
    <div className="instagram-heading">
      <h2 id="instagram-title">A Little More <em>Alice.</em></h2>
      <a className="text-link" href={cafe.instagram} target="_blank" rel="noreferrer"><Instagram size={18} aria-hidden="true" /> @alicepoulaincafe</a>
      {demo && <p className="sample-note">Illustrative photography</p>}
    </div>
    {curated.length > 0 && <div className="instagram-strip" role="region" aria-label="Curated photographs" tabIndex={0}>
      {curated.map((photo, index) => <figure key={photo.src + index}>
        <GalleryImage photo={photo} sizes="(max-width: 690px) 55vw, (max-width: 1510px) 21vw, 315px" />
      </figure>)}
    </div>}
  </section>
}
