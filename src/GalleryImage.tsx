import { useState } from 'react'
import { ImageOff } from 'lucide-react'
import { photos, type Photo } from './content'

const bundledPhotos = new Map([
  [photos.galleryRoom.src, [760, 504]],
  [photos.pour.src, [716, 535]],
  [photos.powderedPastries.src, [760, 504]],
  [photos.sharedCoffee.src, [760, 504]],
  [photos.espresso.src, [760, 504]],
  [photos.room.src, [716, 535]],
  [photos.cup.src, [716, 535]],
  [photos.pastry.src, [716, 535]],
])

export function bundledImageSources(src: string) {
  const dimensions = bundledPhotos.get(src)
  if (!dimensions) return undefined
  const name = src.slice('/images/'.length, -'.webp'.length)
  return `/images/gallery/${name}-360.webp 360w, ${src} ${dimensions[0]}w`
}

export function GalleryImage({ photo, sizes, lightbox = false, onUnavailable }: {
  photo: Photo; sizes?: string; lightbox?: boolean; onUnavailable?: () => void
}) {
  const [failed, setFailed] = useState(false)
  const dimensions = bundledPhotos.get(photo.src)
  const [width, height] = dimensions ?? [760, 504]
  const sources = sizes ? bundledImageSources(photo.src) : undefined

  return <span className="gallery-image">
    {failed ? <span className="gallery-image-unavailable" role="img" aria-label={'Photograph unavailable: ' + photo.alt}>
      <ImageOff size={23} strokeWidth={1.35} aria-hidden="true" />
      <span aria-hidden="true">Photograph unavailable</span>
    </span> :
      <img src={photo.src} srcSet={sources} sizes={sources ? sizes : undefined} alt={photo.alt}
        width={width} height={height} loading={lightbox ? 'eager' : 'lazy'} decoding="async"
        data-reveal={lightbox ? undefined : 'image'} draggable={false} onError={() => {
          setFailed(true)
          onUnavailable?.()
        }} />}
  </span>
}
